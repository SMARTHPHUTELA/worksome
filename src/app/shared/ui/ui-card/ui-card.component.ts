import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatRippleModule } from '@angular/material/core';

@Component({
  selector: 'app-ui-card',
  standalone: true,
  imports: [CommonModule, MatRippleModule],
  template: `
    <div
      class="ui-card"
      [class.ui-card--clickable]="clickable"
      [class.ui-card--elevated]="elevated"
      (click)="clickable && cardClick.emit()"
      matRipple
      [matRippleDisabled]="!clickable"
      [matRippleColor]="'rgba(108,71,255,0.08)'"
    >
      <ng-content />
    </div>
  `,
  styles: [`
    .ui-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
      position: relative;
      overflow: hidden;

      &--clickable {
        cursor: pointer;
        &:hover {
          border-color: rgba(108,71,255,0.5);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }
      }

      &--elevated {
        box-shadow: 0 4px 16px rgba(0,0,0,0.25);
      }
    }
  `]
})
export class UiCardComponent {
  @Input() clickable = false;
  @Input() elevated = false;
  @Output() cardClick = new EventEmitter<void>();
}