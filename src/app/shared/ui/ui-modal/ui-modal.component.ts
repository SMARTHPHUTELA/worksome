import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-ui-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule],
  template: `
    <div class="ui-modal">
      <div class="ui-modal__header">
        <div class="ui-modal__title-row">
          <mat-icon *ngIf="headerIcon" class="header-icon">{{ headerIcon }}</mat-icon>
          <h2 class="ui-modal__title">{{ title }}</h2>
        </div>
        <button class="close-btn" (click)="closed.emit()" aria-label="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      <div class="ui-modal__body">
        <ng-content />
      </div>
      <div class="ui-modal__footer" *ngIf="showFooter">
        <ng-content select="[slot=footer]" />
      </div>
    </div>
  `,
  styles: [`
    .ui-modal {
      display: flex;
      flex-direction: column;
      max-height: 90vh;
      width: 100%;

      &__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px 16px;
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }

      &__title-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      &__title {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
        margin: 0;
      }

      &__body {
        overflow-y: auto;
        padding: 20px 24px;
        flex: 1;
      }

      &__footer {
        padding: 16px 24px;
        border-top: 1px solid var(--border);
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        flex-shrink: 0;
      }
    }

    .header-icon { color: var(--primary); font-size: 22px; }

    .close-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-muted);
      padding: 6px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      transition: all 0.15s;
      &:hover { background: var(--surface-2); color: var(--text-primary); }
    }
  `]
})
export class UiModalComponent {
  @Input() title = '';
  @Input() headerIcon = '';
  @Input() showFooter = false;
  @Output() closed = new EventEmitter<void>();
}