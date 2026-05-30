import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { UiButtonComponent } from '../ui-button/ui-button.component';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

@Component({
  selector: 'app-ui-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatIconModule, UiButtonComponent],
  template: `
    <div class="confirm-dialog">
      <div class="confirm-dialog__icon">
        <mat-icon>delete_forever</mat-icon>
      </div>

      <h2 class="confirm-dialog__title">{{ data.title }}</h2>
      <p class="confirm-dialog__message">{{ data.message }}</p>

      <div class="confirm-dialog__actions">
        <app-ui-button
          variant="ghost"
          (clicked)="cancel()"
        >{{ data.cancelLabel || 'Cancel' }}</app-ui-button>

        <app-ui-button
          variant="danger"
          icon="delete_outline"
          (clicked)="confirm()"
        >{{ data.confirmLabel || 'Delete' }}</app-ui-button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-dialog {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      padding: 32px 28px 24px;
      background: var(--surface);
      text-align: center;

      &__icon {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: rgba(255, 107, 107, 0.1);
        border: 1px solid rgba(255, 107, 107, 0.25);
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon {
          font-size: 26px !important;
          width: 26px !important;
          height: 26px !important;
          color: var(--accent);
        }
      }

      &__title {
        font-family: var(--font-display);
        font-size: 17px;
        font-weight: 600;
        color: var(--text-primary);
        margin: 0;
      }

      &__message {
        font-size: 13px;
        color: var(--text-secondary);
        line-height: 1.6;
        margin: 0;
        max-width: 280px;
      }

      &__actions {
        display: flex;
        gap: 10px;
        margin-top: 8px;
      }
    }
  `]
})
export class UiConfirmDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<UiConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  confirm(): void { this.dialogRef.close(true); }
  cancel(): void  { this.dialogRef.close(false); }
}