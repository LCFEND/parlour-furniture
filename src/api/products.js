import { buildCatalogue, describePicture, slugify } from '../data/catalogue.js';
import { requireAdmin } from './auth.js';
import { ApiError, read, remove, respond, write } from './db.js';

export const getAllProducts = () => read('products', null) ?? buildCatalogue();

export const listProducts = () => respond(getAllProducts());

export function validateProduct(product) {
  const errors = {};
  if (!product.name?.trim()) errors.name = 'Enter a product name.';
  if (!product.description?.trim()) errors.description = 'Enter a description.';
  if (!(Number(product.price) > 0)) errors.price = 'Enter a price above £0.';
  if (!Number.isInteger(Number(product.stock)) || Number(product.stock) < 0 || product.stock === '') {
    errors.stock = 'Enter a whole number, 0 or more.';
  }
  for (const side of ['width', 'depth', 'height']) {
    if (!(Number(product[side]) > 0)) errors[side] = 'Enter a size in cm.';
  }
  return errors;
}

function normalise(product) {
  const [firstError] = Object.values(validateProduct(product));
  if (firstError) throw new ApiError(firstError);
  const clean = { ...product, name: product.name.trim(), description: product.description.trim() };
  for (const key of ['price', 'stock', 'width', 'depth', 'height']) clean[key] = Number(product[key]);
  clean.price = Math.round(clean.price * 100) / 100;
  clean.imageAlt = product.imageAlt?.trim() || describePicture(clean);
  return clean;
}

export async function createProduct(product) {
  requireAdmin();
  const products = getAllProducts();
  const clean = normalise(product);
  const base = slugify(clean.name) || 'product';
  let id = base;
  for (let n = 2; products.some((p) => p.id === id); n += 1) id = `${base}-${n}`;
  const created = { ...clean, id };
  write('products', [created, ...products]);
  return respond(created);
}

export async function updateProduct(id, changes) {
  requireAdmin();
  const products = getAllProducts();
  const existing = products.find((p) => p.id === id);
  if (!existing) throw new ApiError('That product no longer exists.');
  const updated = normalise({ ...existing, ...changes, id });
  write('products', products.map((p) => (p.id === id ? updated : p)));
  return respond(updated);
}

export async function deleteProduct(id) {
  requireAdmin();
  write('products', getAllProducts().filter((p) => p.id !== id));
  return respond(id);
}

export async function resetProducts() {
  requireAdmin();
  remove('products');
  return listProducts();
}
