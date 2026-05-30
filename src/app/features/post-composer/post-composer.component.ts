import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DataService } from '../../core/services/data.service';
import { Mood, Post } from '../../core/models';
import { UiButtonComponent } from '../../shared/ui/ui-button/ui-button.component';
import { UiInputComponent } from '../../shared/ui/ui-input/ui-input.component';
import { UiTextareaComponent } from '../../shared/ui/ui-textarea/ui-textarea.component';
import { UiTagComponent } from '../../shared/ui/ui-tag/ui-tag.component';
import { UiModalComponent } from '../../shared/ui/ui-modal/ui-modal.component';

export interface ComposerDialogData {
  post?: Post; // if editing
}

const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'funny',     label: 'Funny',     emoji: '😂' },
  { value: 'relatable', label: 'Relatable', emoji: '😩' },
  { value: 'savage',    label: 'Savage',    emoji: '💀' },
  { value: 'wholesome', label: 'Wholesome', emoji: '🥺' },
  { value: 'cursed',    label: 'Cursed',    emoji: '😈' },
];

const SUGGESTED_TAGS = ['standup','sprint','qa','devops','design','prod','monday','bug','hotfix','pr','deploy','meeting'];

@Component({
  selector: 'app-post-composer',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatIconModule,
    MatSelectModule, MatFormFieldModule,
    UiButtonComponent, UiInputComponent,
    UiTextareaComponent, UiTagComponent, UiModalComponent
  ],
  template: `
    <app-ui-modal
      [title]="isEdit ? 'Edit Meme' : 'Drop a Meme'"
      headerIcon="edit_note"
      [showFooter]="true"
      (closed)="close()"
    >
      <div class="composer">

        <!-- Draft restored banner -->
        <div class="draft-banner" *ngIf="draftRestored">
          <mat-icon>history</mat-icon>
          <span>Draft restored from your last session</span>
          <button class="draft-discard" (click)="discardDraft()">Discard</button>
        </div>

        <!-- Title -->
        <app-ui-input
          label="Title (optional)"
          placeholder="Give it a punchy title..."
          [(ngModel)]="form.title"
          (valueChange)="autoSaveDraft()"
        />

        <!-- Body -->
        <div class="field-group">
          <app-ui-textarea
            label="The Meme *"
            placeholder="Type your one-liner, ASCII art, POV: meme..."
            [rows]="6"
            [(ngModel)]="form.body"
            [error]="bodyError"
            (valueChange)="onBodyChange()"
          />
          <p class="field-hint">Wrap spoilers like: ||spoiler text here||</p>
        </div>

        <!-- Mood -->
        <div class="field-group">
          <label class="field-label">Mood *</label>
          <div class="mood-grid">
            <button
              *ngFor="let m of moods"
              class="mood-btn"
              [class.mood-btn--selected]="form.mood === m.value"
              (click)="form.mood = m.value; autoSaveDraft()"
              type="button"
            >
              <span class="mood-emoji">{{ m.emoji }}</span>
              <span class="mood-label">{{ m.label }}</span>
            </button>
          </div>
        </div>

        <!-- Tags -->
        <div class="field-group">
          <label class="field-label">Tags</label>
          <div class="tag-input-row">
            <input
              class="tag-input"
              placeholder="Type a tag and press Enter..."
              [(ngModel)]="tagInput"
              (keydown.enter)="addTag()"
              (keydown.comma)="addTagOnComma($event)"
              maxlength="20"
            />
            <button class="tag-add-btn" (click)="addTag()" type="button">Add</button>
          </div>

          <!-- Selected tags -->
          <div class="tag-list" *ngIf="form.tags.length">
            <app-ui-tag
              *ngFor="let tag of form.tags"
              color="primary"
              [removable]="true"
              (removed)="removeTag(tag)"
            >#{{ tag }}</app-ui-tag>
          </div>

          <!-- Suggestions -->
          <div class="tag-suggestions">
            <span class="suggestions-label">Suggestions:</span>
            <app-ui-tag
              *ngFor="let tag of filteredSuggestions"
              color="default"
              [clickable]="true"
              (tagClick)="addSuggestedTag(tag)"
            >#{{ tag }}</app-ui-tag>
          </div>
        </div>

        <!-- Draft autosave note -->
        <p class="autosave-note" *ngIf="lastSaved">
          <mat-icon>check_circle</mat-icon>
          Draft autosaved {{ lastSaved }}
        </p>
      </div>

      <!-- Footer -->
      <ng-container slot="footer">
        <app-ui-button variant="ghost" (clicked)="close()">Cancel</app-ui-button>
        <app-ui-button
          variant="secondary"
          icon="save"
          (clicked)="saveManualDraft()"
        >Save Draft</app-ui-button>
        <app-ui-button
          variant="primary"
          icon="send"
          [loading]="submitting"
          (clicked)="submit()"
        >{{ isEdit ? 'Update' : 'Post It' }}</app-ui-button>
      </ng-container>
    </app-ui-modal>
  `,
  styles: [`
    .composer { display: flex; flex-direction: column; gap: 18px; }

    .draft-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: rgba(245,158,11,0.08);
      border: 1px solid rgba(245,158,11,0.25);
      border-radius: var(--radius-sm);
      font-size: 13px;
      color: #fbbf24;
      mat-icon { font-size: 16px !important; width: 16px !important; height: 16px !important; }
    }

    .draft-discard {
      margin-left: auto;
      background: none;
      border: none;
      color: #fbbf24;
      cursor: pointer;
      font-size: 12px;
      font-family: var(--font-display);
      text-decoration: underline;
      opacity: 0.8;
      &:hover { opacity: 1; }
    }

    .field-group { display: flex; flex-direction: column; gap: 6px; }

    .field-label {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      font-family: var(--font-display);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .field-hint {
      font-size: 12px;
      color: var(--text-muted);
      font-family: var(--font-body);
    }

    /* Mood grid */
    .mood-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
    }

    .mood-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      padding: 10px 6px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.15s;
      color: var(--text-muted);

      &:hover {
        border-color: rgba(108,71,255,0.5);
        color: var(--text-secondary);
        background: rgba(108,71,255,0.05);
      }

      &--selected {
        background: rgba(108,71,255,0.12);
        border-color: var(--primary);
        color: #a78bff;
      }
    }

    .mood-emoji { font-size: 20px; line-height: 1; }
    .mood-label { font-size: 10px; font-family: var(--font-display); font-weight: 600; letter-spacing: 0.02em; }

    /* Tag input */
    .tag-input-row {
      display: flex;
      gap: 8px;
    }

    .tag-input {
      flex: 1;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      color: var(--text-primary);
      font-size: 13px;
      padding: 9px 13px;
      outline: none;
      font-family: var(--font-body);
      transition: border-color 0.15s;
      &:focus { border-color: var(--primary); }
      &::placeholder { color: var(--text-muted); }
    }

    .tag-add-btn {
      padding: 9px 16px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 13px;
      font-family: var(--font-display);
      font-weight: 500;
      transition: all 0.15s;
      white-space: nowrap;
      &:hover { border-color: var(--primary); color: var(--primary); }
    }

    .tag-list { display: flex; flex-wrap: wrap; gap: 6px; }

    .tag-suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
    }

    .suggestions-label {
      font-size: 11px;
      color: var(--text-muted);
      font-family: var(--font-display);
    }

    .autosave-note {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--success);
      font-family: var(--font-display);
      mat-icon { font-size: 14px !important; width: 14px !important; height: 14px !important; }
    }
  `]
})
export class PostComposerComponent implements OnInit, OnDestroy {

