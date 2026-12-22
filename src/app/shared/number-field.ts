import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { formatDecimal, formatInteger } from './format';

/**
 * Campo numérico pensado para móvil: abre el teclado numérico, muestra el valor
 * formateado (12.990 / 1,5) y, mientras tiene foco, deja escribir libremente.
 */
@Component({
  selector: 'app-number-field',
  template: `
    <input
      #el
      type="text"
      autocomplete="off"
      enterkeyhint="done"
      [attr.inputmode]="decimals() ? 'decimal' : 'numeric'"
      [attr.aria-label]="label()"
      [placeholder]="placeholder()"
      [value]="display()"
      (focus)="onFocus()"
      (input)="onInput()"
      (blur)="focused.set(false)"
      (keydown.enter)="el.blur()"
    />
  `,
  styles: `
    :host { display: block; min-width: 0; }
    input {
      width: 100%;
      font: inherit;
      color: inherit;
      text-align: inherit;
      background: transparent;
      border: 0;
      outline: none;
      padding: 0;
    }
  `,
})
export class NumberField {
  readonly value = input.required<number>();
  readonly decimals = input(false);
  readonly label = input('');
  readonly placeholder = input('0');
  readonly valueChange = output<number>();

  protected readonly focused = signal(false);
  private readonly draft = signal('');
  private readonly el = viewChild.required<ElementRef<HTMLInputElement>>('el');

  protected readonly display = computed(() => {
    if (this.focused()) return this.draft();
    const v = this.value();
    if (v === 0) return '';
    return this.decimals() ? formatDecimal(v) : formatInteger(v);
  });

  focus(): void {
    this.el().nativeElement.focus();
  }

  protected onFocus(): void {
    const v = this.value();
    this.draft.set(v === 0 ? '' : this.decimals() ? String(v).replace('.', ',') : String(v));
    this.focused.set(true);
    // Seleccionar todo facilita reemplazar el valor con un solo toque.
    setTimeout(() => this.el().nativeElement.select());
  }

  protected onInput(): void {
    const input = this.el().nativeElement;
    const clean = this.decimals() ? cleanDecimal(input.value) : input.value.replace(/\D/g, '');
    if (clean !== input.value) input.value = clean;
    this.draft.set(clean);
    const n = Number(clean.replace(',', '.'));
    this.valueChange.emit(Number.isFinite(n) ? n : 0);
  }
}

/** Deja solo dígitos y un separador decimal (coma), con máximo 3 decimales. */
function cleanDecimal(raw: string): string {
  const s = raw.replace(/\./g, ',').replace(/[^\d,]/g, '');
  const [int, ...rest] = s.split(',');
  return rest.length ? `${int},${rest.join('').slice(0, 3)}` : int;
}
