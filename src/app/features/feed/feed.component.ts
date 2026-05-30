import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DataService } from '../../core/services/data.service';
import { Post, User, Mood, Team } from '../../core/models';
import { UiButtonComponent } from '../../shared/ui/ui-button/ui-button.component';
import { UiCardComponent } from '../../shared/ui/ui-card/ui-card.component';
import { UiInputComponent } from '../../shared/ui/ui-input/ui-input.component';
import { UiTagComponent } from '../../shared/ui/ui-tag/ui-tag.component';
import { UiBadgeComponent } from '../../shared/ui/ui-badge/ui-badge.component';
import { PostDetailComponent } from '../post-detail/post-detail.component';
import { PostComposerComponent } from '../post-composer/post-composer.component';

const MOOD_EMOJI: Record<string, string> = {
    funny: '😂', relatable: '😩', savage: '💀', wholesome: '🥺', cursed: '😈'
};


const ALL_TEAMS: Team[] = ['Engineering', 'Design', 'Product', 'QA', 'DevOps', 'Marketing'];
const ALL_MOODS: Mood[] = ['funny', 'relatable', 'savage', 'wholesome', 'cursed'];

@Component({
    selector: 'app-feed',
    standalone: true,
    imports: [
        CommonModule, FormsModule, MatIconModule, MatMenuModule, MatTooltipModule,
        UiButtonComponent, UiCardComponent, UiInputComponent, UiTagComponent, UiBadgeComponent
    ],
    template: `
    <div class="feed-layout">

      <!-- ── Topbar ── -->
      <header class="topbar">
        <div class="topbar__brand">
          <span class="brand-icon">🐒</span>
          <span class="brand-name">HashedIn Memes</span>
          <span class="brand-tag">internal</span>
        </div>

        <div class="topbar__search">
          <app-ui-input
            placeholder="Search memes..."
            prefixIcon="search"
            [(ngModel)]="searchQuery"
            (valueChange)="onSearch($event)"
          />
        </div>

        <div class="topbar__actions">
          <!-- User switcher -->
          <div class="user-switcher" [matMenuTriggerFor]="userMenu">
            <div class="user-avatar">{{ currentUser()?.avatar }}</div>
            <span class="user-name">{{ currentUser()?.name }}</span>
            <mat-icon class="caret">expand_more</mat-icon>
          </div>
          <mat-menu #userMenu="matMenu">
            <button
              mat-menu-item
              *ngFor="let u of allUsers"
              (click)="switchUser(u.id)"
              [class.active-user]="u.id === currentUser()?.id"
            >
              <span class="menu-avatar">{{ u.avatar }}</span>
              <span>{{ u.name }}</span>
              <span class="menu-team">{{ u.team }}</span>
            </button>
          </mat-menu>

          <app-ui-button
            variant="primary"
            icon="add"
            (clicked)="openComposer()"
          >New Meme</app-ui-button>
        </div>
      </header>

      <div class="feed-content">

        <!-- ── Sidebar filters ── -->
        <aside class="sidebar">
          <div class="sidebar__section">
            <h3 class="sidebar__title">Sort</h3>
            <div class="sort-buttons">
              <button
                class="sort-btn"
                [class.sort-btn--active]="prefs().sortOrder === 'newest'"
                (click)="setSort('newest')"
              >
                <mat-icon>arrow_downward</mat-icon> Newest
              </button>
              <button
                class="sort-btn"
                [class.sort-btn--active]="prefs().sortOrder === 'oldest'"
                (click)="setSort('oldest')"
              >
                <mat-icon>arrow_upward</mat-icon> Oldest
              </button>
            </div>
          </div>

          <div class="sidebar__section">
            <h3 class="sidebar__title">Quick Filters</h3>
            <button
              class="filter-toggle"
              [class.filter-toggle--on]="prefs().savedOnly"
              (click)="toggleSavedOnly()"
            >
              <mat-icon>{{ prefs().savedOnly ? 'bookmark' : 'bookmark_border' }}</mat-icon>
              Saved only
            </button>
            <button
              class="filter-toggle"
              [class.filter-toggle--on]="prefs().likedOnly"
              (click)="toggleLikedOnly()"
            >
              <mat-icon>{{ prefs().likedOnly ? 'favorite' : 'favorite_border' }}</mat-icon>
              Liked only
            </button>
          </div>

          <div class="sidebar__section">
            <h3 class="sidebar__title">Team</h3>
            <div class="filter-chips">
              <app-ui-tag
                *ngFor="let team of allTeams"
                color="team"
                [clickable]="true"
                [selected]="prefs().filterTeam.includes(team)"
                (tagClick)="toggleTeamFilter(team)"
              >{{ team }}</app-ui-tag>
            </div>
          </div>

          <div class="sidebar__section">
            <h3 class="sidebar__title">Mood</h3>
            <div class="filter-chips">
              <app-ui-tag
                *ngFor="let mood of allMoods"
                color="mood"
                [clickable]="true"
                [selected]="prefs().filterMoods.includes(mood)"
                (tagClick)="toggleMoodFilter(mood)"
              >{{ moodEmoji(mood) }} {{ mood }}</app-ui-tag>
            </div>
          </div>

          <div class="sidebar__section" *ngIf="hasActiveFilters">
            <app-ui-button variant="ghost" icon="clear_all" (clicked)="clearFilters()">
              Clear all filters
            </app-ui-button>
          </div>
        </aside>

        <!-- ── Main feed ── -->
        <main class="feed-main">

          <!-- Stats bar -->
          <div class="stats-bar">
            <span class="stats-count">
              <strong>{{ filteredPosts().length }}</strong> memes
            </span>
            <div class="active-filters" *ngIf="hasActiveFilters">
              <app-ui-tag color="primary" *ngFor="let f of activeFilterLabels">{{ f }}</app-ui-tag>
            </div>
          </div>

          <!-- Empty state -->
          <div class="empty-state" *ngIf="filteredPosts().length === 0">
            <span class="empty-emoji">🥲</span>
            <h3>No memes found</h3>
            <p>Try clearing your filters or be the first to post!</p>
            <app-ui-button variant="primary" icon="add" (clicked)="openComposer()">
              Drop a Meme
            </app-ui-button>
          </div>

          <!-- Post cards -->
          <div class="posts-grid">
            <app-ui-card
  *ngFor="let post of filteredPosts(); trackBy: trackById"
  [clickable]="true"
  (cardClick)="openDetail(post)"
  style="height: 100%;"
>
  <div class="post-card" style="height: 100%;">

                <!-- Card header -->
                <div class="card-header">
                  <div class="card-avatar">{{ post.authorAvatar }}</div>
                  <div class="card-meta">
                    <span class="card-author">{{ post.authorName }}</span>
                    <div class="card-submeta">
                      <app-ui-tag color="team">{{ post.team }}</app-ui-tag>
                      <span class="card-time">{{ relativeTime(post.createdAt) }}</span>
                    </div>
                  </div>
                  <span class="card-mood-emoji">{{ moodEmoji(post.mood) }}</span>
                </div>

                <!-- Title -->
                <h3 class="card-title" *ngIf="post.title">{{ post.title }}</h3>

                <!-- Body preview -->
                <p class="card-body">{{ bodyPreview(post.body) }}</p>

                <!-- Tags -->
                <div class="card-tags" *ngIf="post.tags.length">
                  <app-ui-tag
                    *ngFor="let tag of post.tags.slice(0, 4)"
                    color="primary"
                  >#{{ tag }}</app-ui-tag>
                  <app-ui-tag *ngIf="post.tags.length > 4" color="default">
                    +{{ post.tags.length - 4 }}
                  </app-ui-tag>
                </div>

                <!-- Card footer -->
                <div class="card-footer">
                  <button
                    class="card-action"
                    [class.card-action--liked]="isLiked(post.id)"
                    (click)="$event.stopPropagation(); toggleLike(post.id)"
                  >
                    <mat-icon>{{ isLiked(post.id) ? 'favorite' : 'favorite_border' }}</mat-icon>
                    {{ post.likeCount }}
                  </button>

                  <button
                    class="card-action"
                    [class.card-action--saved]="isBookmarked(post.id)"
                    (click)="$event.stopPropagation(); toggleBookmark(post.id)"
                  >
                    <mat-icon>{{ isBookmarked(post.id) ? 'bookmark' : 'bookmark_border' }}</mat-icon>
                  </button>

                  <span class="card-action card-action--mood">
                    <app-ui-badge color="muted">{{ post.mood }}</app-ui-badge>
                  </span>
                </div>

              </div>
            </app-ui-card>
          </div>

        </main>
      </div>
    </div>
  `,
    styles: [`
    .feed-layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: var(--bg);
    }

    /* ── Topbar ── */
    .topbar {
      position: sticky; top: 0; z-index: 100;
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 20px;
      padding: 0 28px;
      height: 64px;
      background: rgba(15,15,19,0.92);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);

      &__brand {
        display: flex; align-items: center; gap: 10px;
        .brand-icon  { font-size: 26px; line-height: 1; }
        .brand-name  {
          font-family: var(--font-display);
          font-size: 17px;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.3px;
        }
        .brand-tag {
          font-size: 10px;
          background: rgba(108,71,255,0.18);
          color: #a78bff;
          padding: 2px 8px;
          border-radius: 100px;
          font-family: var(--font-display);
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
      }

      &__search {
        width: 100%;
        max-width: 520px;
        margin: 0 auto;
      }

      &__actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }

    /* ── Search bar override ── */
    .topbar__search ::ng-deep {
      .ui-input-field {
        .mat-mdc-form-field-flex {
          height: 40px;
          align-items: center;
        }
        .mat-mdc-text-field-wrapper {
          background: var(--surface) !important;
          border-radius: 100px !important;
          padding: 0 16px !important;
        }
        .mdc-notched-outline__leading,
        .mdc-notched-outline__notch,
        .mdc-notched-outline__trailing {
          border-color: var(--border) !important;
        }
        .mdc-notched-outline__leading  { border-radius: 100px 0 0 100px !important; width: 20px !important; }
        .mdc-notched-outline__trailing { border-radius: 0 100px 100px 0 !important; }
        &:focus-within {
          .mdc-notched-outline__leading,
          .mdc-notched-outline__notch,
          .mdc-notched-outline__trailing {
            border-color: var(--primary) !important;
            border-width: 1.5px !important;
          }
        }
        .mat-mdc-form-field-infix { padding: 8px 0 !important; min-height: unset !important; }
        input { font-size: 13px !important; color: var(--text-primary) !important; }
        .mat-mdc-form-field-icon-prefix mat-icon { color: var(--text-muted) !important; font-size: 18px; margin-right: 4px; }
        .mat-mdc-form-field-subscript-wrapper { display: none; }
        mat-label { display: none; }
      }
    }

    /* ── User switcher ── */
    .user-switcher {
      display: flex; align-items: center; gap: 8px;
      padding: 6px 14px 6px 8px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 100px;
      cursor: pointer;
      transition: all 0.15s;
      &:hover { border-color: var(--primary); }
    }

    .user-avatar {
      width: 28px; height: 28px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), #a78bff);
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; color: #fff;
      font-family: var(--font-display);
      flex-shrink: 0;
    }

    .user-name { font-size: 13px; font-family: var(--font-display); color: var(--text-primary); font-weight: 500; }
    .caret     { font-size: 16px !important; color: var(--text-muted); width: 16px !important; height: 16px !important; }
    .menu-avatar { margin-right: 8px; }
    .menu-team   { margin-left: auto; padding-left: 12px; font-size: 11px; color: var(--text-muted); }
    .active-user { color: var(--primary) !important; }

    /* ── Page layout ── */
    .feed-content {
      display: flex;
      flex: 1;
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
      padding: 28px 20px;
      gap: 24px;
      align-items: flex-start;
    }

    /* ── Sidebar ── */
    .sidebar {
      width: 210px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
      position: sticky;
      top: 88px;

      &__section {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      &__title {
        font-family: var(--font-display);
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--text-muted);
        margin: 0;
      }
    }

    .sort-buttons { display: flex; flex-direction: column; gap: 3px; }

    .sort-btn {
      display: flex; align-items: center; gap: 8px;
      padding: 7px 10px;
      background: none;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 13px; font-family: var(--font-display); font-weight: 500;
      cursor: pointer; transition: all 0.15s;
      mat-icon { font-size: 15px !important; width: 15px !important; height: 15px !important; }
      &:hover { background: var(--surface-2); color: var(--text-primary); }
      &--active {
        background: rgba(108,71,255,0.1);
        color: #a78bff;
        border-color: rgba(108,71,255,0.25);
      }
    }

    .filter-toggle {
      display: flex; align-items: center; gap: 8px;
      padding: 7px 10px;
      background: none;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 13px; font-family: var(--font-display); font-weight: 500;
      cursor: pointer; transition: all 0.15s; width: 100%; text-align: left;
      mat-icon { font-size: 15px !important; width: 15px !important; height: 15px !important; }
      &:hover { border-color: var(--primary); color: var(--text-primary); }
      &--on {
        background: rgba(108,71,255,0.1);
        color: #a78bff;
        border-color: rgba(108,71,255,0.3);
      }
    }

    .filter-chips { display: flex; flex-wrap: wrap; gap: 5px; }

    /* ── Main feed ── */
    .feed-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .stats-bar {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      padding: 0 2px;
      .stats-count {
        font-size: 13px;
        color: var(--text-muted);
        font-family: var(--font-display);
        strong { color: var(--text-primary); }
      }
    }

    .active-filters { display: flex; gap: 6px; flex-wrap: wrap; }

    /* ── Empty state ── */
    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      gap: 14px; padding: 80px 20px; text-align: center;
      background: var(--surface);
      border: 1px dashed var(--border);
      border-radius: var(--radius);
      .empty-emoji { font-size: 52px; line-height: 1; }
      h3 { font-family: var(--font-display); font-size: 18px; font-weight: 600; color: var(--text-primary); }
      p  { color: var(--text-muted); font-size: 14px; max-width: 260px; line-height: 1.5; }
    }

    /* ── Posts grid — FIXED ALIGNMENT ── */
    .posts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
      align-items: start;
    }

    /* ── Post card — fixed height layout ── */
    .post-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      height: 100%;
      min-height: 200px;
    }

    /* Make ui-card fill height */
    ::ng-deep app-ui-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      .ui-card {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 16px;
      }
    }

    .card-header {
      display: flex; align-items: flex-start; gap: 10px;
      flex-shrink: 0;
    }

    .card-avatar {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), #a78bff);
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; color: #fff;
      font-family: var(--font-display);
      flex-shrink: 0;
    }

    .card-meta { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
    .card-author {
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .card-submeta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .card-time { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
    .card-mood-emoji { font-size: 18px; flex-shrink: 0; line-height: 1; }

    .card-title {
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
      line-height: 1.4;
      flex-shrink: 0;
    }

    .card-body {
      font-size: 13px;
      color: var(--text-secondary);
      line-height: 1.65;
      white-space: pre-wrap;
      word-break: break-word;
      margin: 0;
      flex: 1;
      display: -webkit-box;
      -webkit-line-clamp: 4;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      flex-shrink: 0;
    }

    .card-footer {
      display: flex;
      align-items: center;
      gap: 2px;
      padding-top: 10px;
      border-top: 1px solid var(--border);
      margin-top: auto;
      flex-shrink: 0;
    }

    .card-action {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 9px;
      background: none;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
      font-size: 12px;
      font-family: var(--font-display);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
      mat-icon { font-size: 15px !important; width: 15px !important; height: 15px !important; }

      &:hover { color: var(--text-primary); background: var(--surface-2); }
      &--liked { color: var(--accent) !important; }
      &--saved { color: #a78bff !important; }
      &--mood  { margin-left: auto; cursor: default; &:hover { background: none; } }
    }
  `]
})
export class FeedComponent implements OnInit {
    currentUser!: typeof this.dataService.currentUser;
    prefs!: typeof this.dataService.prefs;

