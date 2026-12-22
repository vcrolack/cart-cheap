import { TestBed } from '@angular/core/testing';
import { CartStore, STORAGE_KEY } from './cart-store';

function stored() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
}

describe('CartStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('agrega items y los persiste', () => {
    const store = TestBed.inject(CartStore);
    const item = store.add();
    expect(store.items()).toHaveLength(1);
    expect(stored()).toEqual([item]);
  });

  it('calcula el total por línea y el total general', () => {
    const store = TestBed.inject(CartStore);
    const a = store.add();
    const b = store.add();
    store.update(a.id, { quantity: 2, price: 1990 });
    store.update(b.id, { quantity: 1.5, price: 999, inCart: true });
    expect(store.total()).toBe(2 * 1990 + Math.round(1.5 * 999));
    expect(store.inCartTotal()).toBe(Math.round(1.5 * 999));
    expect(stored()[0]).toMatchObject({ quantity: 2, price: 1990 });
  });

  it('elimina, restaura en su posición y vacía, actualizando localStorage', () => {
    const store = TestBed.inject(CartStore);
    const [a, b, c] = [store.add(), store.add(), store.add()];
    const removed = store.remove(b.id)!;
    expect(stored().map((i: { id: string }) => i.id)).toEqual([a.id, c.id]);

    store.restore(removed);
    expect(stored().map((i: { id: string }) => i.id)).toEqual([a.id, b.id, c.id]);

    store.clear();
    expect(stored()).toEqual([]);
  });

  it('carga la lista guardada al iniciar y descarta datos inválidos', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'x', name: 'Pan', quantity: '2', price: -5 }, null, 'basura']),
    );
    const store = TestBed.inject(CartStore);
    expect(store.items()).toEqual([{ id: 'x', name: 'Pan', quantity: 2, price: 0, inCart: false }]);
  });

  it('tolera JSON corrupto en localStorage', () => {
    localStorage.setItem(STORAGE_KEY, '{oops');
    expect(TestBed.inject(CartStore).items()).toEqual([]);
  });
});
