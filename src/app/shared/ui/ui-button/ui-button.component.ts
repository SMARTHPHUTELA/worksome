import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-ui-button',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <button
      [class]="'ui-btn ui-btn--' + variant + ' ui-btn--' + size"
      [disabled]="disabled || loading"
      (click)="clicked.emit($event)"
      [attr.aria-label]="ariaLabel || null"
    >
      <mat-progress-spinner
        *ngIf="loading"
        diameter="16"
        mode="indeterminate"
        class="btn-spinner"
      />
      <mat-icon *ngIf="icon && !loading" class="btn-icon">{{ icon }}</mat-icon>
      <span *ngIf="variant !== 'icon'" class="btn-label">
        <ng-content />
      </span>
    </button>
  `,
  styles: [`
    .ui-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s ease;
      white-space: nowrap;
      line-height: 1;

      &:disabled { opacity: 0.45; cursor: not-allowed; }

      &--sm  { padding: 6px 12px;  font-size: 12px; }
      &--md  { padding: 9px 18px;  font-size: 14px; }
      &--lg  { padding: 12px 24px; font-size: 15px; }

      &--primary {
        background: var(--primary);
        color: #fff;
        &:hover:not(:disabled) { background: #7c5cff; transform: translateY(-1px); }
        &:active { transform: translateY(0); }
      }

      &--secondary {
        background: var(--surface-2);
        color: var(--text-primary);
        border: 1px solid var(--border);
        &:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
      }

      &--ghost {
        background: transparent;
        color: var(--text-secondary);
        &:hover:not(:disabled) { background: var(--surface-2); color: var(--text-primary); }
      }

      &--danger {
        background: transparent;
        color: var(--accent);
        border: 1px solid var(--accent);
        &:hover:not(:disabled) { background: rgba(255,107,107,0.1); }
      }

      &--icon {
        padding: 8px;
        border-radius: 50%;
        background: transparent;
        color: var(--text-secondary);
        min-width: 36px;
        height: 36px;
        justify-content: center;
        &:hover:not(:disabled) { background: var(--surface-2); color: var(--text-primary); }
      }
    }

    .btn-icon { font-size: 18px; width: 18px; height: 18px; }
    .btn-spinner { display: inline-block; }
  `]
})
export class UiButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() icon?: string;
  @Input() disabled = false;
  @Input() loading = false;
  @Input() ariaLabel?: string;
  @Output() clicked = new EventEmitter<MouseEvent>();
}