  moods = MOODS;
  suggestedTags = SUGGESTED_TAGS;
  tagInput = '';
  submitting = false;
  draftRestored = false;
  lastSaved = '';
  bodyError = '';
  private autoSaveTimer: any;

  form = {
    title: '',
    body: '',
    tags: [] as string[],
    mood: 'relatable' as Mood,
  };

  get isEdit(): boolean { return !!this.data?.post; }

  get filteredSuggestions(): string[] {
    return this.suggestedTags.filter(t => !this.form.tags.includes(t));
  }

  constructor(
    private dialogRef: MatDialogRef<PostComposerComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ComposerDialogData,
    private dataService: DataService
  ) {}

  ngOnInit(): void {
    const draftKey = this.isEdit
      ? this.dataService.draftKey('edit', this.data.post!.id)
      : this.dataService.draftKey('new');

    const draft = this.dataService.getDraft(draftKey);

    if (draft) {
      this.form = {
        title: draft.title ?? '',
        body: draft.body,
        tags: draft.tags,
        mood: draft.mood as Mood,
      };
      this.draftRestored = true;
    } else if (this.isEdit) {
      const p = this.data.post!;
      this.form = {
        title: p.title ?? '',
        body: p.body,
        tags: [...p.tags],
        mood: p.mood,
      };
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.autoSaveTimer);
  }

