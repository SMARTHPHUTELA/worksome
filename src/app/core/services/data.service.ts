import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import {
  Post, User, Like, Bookmark, Flag,
  Draft, Preferences, Mood, Team,
  FlagReason, SortOrder
} from '../models';

const KEYS = {
  SEEDED:      'hashedin:seeded',
  CURRENT_USER:'hashedin:currentUser',
  POSTS:       'hashedin:posts',
  LIKES:       'hashedin:likes',
  BOOKMARKS:   'hashedin:bookmarks',
  FLAGS:       'hashedin:flags',
  PREFS:       'hashedin:prefs',
};

@Injectable({ providedIn: 'root' })
export class DataService {

  // ── Signals ──────────────────────────────────────────────
  private _posts     = signal<Post[]>([]);
  private _likes     = signal<Like[]>([]);
  private _bookmarks = signal<Bookmark[]>([]);
  private _flags     = signal<Flag[]>([]);
  private _prefs     = signal<Preferences>(this.defaultPrefs(''));
  private _currentUser = signal<User | null>(null);

  readonly posts       = this._posts.asReadonly();
  readonly likes       = this._likes.asReadonly();
  readonly bookmarks   = this._bookmarks.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  readonly prefs       = this._prefs.asReadonly();

  constructor(private storage: StorageService) {
    this.init();
  }

  // ── Init ─────────────────────────────────────────────────
  private init(): void {
    if (!this.storage.has(KEYS.SEEDED)) {
      this.seed();
      this.storage.set(KEYS.SEEDED, true);
    }
    this._posts.set(this.storage.get<Post[]>(KEYS.POSTS) ?? []);
    this._likes.set(this.storage.get<Like[]>(KEYS.LIKES) ?? []);
    this._bookmarks.set(this.storage.get<Bookmark[]>(KEYS.BOOKMARKS) ?? []);
    this._flags.set(this.storage.get<Flag[]>(KEYS.FLAGS) ?? []);

    const savedUser = this.storage.get<User>(KEYS.CURRENT_USER);
    const user = savedUser ?? this.getUsers()[0];
    this._currentUser.set(user);
    this.storage.set(KEYS.CURRENT_USER, user);

    const savedPrefs = this.storage.get<Preferences>(KEYS.PREFS);
    this._prefs.set(savedPrefs ?? this.defaultPrefs(user.id));
  }

  // ── Seed ─────────────────────────────────────────────────
  private seed(): void {
    const users = this.getUsers();
    const now = Date.now();

    const posts: Post[] = [
      {
        id: 'p1', authorId: users[0].id, authorName: users[0].name,
        authorAvatar: users[0].avatar, team: 'Engineering',
        title: 'Monday Morning Energy',
        body: `Me before standup:\n\n    ( •_•)\n    ( •_•)>⌐■-■\n    (⌐■-■)\n\nMe after standup: ||just staring at the wall for 20 mins||`,
        tags: ['standup', 'monday', 'mood'], mood: 'relatable',
        createdAt: new Date(now - 86400000 * 2).toISOString(),
        updatedAt: new Date(now - 86400000 * 2).toISOString(),
        likeCount: 12, isDeleted: false
      },
      {
        id: 'p2', authorId: users[1].id, authorName: users[1].name,
        authorAvatar: users[1].avatar, team: 'QA',
        title: undefined,
        body: `POV: You asked the dev "is this tested?" \n\nDev: "It works on my machine"\n\n||It did not work on any other machine||`,
        tags: ['qa', 'testing', 'classic'], mood: 'savage',
        createdAt: new Date(now - 86400000 * 1).toISOString(),
        updatedAt: new Date(now - 86400000 * 1).toISOString(),
        likeCount: 34, isDeleted: false
      },
      {
        id: 'p3', authorId: users[2].id, authorName: users[2].name,
        authorAvatar: users[2].avatar, team: 'Design',
        title: 'Figma vs Reality',
        body: `Designer: "Just make it pop!"\n\nDev: "...pop how?"\n\nDesigner: "You know... ||just make it look less like garbage||"`,
        tags: ['design', 'dev', 'communication'], mood: 'funny',
        createdAt: new Date(now - 3600000 * 5).toISOString(),
        updatedAt: new Date(now - 3600000 * 5).toISOString(),
        likeCount: 8, isDeleted: false
      },
      {
        id: 'p4', authorId: users[3].id, authorName: users[3].name,
        authorAvatar: users[3].avatar, team: 'Product',
        title: undefined,
        body: `Sprint planning be like:\n\nPM: "This is a 2-pointer"\nDev: "This is a 13-pointer"\nPM: "How about 3?"\nDev: ||*has already quit mentally*||`,
        tags: ['sprint', 'planning', 'poker'], mood: 'relatable',
        createdAt: new Date(now - 3600000 * 2).toISOString(),
        updatedAt: new Date(now - 3600000 * 2).toISOString(),
        likeCount: 21, isDeleted: false
      },
      {
        id: 'p5', authorId: users[4].id, authorName: users[4].name,
        authorAvatar: users[4].avatar, team: 'DevOps',
        title: 'The Pipeline',
        body: `CI/CD pipeline:\n\n  [Build ✅] → [Test ✅] → [Deploy ✅]\n        ↓\n  [Production 🔥]\n\n||we do not talk about what happened next||`,
        tags: ['devops', 'cicd', 'production'], mood: 'cursed',
        createdAt: new Date(now - 1800000).toISOString(),
        updatedAt: new Date(now - 1800000).toISOString(),
        likeCount: 45, isDeleted: false
      },
      {
        id: 'p6', authorId: users[0].id, authorName: users[0].name,
        authorAvatar: users[0].avatar, team: 'Engineering',
        title: 'Code Review Comments',
        body: `PR comment: "This could be simplified"\n\nMe: *simplifies it*\n\nNext PR comment: "This is too simple, needs more clarity"\n\n||I have been staring at this for 3 days||`,
        tags: ['codereview', 'pr', 'pain'], mood: 'savage',
        createdAt: new Date(now - 600000).toISOString(),
        updatedAt: new Date(now - 600000).toISOString(),
        likeCount: 17, isDeleted: false
      },
      {
        id: 'p7', authorId: users[1].id, authorName: users[1].name,
        authorAvatar: users[1].avatar, team: 'QA',
        title: undefined,
        body: `A bug has 0 repro steps.\nA feature has 47 edge cases.\nA hotfix introduces 3 new bugs.\n\nThis is the way. 🙏`,
        tags: ['bugs', 'wholesome', 'qa'], mood: 'wholesome',
        createdAt: new Date(now - 120000).toISOString(),
        updatedAt: new Date(now - 120000).toISOString(),
        likeCount: 6, isDeleted: false
      },
    ];

    this.storage.set(KEYS.POSTS, posts);
    this.storage.set(KEYS.LIKES, []);
    this.storage.set(KEYS.BOOKMARKS, []);
    this.storage.set(KEYS.FLAGS, []);
  }

