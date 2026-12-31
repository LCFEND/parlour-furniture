import { beforeEach, expect, test } from 'vitest';
import { DEMO_ACCOUNTS, register, signIn, signOut } from '../src/api/auth.js';
import { listAllOrders, listMyOrders, placeOrder } from '../src/api/orders.js';
import { getAllProducts, updateProduct } from '../src/api/products.js';

beforeEach(() => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
});

const address = { name: 'A Tester', line1: '1 Sample Street', city: 'Leeds', postcode: 'LS1 1AA' };
const inStock = () => getAllProducts().find((p) => p.stock > 2);

test('an order charges current prices and lowers the stock', async () => {
  await signIn(DEMO_ACCOUNTS.customer);
  const product = inStock();
  const order = await placeOrder({ items: [{ id: product.id, quantity: 2, price: 1 }], address });
  expect(order.subtotal).toBe(product.price * 2);
  expect(getAllProducts().find((p) => p.id === product.id).stock).toBe(product.stock - 2);
  expect(await listMyOrders()).toHaveLength(1);
});

test('refuses to sell more than there is, or to people who are not signed in', async () => {
  const product = inStock();
  await expect(placeOrder({ items: [{ id: product.id, quantity: 1 }], address })).rejects.toThrow('sign in');
  await signIn(DEMO_ACCOUNTS.customer);
  await expect(placeOrder({ items: [{ id: product.id, quantity: 999 }], address })).rejects.toThrow('left in stock');
});

test('only admins can change products or see every order', async () => {
  await register({ name: 'Sam', email: 'sam@example.com', password: 'long-enough' });
  await expect(updateProduct(inStock().id, { price: 1 })).rejects.toThrow('Only an admin');
  await expect(listAllOrders()).rejects.toThrow('Only an admin');
  signOut();
  await signIn(DEMO_ACCOUNTS.admin);
  expect((await updateProduct(inStock().id, { price: 123 })).price).toBe(123);
});

test('passwords are checked and never stored as plain text', async () => {
  await register({ name: 'Sam', email: 'Sam@Example.com', password: 'long-enough' });
  expect(localStorage.getItem('parlour.v1.users')).not.toContain('long-enough');
  await expect(signIn({ email: 'sam@example.com', password: 'wrong' })).rejects.toThrow('do not match');
});
