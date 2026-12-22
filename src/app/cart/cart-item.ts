export interface CartItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  inCart: boolean;
}

/** Total de una línea: cantidad × precio, redondeado a pesos enteros. */
export function lineTotal(item: Pick<CartItem, 'quantity' | 'price'>): number {
  return Math.round(item.quantity * item.price);
}