  // ── Static users (no auth needed) ────────────────────────
  getUsers(): User[] {
    return [
      { id: 'u1', name: 'Arjun Kapoor',   team: 'Engineering', avatar: 'AK' },
      { id: 'u2', name: 'Sneha Rao',      team: 'QA',          avatar: 'SR' },
      { id: 'u3', name: 'Dev Malhotra',   team: 'Design',      avatar: 'DM' },
      { id: 'u4', name: 'Priya Nair',     team: 'Product',     avatar: 'PN' },
      { id: 'u5', name: 'Rohan Mehta',    team: 'DevOps',      avatar: 'RM' },
    ];
  }

  switchUser(userId: string): void {
    const user = this.getUsers().find(u => u.id === userId);
    if (!user) return;
    this._currentUser.set(user);
    this.storage.set(KEYS.CURRENT_USER, user);
    const prefs = this.storage.get<Preferences>(`${KEYS.PREFS}:${userId}`) ?? this.defaultPrefs(userId);
    this._prefs.set(prefs);
    this.storage.set(KEYS.PREFS, prefs);
  }

  // ── Posts CRUD ───────────────────────────────────────────
  createPost(data: { title?: string; body: string; tags: string[]; mood: Mood }): Post {
    const user = this._currentUser()!;
    const post: Post = {
      id: 'p' + Date.now(),
      authorId: user.id, authorName: user.name, authorAvatar: user.avatar,
      team: user.team as Team,
      title: data.title?.trim() || undefined,
      body: data.body.trim(),
      tags: data.tags,
      mood: data.mood,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likeCount: 0,
      isDeleted: false
    };
    const updated = [post, ...this._posts()];
    this._posts.set(updated);
    this.storage.set(KEYS.POSTS, updated);
    return post;
  }

  updatePost(postId: string, data: { title?: string; body: string; tags: string[]; mood: Mood }): void {
    const updated = this._posts().map(p =>
      p.id === postId
        ? { ...p, title: data.title?.trim() || undefined, body: data.body.trim(),
            tags: data.tags, mood: data.mood, updatedAt: new Date().toISOString() }
        : p
    );
    this._posts.set(updated);
    this.storage.set(KEYS.POSTS, updated);
  }

  deletePost(postId: string): void {
    const updated = this._posts().map(p =>
      p.id === postId ? { ...p, isDeleted: true } : p
    );
    this._posts.set(updated);
    this.storage.set(KEYS.POSTS, updated);
  }

  getPostById(postId: string): Post | undefined {
    return this._posts().find(p => p.id === postId && !p.isDeleted);
  }

