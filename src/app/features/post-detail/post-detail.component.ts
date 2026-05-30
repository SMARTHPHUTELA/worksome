import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DataService } from '../../core/services/data.service';
import { Post, FlagReason } from '../../core/models';
import { UiTagComponent } from '../../shared/ui/ui-tag/ui-tag.component';
import { UiModalComponent } from '../../shared/ui/ui-modal/ui-modal.component';
import { UiBadgeComponent } from '../../shared/ui/ui-badge/ui-badge.component';
import { PostComposerComponent } from '../post-composer/post-composer.component';
import { UiConfirmDialogComponent, ConfirmDialogData } from '../../shared/ui/ui-confirm-dialog/ui-confirm-dialog.component';

export interface DetailDialogData { postId: string; }

const MOOD_META: Record<string, { emoji: string; color: string }> = {
  funny:     { emoji: '😂', color: 'warning' },
  relatable: { emoji: '😩', color: 'primary' },
  savage:    { emoji: '💀', color: 'danger'  },
  wholesome: { emoji: '🥺', color: 'success' },
  cursed:    { emoji: '😈', color: 'danger'  },
};

interface SpoilerSegment {
  text: string;
  isSpoiler: boolean;
  revealed: boolean;
}

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [
    CommonModule, MatIconModule, MatMenuModule,
     UiTagComponent, UiModalComponent, UiBadgeComponent
  ],
  template: `
    <app-ui-modal
      [title]="post?.title || 'Meme Detail'"
      headerIcon="emoji_emotions"
      (closed)="close()"
    >
      <div class="detail" *ngIf="post; else notFound">

        <!-- Author row -->
        <div class="author-row">
          <div class="avatar">{{ post.authorAvatar }}</div>
          <div class="author-info">
            <span class="author-name">{{ post.authorName }}</span>
            <span class="author-meta">
              <app-ui-tag color="team">{{ post.team }}</app-ui-tag>
              &nbsp;·&nbsp;{{ relativeTime(post.createdAt) }}
              <span *ngIf="post.updatedAt !== post.createdAt" class="edited-label">(edited)</span>
            </span>
          </div>
          <div class="mood-badge">
            <span class="mood-emoji">{{ moodMeta.emoji }}</span>
            <app-ui-badge [color]="getMoodColor(post.mood)">{{ post.mood }}</app-ui-badge>
          </div>
        </div>

        <!-- Body with spoilers -->
        <div class="post-body">
          <div class="spoiler-controls" *ngIf="hasSpoilers">
            <button class="spoiler-ctrl-btn" (click)="expandAll()">Expand all</button>
            <span class="spoiler-ctrl-sep">·</span>
            <button class="spoiler-ctrl-btn" (click)="collapseAll()">Collapse all</button>
          </div>
          <pre class="body-text">
            <ng-container *ngFor="let seg of segments">
              <span *ngIf="!seg.isSpoiler">{{ seg.text }}</span>
              <span
                *ngIf="seg.isSpoiler"
                class="spoiler"
                [class.spoiler--revealed]="seg.revealed"
                (click)="seg.revealed = !seg.revealed"
                title="Click to reveal"
              >{{ seg.revealed ? seg.text : '▓▓▓▓▓▓▓▓' }}</span>
            </ng-container>
          </pre>
        </div>

        <!-- Tags -->
        <div class="tags-row" *ngIf="post.tags.length">
          <app-ui-tag
            *ngFor="let tag of post.tags"
            color="primary"
          >#{{ tag }}</app-ui-tag>
        </div>

        <!-- Action bar -->
        <div class="action-bar">
          <!-- Like -->
          <button
            class="action-btn"
            [class.action-btn--active]="isLiked"
            (click)="toggleLike()"
          >
            <mat-icon>{{ isLiked ? 'favorite' : 'favorite_border' }}</mat-icon>
            <span>{{ post.likeCount }}</span>
          </button>

          <!-- Bookmark -->
          <button
            class="action-btn"
            [class.action-btn--active]="isBookmarked"
            (click)="toggleBookmark()"
          >
            <mat-icon>{{ isBookmarked ? 'bookmark' : 'bookmark_border' }}</mat-icon>
            <span>{{ isBookmarked ? 'Saved' : 'Save' }}</span>
          </button>

          <!-- Copy link -->
          <button class="action-btn" (click)="copyLink()">
            <mat-icon>link</mat-icon>
            <span>Copy link</span>
          </button>

          <div class="action-spacer"></div>

          <!-- Edit (own posts only) -->
          <button
            class="action-btn action-btn--icon"
            *ngIf="isOwn"
            (click)="editPost()"
            title="Edit"
          >
            <mat-icon>edit</mat-icon>
          </button>

          <!-- Delete (own posts only) -->
          <button
            class="action-btn action-btn--icon action-btn--danger"
            *ngIf="isOwn"
            (click)="deletePost()"
            title="Delete"
          >
            <mat-icon>delete_outline</mat-icon>
          </button>

          <!-- Flag (others' posts) -->
          <button
            class="action-btn action-btn--icon"
            *ngIf="!isOwn"
            [class.action-btn--flagged]="isFlagged"
            [matMenuTriggerFor]="flagMenu"
            title="Report"
          >
            <mat-icon>flag</mat-icon>
          </button>

          <mat-menu #flagMenu="matMenu" class="dark-menu">
            <button mat-menu-item *ngFor="let r of flagReasons" (click)="flagPost(r.value)">
              {{ r.label }}
            </button>
          </mat-menu>
        </div>

        <!-- Timestamps -->
        <div class="timestamps">
          <span>Posted: {{ formatDate(post.createdAt) }}</span>
          <span *ngIf="post.updatedAt !== post.createdAt">· Edited: {{ formatDate(post.updatedAt) }}</span>
        </div>

      </div>

      <ng-template #notFound>
        <div class="not-found">
          <mat-icon>search_off</mat-icon>
          <p>Post not found or was deleted.</p>
        </div>
      </ng-template>
    </app-ui-modal>
  `,
  styles: [`
    .detail { display: flex; flex-direction: column; gap: 18px; }

    /* Author row */
    .author-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 40px; height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), #a78bff);
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; color: #fff;
      font-family: var(--font-display);
      flex-shrink: 0;
    }

    .author-info { display: flex; flex-direction: column; gap: 5px; flex: 1; }

    .author-name {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: 14px;
      color: var(--text-primary);
    }

    .author-meta {
      font-size: 12px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }

    .edited-label { color: var(--text-muted); font-style: italic; font-size: 11px; }

    .mood-badge { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .mood-emoji { font-size: 22px; line-height: 1; }

    /* Post body */
    .post-body {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 16px 18px;
    }

    .spoiler-controls {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }

    .spoiler-ctrl-btn {
      background: none;
      border: none;
      color: #a78bff;
      font-size: 12px;
      cursor: pointer;
      font-family: var(--font-display);
      font-weight: 500;
      padding: 3px 8px;
      border-radius: 4px;
      transition: background 0.15s;
      &:hover { background: rgba(108,71,255,0.1); }
    }

    .spoiler-ctrl-sep { color: var(--border); font-size: 14px; }

    .body-text {
      white-space: pre-wrap;
      word-break: break-word;
      font-family: var(--font-body);
      font-size: 14px;
      line-height: 1.75;
      color: var(--text-primary);
      margin: 0;
    }

    .spoiler {
      background: rgba(255,255,255,0.08);
      color: transparent;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
      padding: 1px 4px;
      user-select: none;
      border: 1px solid var(--border);
      &:hover { background: rgba(108,71,255,0.2); }
      &--revealed {
        background: rgba(108,71,255,0.12);
        color: #c4b5fd;
        border-color: rgba(108,71,255,0.3);
      }
    }

    .tags-row { display: flex; flex-wrap: wrap; gap: 6px; }

    /* Action bar */
    .action-bar {
      display: flex;
      align-items: center;
      gap: 2px;
      padding-top: 4px;
      border-top: 1px solid var(--border);
      flex-wrap: wrap;
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 7px 11px;
      background: none;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 12px;
      font-family: var(--font-display);
      font-weight: 500;
      transition: all 0.15s;
      white-space: nowrap;

      mat-icon { font-size: 16px !important; width: 16px !important; height: 16px !important; }

      &:hover { background: var(--surface-2); color: var(--text-primary); }

      &--active { color: var(--accent) !important; }
      &--icon { padding: 7px 9px; }
      &--danger:hover { color: var(--accent); background: rgba(255,107,107,0.08); }
      &--flagged { color: var(--accent); }
    }

    .action-spacer { flex: 1; min-width: 8px; }

    /* Timestamps */
    .timestamps {
      font-size: 11px;
      color: var(--text-muted);
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      font-family: var(--font-body);
    }

    /* Not found */
    .not-found {
      display: flex; flex-direction: column; align-items: center;
      gap: 12px; padding: 48px 0;
      color: var(--text-muted);
      mat-icon { font-size: 42px !important; width: 42px !important; height: 42px !important; opacity: 0.5; }
      p { font-size: 14px; font-family: var(--font-display); }
    }
  `]
})
export class PostDetailComponent implements OnInit {
  post: Post | undefined;
  segments: SpoilerSegment[] = [];

