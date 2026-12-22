import { Injectable, computed, signal } from '@angular/core';
import { CartItem, lineTotal } from './cart-item';

export const STORAGE_KEY = 'cart-cheap:items';

export interface RemovedItem {
  item: CartItem;
  index: number;
}

/**
 * Estado del carro. Cada acción (agregar, editar, marcar, eliminar, vaciar)
 * pasa por `commit`, que actualiza el signal y escribe en localStorage.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly _items = signal<CartItem[]>(loadItems());

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);
  readonly total = computed(() => sum(this._items()));
  readonly inCartItems = computed(() => this._items().filter((i) => i.inCart));
  readonly inCartTotal = computed(() => sum(this.inCartItems()));

  add(): CartItem {
    const item: CartItem = { id: newId(), name: '', quantity: 1, price: 0, inCart: false };
    this.commit([...this._items(), item]);
    return item;
  }

  update(id: string, patch: Partial<Omit<CartItem, 'id'>>): void {
    this.commit(this._items().map((i) => (i.id === id ? sanitize({ ...i, ...patch }) : i)));
  }

  remove(id: string): RemovedItem | undefined {
    const items = this._items();
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return undefined;
    this.commit(items.filter((i) => i.id !== id));
    return { item: items[index], index };
  }

  restore({ item, index }: RemovedItem): void {
    const items = [...this._items()];
    items.splice(Math.min(index, items.length), 0, item);
    this.commit(items);
  }

  clear(): void {
    this.commit([]);
  }

  private commit(items: CartItem[]): void {
    this._items.set(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Almacenamiento lleno o bloqueado (p. ej. modo privado): la app sigue funcionando en memoria.
    }
  }
}

function sum(items: CartItem[]): number {
  return items.reduce((acc, i) => acc + lineTotal(i), 0);
}

function newId(): string {
  // crypto.randomUUID solo existe en contextos seguros (https/localhost).
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function toNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function sanitize(raw: Partial<CartItem>): CartItem {
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : newId(),
    name: typeof raw.name === 'string' ? raw.name : '',
    quantity: toNumber(raw.quantity),
    price: Math.round(toNumber(raw.price)),
    inCart: raw.inCart === true,
  };
}

function loadItems(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((x) => x && typeof x === 'object').map((x) => sanitize(x))
      : [];
  } catch {
    return [];
  }
}
