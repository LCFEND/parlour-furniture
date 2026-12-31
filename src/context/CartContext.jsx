import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { read, write } from '../api/db.js';
import { deliveryFor } from '../utils/format.js';
import { useProducts } from './ProductsContext.jsx';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { products } = useProducts();
  const [items, setItems] = useState(() => read('cart', []));
  useEffect(() => write('cart', items), [items]);

  const value = useMemo(() => {
    const lines = items
      .map(({ id, quantity }) => ({ product: products.find((p) => p.id === id), quantity }))
      .filter((line) => line.product);
    const subtotal = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
    const delivery = deliveryFor(subtotal);
    const quantityOf = (id) => items.find((i) => i.id === id)?.quantity ?? 0;

    /** Sets a quantity, limited to the stock available. Returns the quantity actually set. */
    const setQuantity = (product, wanted) => {
      const quantity = Math.max(0, Math.min(Math.floor(wanted) || 0, product.stock));
      setItems((list) => {
        if (quantity === 0) return list.filter((i) => i.id !== product.id);
        if (!list.some((i) => i.id === product.id)) return [...list, { id: product.id, quantity }];
        return list.map((i) => (i.id === product.id ? { ...i, quantity } : i));
      });
      return quantity;
    };

    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal,
      delivery,
      total: subtotal + delivery,
      setQuantity,
      /** Returns how many were added, which may be fewer than asked for. */
      add: (product, amount = 1) =>
        setQuantity(product, quantityOf(product.id) + amount) - quantityOf(product.id),
      remove: (product) => setQuantity(product, 0),
      clear: () => setItems([]),
    };
  }, [items, products]);

  return <CartContext value={value}>{children}</CartContext>;
}