    searchQuery = '';
    allTeams = ALL_TEAMS;
    allMoods = ALL_MOODS;
    allUsers: User[] = [];

    private _search = signal('');
    filteredPosts = computed(() => this.dataService.getFilteredPosts(this._search()));


    constructor(
        private dataService: DataService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        this.allUsers = this.dataService.getUsers();
        this.currentUser = this.dataService.currentUser;
        this.prefs = this.dataService.prefs;
    }

    onSearch(q: string): void { this._search.set(q); }

    moodEmoji(mood: string): string { return MOOD_EMOJI[mood] ?? '😶'; }

    bodyPreview(body: string): string {
        return body.replace(/\|\|.+?\|\|/gs, '▓▓▓▓▓');
    }

    relativeTime(iso: string): string {
        const diff = Date.now() - new Date(iso).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return `${Math.floor(hrs / 24)}d ago`;
    }

    trackById(_: number, post: Post): string { return post.id; }

    isLiked(postId: string): boolean { return this.dataService.isLiked(postId); }
    isBookmarked(postId: string): boolean { return this.dataService.isBookmarked(postId); }

    toggleLike(postId: string): void { this.dataService.toggleLike(postId); }
    toggleBookmark(postId: string): void { this.dataService.toggleBookmark(postId); }

    switchUser(userId: string): void { this.dataService.switchUser(userId); }

