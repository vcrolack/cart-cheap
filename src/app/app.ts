import { Component, Injector, OnDestroy, afterNextRender, inject, signal, viewChildren } from '@angular/core';
import { CartItemRow } from './cart/cart-item-row';
import { CartStore, RemovedItem } from './cart/cart-store';
import { ClpPipe } from './shared/format';

const UNDO_MS = 5000;

@Component({
  selector: 'app-root',
  imports: [CartItemRow, ClpPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnDestroy {
  protected readonly store = inject(CartStore);
  private readonly injector = inject(Injector);
  private readonly rows = viewChildren(CartItemRow);

  protected readonly lastRemoved = signal<RemovedItem | null>(null);
  private undoTimer?: ReturnType<typeof setTimeout>;

  protected addItem(): void {
    this.store.add();
    // Enfoca el nombre del item nuevo una vez que se renderiza.
    afterNextRender(() => this.rows().at(-1)?.focusName(), { injector: this.injector });
  }

  protected removeItem(id: string): void {
    const removed = this.store.remove(id);
    if (!removed) return;
    this.lastRemoved.set(removed);
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastRemoved.set(null), UNDO_MS);
  }

  protected undoRemove(): void {
    const removed = this.lastRemoved();
    if (removed) this.store.restore(removed);
    this.dismissUndo();
  }

  protected clearAll(): void {
    if (confirm('¿Vaciar la lista? Se eliminarán todos los items.')) {
      this.store.clear();
      this.dismissUndo();
    }
  }

  private dismissUndo(): void {
    clearTimeout(this.undoTimer);
    this.lastRemoved.set(null);
  }

  ngOnDestroy(): void {
    clearTimeout(this.undoTimer);
  }
}
