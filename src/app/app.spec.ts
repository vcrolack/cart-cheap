import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { STORAGE_KEY } from './cart/cart-store';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('muestra el estado vacío y total $0', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.empty')).toBeTruthy();
    expect(el.querySelector('.amount')?.textContent).toContain('$0');
  });

  it('agrega un item al tocar Agregar y lo guarda', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.add-btn')!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('app-cart-item-row')).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toHaveLength(1);
  });

  it('actualiza el total al editar cantidad y precio', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'a', name: 'Leche', quantity: 3, price: 1290, inCart: false }]),
    );
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.line-total')?.textContent).toContain('$3.870');
    expect(el.querySelector('.amount')?.textContent).toContain('$3.870');

    const price = el.querySelector<HTMLInputElement>('.price input')!;
    price.dispatchEvent(new Event('focus'));
    price.value = '1500';
    price.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelector('.amount')?.textContent).toContain('$4.500');
  });
});
