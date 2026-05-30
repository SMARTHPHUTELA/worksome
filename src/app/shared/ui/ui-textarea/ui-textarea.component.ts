import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-ui-textarea',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => UiTextareaComponent),
    multi: true
  }],
  template: `
    <mat-form-field class="ui-textarea-field" appearance="outline">
      <mat-label *ngIf="label">{{ label }}</mat-label>
      <textarea
        matInput
        [placeholder]="placeholder"
        [rows]="rows"
        [value]="value"
        [disabled]="isDisabled"
        (input)="onInput($event)"
        (blur)="onTouched()"
        cdkTextareaAutosize
      ></textarea>
      <mat-hint *ngIf="hint" align="end">{{ hint }}</mat-hint>
      <mat-error *ngIf="error">{{ error }}</mat-error>
    </mat-form-field>
  `,
  styles: [`
    .ui-textarea-field {
      width: 100%;
      --mdc-outlined-text-field-outline-color: var(--border);
      --mdc-outlined-text-field-focus-outline-color: var(--primary);
      --mdc-outlined-text-field-label-text-color: var(--text-secondary);
      --mdc-outlined-text-field-input-text-color: var(--text-primary);
      --mdc-outlined-text-field-container-shape: 8px;
      --mat-form-field-container-text-size: 14px;
    }
    textarea { font-family: var(--font-body) !important; line-height: 1.6 !important; resize: vertical; }
  `]
})
export class UiTextareaComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = '';
  @Input() rows = 4;
  @Input() hint = '';
  @Input() error = '';
  @Output() valueChange = new EventEmitter<string>();

  value = '';
  isDisabled = false;
  onChange = (_: string) => {};
  onTouched = () => {};

  onInput(event: Event): void {
    const val = (event.target as HTMLTextAreaElement).value;
    this.value = val;
    this.onChange(val);
    this.valueChange.emit(val);
  }

  writeValue(val: string): void { this.value = val ?? ''; }
  registerOnChange(fn: (_: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.isDisabled = disabled; }
}