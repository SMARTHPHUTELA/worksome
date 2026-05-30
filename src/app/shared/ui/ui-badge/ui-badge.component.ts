import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatBadgeModule } from '@angular/material/badge';

@Component({
  selector: 'app-ui-badge',
  standalone: true,
  imports: [CommonModule, MatBadgeModule],
  template: `
    <span class="ui-badge ui-badge--{{ color }}">
      <ng-content />
    </span>
  `,
  styles: [`
    .ui-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px 8px;
      border-radius: 100px;
      font-size: 11px;
      font-weight: 600;
      font-family: var(--font-display);

      &--primary { background: rgba(108,71,255,0.2); color: #a78bff; }
      &--success { background: rgba(34,197,94,0.15); color: #4ade80; }
      &--warning { background: rgba(245,158,11,0.15); color: #fbbf24; }
      &--danger  { background: rgba(255,107,107,0.15); color: #ff9b9b; }
      &--muted   { background: var(--surface-2); color: var(--text-muted); }
    }
  `]
})
export class UiBadgeComponent {
  @Input() color: 'primary' | 'success' | 'warning' | 'danger' | 'muted' = 'primary';
}