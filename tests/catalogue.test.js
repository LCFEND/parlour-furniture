import { expect, test } from 'vitest';
import { buildCatalogue } from '../src/data/catalogue.js';
import { validateProduct } from '../src/api/products.js';
import { applyFilters, EMPTY_FILTERS, filtersFromParams, paramsFromFilters } from '../src/utils/filters.js';

const products = buildCatalogue();

test('has at least 200 unique, complete products', () => {
  expect(products.length).toBeGreaterThanOrEqual(200);
  expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  for (const p of products) {
    expect(validateProduct(p)).toEqual({});
    expect(p.imageAlt).toMatch(/^Illustration of an? /);
  }
});

test('filters combine', () => {
  const results = applyFilters(products, { ...EMPTY_FILTERS, type: ['Sofa'], max: 1000, sort: 'price-asc' });
  expect(results.length).toBeGreaterThan(0);
  expect(results.every((p) => p.type === 'Sofa' && p.price <= 1000)).toBe(true);
  expect(results.map((p) => p.price)).toEqual(results.map((p) => p.price).toSorted((a, b) => a - b));
});

test('filters survive a trip through the URL', () => {
  const filters = { ...EMPTY_FILTERS, type: ['Coffee Table'], colour: ['red', 'blue'], max: 300, inStock: true, page: 2 };
  expect(filtersFromParams(new URLSearchParams(paramsFromFilters(filters).toString()))).toEqual(filters);
});