  flagReasons: { value: FlagReason; label: string }[] = [
    { value: 'spam',       label: '🚫 Spam'        },
    { value: 'offensive',  label: '😠 Offensive'   },
    { value: 'irrelevant', label: '🤔 Irrelevant'  },
    { value: 'other',      label: '📝 Other'       },
  ];

  constructor(
    private dialogRef: MatDialogRef<PostDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DetailDialogData,
    private dataService: DataService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadPost();
  }

  loadPost(): void {
    this.post = this.dataService.getPostById(this.data.postId);
    if (this.post) this.parseSegments(this.post.body);
  }

  parseSegments(body: string): void {
    const parts = body.split(/(\|\|.+?\|\|)/gs);
    this.segments = parts.map(part => {
      const isSpoiler = /^\|\|.+\|\|$/s.test(part);
      return {
        text: isSpoiler ? part.slice(2, -2) : part,
        isSpoiler,
        revealed: false,
      };
    });
  }

  get hasSpoilers(): boolean {
    return this.segments.some(s => s.isSpoiler);
  }

  expandAll(): void  { this.segments.forEach(s => { if (s.isSpoiler) s.revealed = true;  }); }
  collapseAll(): void { this.segments.forEach(s => { if (s.isSpoiler) s.revealed = false; }); }

get moodMeta() { return MOOD_META[this.post?.mood ?? 'relatable'] ?? MOOD_META['relatable']; }

getMoodColor(mood: string): 'primary' | 'danger' | 'success' | 'warning' | 'muted' {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'muted'> = {
    funny:     'warning',
    relatable: 'primary',
    savage:    'danger',
    wholesome: 'success',
    cursed:    'danger',
  };
  return map[mood] ?? 'muted';
}
  