    get hasActiveFilters(): boolean {
        const p = this.prefs();
        return p.filterTeam.length > 0 || p.filterMoods.length > 0 ||
            p.filterTags.length > 0 || p.savedOnly || p.likedOnly;
    }

    get activeFilterLabels(): string[] {
        const p = this.prefs();
        return [
            ...p.filterTeam,
            ...p.filterMoods,
            ...(p.savedOnly ? ['Saved only'] : []),
            ...(p.likedOnly ? ['Liked only'] : []),
        ];
    }

    setSort(order: 'newest' | 'oldest'): void {
        this.dataService.updatePrefs({ sortOrder: order });
    }

    toggleTeamFilter(team: Team): void {
        const current = this.prefs().filterTeam;
        const updated = current.includes(team) ? current.filter(t => t !== team) : [...current, team];
        this.dataService.updatePrefs({ filterTeam: updated });
    }

    toggleMoodFilter(mood: Mood): void {
        const current = this.prefs().filterMoods;
        const updated = current.includes(mood) ? current.filter(m => m !== mood) : [...current, mood];
        this.dataService.updatePrefs({ filterMoods: updated });
    }

    clearFilters(): void {
        this.dataService.updatePrefs({
            filterTeam: [], filterMoods: [], filterTags: [],
            savedOnly: false, likedOnly: false
        });
    }

    openDetail(post: Post): void {
        this.dialog.open(PostDetailComponent, {
            width: '680px',
            maxHeight: '90vh',
            panelClass: 'dark-dialog',
            data: { postId: post.id }
        });
    }

    openComposer(): void {
        this.dialog.open(PostComposerComponent, {
            width: '640px',
            maxHeight: '90vh',
            panelClass: 'dark-dialog',
            data: {}
        });
    }

    toggleSavedOnly(): void {
        this.dataService.updatePrefs({ savedOnly: !this.prefs().savedOnly });
    }

    toggleLikedOnly(): void {
        this.dataService.updatePrefs({ likedOnly: !this.prefs().likedOnly });
    }
}