  // ── Likes ────────────────────────────────────────────────
  toggleLike(postId: string): void {
    const userId = this._currentUser()!.id;
    const existing = this._likes().find(l => l.userId === userId && l.postId === postId);
    let updatedLikes: Like[];
    let delta: number;

    if (existing) {
      updatedLikes = this._likes().filter(l => !(l.userId === userId && l.postId === postId));
      delta = -1;
    } else {
      updatedLikes = [...this._likes(), { userId, postId }];
      delta = 1;
    }

    const updatedPosts = this._posts().map(p =>
      p.id === postId ? { ...p, likeCount: Math.max(0, p.likeCount + delta) } : p
    );

    this._likes.set(updatedLikes);
    this._posts.set(updatedPosts);
    this.storage.set(KEYS.LIKES, updatedLikes);
    this.storage.set(KEYS.POSTS, updatedPosts);
  }

  isLiked(postId: string): boolean {
    const userId = this._currentUser()?.id;
    return this._likes().some(l => l.userId === userId && l.postId === postId);
  }

  // ── Bookmarks ────────────────────────────────────────────
  toggleBookmark(postId: string): void {
    const userId = this._currentUser()!.id;
    const existing = this._bookmarks().find(b => b.userId === userId && b.postId === postId);
    const updated = existing
      ? this._bookmarks().filter(b => !(b.userId === userId && b.postId === postId))
      : [...this._bookmarks(), { userId, postId }];
    this._bookmarks.set(updated);
    this.storage.set(KEYS.BOOKMARKS, updated);
  }

  isBookmarked(postId: string): boolean {
    const userId = this._currentUser()?.id;
    return this._bookmarks().some(b => b.userId === userId && b.postId === postId);
  }

  // ── Flags ─────────────────────────────────────────────────
  flagPost(postId: string, reason: FlagReason): void {
    const userId = this._currentUser()!.id;
    const alreadyFlagged = this._flags().some(f => f.userId === userId && f.postId === postId);
    if (alreadyFlagged) return;
    const flag: Flag = {
      id: 'f' + Date.now(), userId, postId, reason,
      status: 'pending', createdAt: new Date().toISOString()
    };
    const updated = [...this._flags(), flag];
    this._flags.set(updated);
    this.storage.set(KEYS.FLAGS, updated);
  }

  isFlagged(postId: string): boolean {
    const userId = this._currentUser()?.id;
    return this._flags().some(f => f.userId === userId && f.postId === postId);
  }

  // ── Drafts ───────────────────────────────────────────────
  saveDraft(key: string, draft: Draft): void {
    this.storage.set(key, draft);
  }

  getDraft(key: string): Draft | null {
    return this.storage.get<Draft>(key);
  }

  clearDraft(key: string): void {
    this.storage.remove(key);
  }

  draftKey(type: 'new'): string;
  draftKey(type: 'edit', postId: string): string;
  draftKey(type: 'new' | 'edit', postId?: string): string {
    const userId = this._currentUser()!.id;
    return type === 'new'
      ? `draft:${userId}:new`
      : `draft:${userId}:post:${postId}`;
  }

  // ── Preferences ──────────────────────────────────────────
  updatePrefs(partial: Partial<Preferences>): void {
    const updated = { ...this._prefs(), ...partial };
    this._prefs.set(updated);
    this.storage.set(KEYS.PREFS, updated);
  }

  private defaultPrefs(userId: string): Preferences {
    return {
      userId,
      sortOrder: 'newest',
      filterTeam: [],
      filterMoods: [],
      filterTags: [],
      savedOnly: false,
      likedOnly: false,
    };
  }

  // ── Computed helpers ─────────────────────────────────────
  getFilteredPosts(search: string): Post[] {
    const prefs = this._prefs();
    const userId = this._currentUser()?.id ?? '';
    const q = search.toLowerCase().trim();

    return this._posts()
      .filter(p => !p.isDeleted)
      .filter(p => {
        if (q) {
          const inTitle = p.title?.toLowerCase().includes(q) ?? false;
          const inBody  = p.body.toLowerCase().includes(q);
          if (!inTitle && !inBody) return false;
        }
        if (prefs.filterTeam.length && !prefs.filterTeam.includes(p.team)) return false;
        if (prefs.filterMoods.length && !prefs.filterMoods.includes(p.mood)) return false;
        if (prefs.filterTags.length && !prefs.filterTags.some(t => p.tags.includes(t))) return false;
        if (prefs.savedOnly && !this.isBookmarked(p.id)) return false;
        if (prefs.likedOnly && !this.isLiked(p.id)) return false;
        return true;
      })
      .sort((a, b) => {
        const da = new Date(a.createdAt).getTime();
        const db = new Date(b.createdAt).getTime();
        return prefs.sortOrder === 'newest' ? db - da : da - db;
      });
  }
}