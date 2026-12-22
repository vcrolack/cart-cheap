import { Component, ElementRef, computed, inject, input, output, viewChild } from '@angular/core';
import { CartItem, lineTotal } from './cart-item';
import { CartStore } from './cart-store';
import { ClpPipe } from '../shared/format';
import { NumberField } from '../shared/number-field';

@Component({
  selector: 'app-cart-item-row',
  imports: [ClpPipe, NumberField],
  templateUrl: './cart-item-row.html',
  styleUrl: './cart-item-row.scss',
  host: { '[class.done]': 'item().inCart' },
})
export class CartItemRow {
  private readonly store = inject(CartStore);

  readonly item = input.required<CartItem>();
  readonly removed = output<string>();

  protected readonly total = computed(() => lineTotal(this.item()));

  private readonly nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');
  private readonly priceField = viewChild.required<NumberField>('priceField');

  focusName(): void {
    this.nameInput().nativeElement.focus();
  }

  protected focusPrice(): void {
    this.priceField().focus();
  }

  protected setName(name: string): void {
    this.store.update(this.item().id, { name });
  }

  protected setQuantity(quantity: number): void {
    this.store.update(this.item().id, { quantity });
  }

  protected setPrice(price: number): void {
    this.store.update(this.item().id, { price });
  }

  protected step(delta: number): void {
    const q = Math.max(0, Math.round((this.item().quantity + delta) * 1000) / 1000);
    this.setQuantity(q);
  }

  protected toggle(): void {
    this.store.update(this.item().id, { inCart: !this.item().inCart });
  }
}
