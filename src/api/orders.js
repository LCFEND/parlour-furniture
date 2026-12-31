import { deliveryFor } from '../utils/format.js';
import { requireAdmin, requireUser } from './auth.js';
import { ApiError, read, respond, write } from './db.js';
import { getAllProducts } from './products.js';

export const ORDER_STATUSES = ['Received', 'Packed', 'On its way', 'Delivered'];

/** Prices and stock are always re-read here, never trusted from the page. */
export async function placeOrder({ items, address }) {
  const user = requireUser();
  if (!items.length) throw new ApiError('Your cart is empty.');
  const products = getAllProducts();

  const lines = items.map(({ id, quantity }) => {
    const product = products.find((p) => p.id === id);
    if (!product) throw new ApiError('An item in your cart is no longer sold. Remove it to continue.');
    if (product.stock < quantity) throw new ApiError(`Only ${product.stock} of the ${product.name} left in stock.`);
    return { id, name: product.name, price: product.price, quantity };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const delivery = deliveryFor(subtotal);
  const orders = read('orders', []);
  const order = {
    id: `PAR-${1001 + orders.length}`,
    userId: user.id,
    email: user.email,
    placedAt: new Date().toISOString(),
    status: ORDER_STATUSES[0],
    address,
    lines,
    subtotal,
    delivery,
    total: subtotal + delivery,
  };

  write('products', products.map((p) => {
    const line = lines.find((l) => l.id === p.id);
    return line ? { ...p, stock: p.stock - line.quantity } : p;
  }));
  write('orders', [order, ...orders]);
  return respond(order);
}

export async function listMyOrders() {
  const user = requireUser();
  return respond(read('orders', []).filter((o) => o.userId === user.id));
}

export async function listAllOrders() {
  requireAdmin();
  return respond(read('orders', []));
}

export async function setOrderStatus(id, status) {
  requireAdmin();
  if (!ORDER_STATUSES.includes(status)) throw new ApiError('Unknown order status.');
  const orders = read('orders', []).map((o) => (o.id === id ? { ...o, status } : o));
  write('orders', orders);
  return respond(orders);
}