  get isLiked():      boolean { return !!this.post && this.dataService.isLiked(this.post.id); }
  get isBookmarked(): boolean { return !!this.post && this.dataService.isBookmarked(this.post.id); }
  get isFlagged():    boolean { return !!this.post && this.dataService.isFlagged(this.post.id); }
  get isOwn():        boolean { return this.post?.authorId === this.dataService.currentUser()?.id; }

  toggleLike(): void     { if (this.post) this.dataService.toggleLike(this.post.id); }
  toggleBookmark(): void { if (this.post) this.dataService.toggleBookmark(this.post.id); }

  flagPost(reason: FlagReason): void {
    if (this.post) {
      this.dataService.flagPost(this.post.id, reason);
      this.snackBar.open('Post reported. Thanks!', '✕', { duration: 2500 });
    }
  }

  copyLink(): void {
    const token = `hashedin-meme://${this.data.postId}`;
    navigator.clipboard.writeText(token).then(() => {
      this.snackBar.open('Link copied to clipboard!', '✕', { duration: 2000 });
    });
  }

  editPost(): void {
    this.dialogRef.close();
    this.dialog.open(PostComposerComponent, {
      width: '640px',
      maxHeight: '90vh',
      panelClass: 'dark-dialog',
      data: { post: this.post }
    });
  }

//   deletePost(): void {
//     if (!this.post) return;
//     if (confirm('Delete this meme? This cannot be undone.')) {
//       this.dataService.deletePost(this.post.id);
//       this.snackBar.open('Meme deleted.', '✕', { duration: 2000 });
//       this.dialogRef.close({ deleted: true });
//     }
//   }
deletePost(): void {
  if (!this.post) return;

  const confirmRef = this.dialog.open(UiConfirmDialogComponent, {
    width: '360px',
    panelClass: 'dark-dialog',
    data: {
      title: 'Delete this meme?',
      message: 'This will permanently remove the meme from the feed. Everyone loses this masterpiece.',
      confirmLabel: 'Yes, delete it',
      cancelLabel: 'Keep it',
    } as ConfirmDialogData
  });

  confirmRef.afterClosed().subscribe(confirmed => {
    if (confirmed) {
      this.dataService.deletePost(this.post!.id);
      this.snackBar.open('Meme deleted. 🗑️', '✕', { duration: 2500 });
      this.dialogRef.close({ deleted: true });
    }
  });
}

  relativeTime(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)  return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)  return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  close(): void { this.dialogRef.close(); }
}