  onBodyChange(): void {
    if (this.form.body.trim()) this.bodyError = '';
    this.autoSaveDraft();
  }

  autoSaveDraft(): void {
    clearTimeout(this.autoSaveTimer);
    this.autoSaveTimer = setTimeout(() => {
      const key = this.isEdit
        ? this.dataService.draftKey('edit', this.data.post!.id)
        : this.dataService.draftKey('new');
      this.dataService.saveDraft(key, {
        ...this.form,
        savedAt: new Date().toISOString()
      });
      const now = new Date();
      this.lastSaved = `at ${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`;
    }, 1000);
  }

  saveManualDraft(): void {
    clearTimeout(this.autoSaveTimer);
    const key = this.isEdit
      ? this.dataService.draftKey('edit', this.data.post!.id)
      : this.dataService.draftKey('new');
    this.dataService.saveDraft(key, {
      ...this.form,
      savedAt: new Date().toISOString()
    });
    this.lastSaved = 'just now';
  }

  discardDraft(): void {
    const key = this.isEdit
      ? this.dataService.draftKey('edit', this.data.post!.id)
      : this.dataService.draftKey('new');
    this.dataService.clearDraft(key);
    this.draftRestored = false;
    if (this.isEdit) {
      const p = this.data.post!;
      this.form = { title: p.title ?? '', body: p.body, tags: [...p.tags], mood: p.mood };
    } else {
      this.form = { title: '', body: '', tags: [], mood: 'relatable' };
    }
  }

  addTag(): void {
    const tag = this.tagInput.trim().toLowerCase().replace(/^#/, '').replace(/,/g, '');
    if (tag && !this.form.tags.includes(tag) && this.form.tags.length < 8) {
      this.form.tags = [...this.form.tags, tag];
      this.autoSaveDraft();
    }
    this.tagInput = '';
  }

  addTagOnComma(event: Event): void {
    event.preventDefault();
    this.addTag();
  }

  addSuggestedTag(tag: string): void {
    if (!this.form.tags.includes(tag) && this.form.tags.length < 8) {
      this.form.tags = [...this.form.tags, tag];
      this.autoSaveDraft();
    }
  }

  removeTag(tag: string): void {
    this.form.tags = this.form.tags.filter(t => t !== tag);
    this.autoSaveDraft();
  }

  submit(): void {
    if (!this.form.body.trim()) {
      this.bodyError = 'Meme body cannot be empty!';
      return;
    }
    this.submitting = true;

    setTimeout(() => {
      if (this.isEdit) {
        this.dataService.updatePost(this.data.post!.id, {
          title: this.form.title,
          body: this.form.body,
          tags: this.form.tags,
          mood: this.form.mood,
        });
        const key = this.dataService.draftKey('edit', this.data.post!.id);
        this.dataService.clearDraft(key);
      } else {
        this.dataService.createPost({
          title: this.form.title,
          body: this.form.body,
          tags: this.form.tags,
          mood: this.form.mood,
        });
        this.dataService.clearDraft(this.dataService.draftKey('new'));
      }
      this.submitting = false;
      this.dialogRef.close({ saved: true });
    }, 400);
  }

  close(): void {
    this.dialogRef.close();
  }
}