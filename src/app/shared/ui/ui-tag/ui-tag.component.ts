import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';

export type TagColor = 'default' | 'primary' | 'mood' | 'team';

@Component({
  selector: 'app-ui-tag',
  standalone: true,
  imports: [CommonModule, MatChipsModule, MatIconModule],
  template: `
    <span
      class="ui-tag"
      [class]="'ui-tag ui-tag--' + color + (selected ? ' ui-tag--selected' : '') + (clickable ? ' ui-tag--clickable' : '')"
      (click)="clickable && tagClick.emit()"
    >
      <mat-icon *ngIf="icon" class="tag-icon">{{ icon }}</mat-icon>
      <ng-content />
      <mat-icon *ngIf="removable" class="tag-remove" (click)="$event.stopPropagation(); removed.emit()">close</mat-icon>
    </span>
  `,
  styles: [`
    .ui-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 100px;
      font-size: 11px;
      font-weight: 500;
      font-family: var(--font-display);
      line-height: 1.6;
      transition: all 0.15s;
      border: 1px solid transparent;

      &--default  { background: var(--surface-2); color: var(--text-secondary); border-color: var(--border); }
      &--primary  { background: rgba(108,71,255,0.15); color: #a78bff; border-color: rgba(108,71,255,0.3); }
      &--mood     { background: rgba(255,107,107,0.12); color: #ff9b9b; border-color: rgba(255,107,107,0.25); }
      &--team     { background: rgba(34,197,94,0.12); color: #4ade80; border-color: rgba(34,197,94,0.25); }

      &--selected { background: var(--primary); color: #fff; border-color: var(--primary); }
      &--clickable { cursor: pointer;
        &:hover { opacity: 0.85; transform: scale(1.04); }
      }
    }
    .tag-icon   { font-size: 12px; width: 12px; height: 12px; }
    .tag-remove { font-size: 14px; width: 14px; height: 14px; cursor: pointer; opacity: 0.7;
      &:hover { opacity: 1; }
    }
  `]
})
export class UiTagComponent {
  @Input() color: TagColor = 'default';
  @Input() icon = '';
  @Input() selected = false;
  @Input() clickable = false;
  @Input() removable = false;
  @Output() tagClick = new EventEmitter<void>();
  @Output() removed = new EventEmitter<void>();
}