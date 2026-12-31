import { describe, expect, test } from 'vitest';
import { buildCatalogue } from '../src/data/catalogue.js';
import { findProducts, normalise, parseCommand } from '../src/voice/parser.js';

const products = buildCatalogue();
const context = { products, visible: products.slice(0, 5), current: null };
const parse = (text, extra) => parseCommand(text, { ...context, ...extra });

describe('searching', () => {
  test.each([
    ['Show me green sofas under £900', { type: ['Sofa'], colour: ['green'], max: 900 }],
    ['velvet armchairs between two hundred and five hundred pounds', { type: ['Armchair'], material: ['velvet'], min: 200, max: 500 }],
    ['a desk for my home office', { type: ['Desk'], room: ['Home office'] }],
    ['office chair', { type: ['Office Chair'] }],
    ['only the oak ones', { material: ['oak'] }],
    ['sofas under £1,200', { type: ['Sofa'], max: 1200 }],
    ['cheap rugs in stock', { type: ['Rug'], sort: 'price-asc', inStock: true }],
    ['willow sofas under 2000', { type: ['Sofa'], q: 'Willow', max: 2000 }],
  ])('%s', (text, filters) => expect(parse(text)).toMatchObject({ intent: 'search', filters }));

  test('words it does not know are left for the AI', () => {
    expect(parse('green sofa my toddler cannot ruin').rest).toContain('toddler');
    expect(parse('somewhere to put my clothes')).toBeNull();
  });
});

describe('commands', () => {
  test.each([
    ['Open the second one', { intent: 'open', target: 'second' }],
    ['show me the willow sofa', { intent: 'open', target: 'willow sofa' }],
    ['Add two Harbour Dining Chairs to my basket', { intent: 'add', amount: 2, target: 'harbour dining chairs' }],
    ['add it to my cart', { intent: 'add', amount: 1, target: 'this' }],
    ['add to cart', { intent: 'add', target: 'this' }],
    ['Remove the Willow Sofa from my cart', { intent: 'removeFromCart', target: 'the willow sofa' }],
    ['remove the oak filter', { intent: 'removeFilter', target: 'oak' }],
    ['change quantity of willow sofa to 3', { intent: 'quantity', target: 'willow sofa', amount: 3 }],
    ['set quantity to four', { intent: 'quantity', target: 'this', amount: 4 }],
    ['Take me to my basket', { intent: 'go', path: '/cart' }],
    ['take me to the checkout', { intent: 'checkout' }],
    ['go to my orders', { intent: 'go', path: '/account' }],
    ['place my order', { intent: 'placeOrder' }],
    ['download my receipt', { intent: 'receipt' }],
    ['cheapest first', { intent: 'sort', sort: 'price-asc' }],
    ['next page', { intent: 'page', step: 1 }],
    ['clear filters', { intent: 'clearFilters' }],
    ['sign in as demo customer', { intent: 'demoSignIn', account: 'customer' }],
    ['sign in as admin', { intent: 'demoSignIn', account: 'admin' }],
    ['Change the price of Willow Sofa to £799.50', { intent: 'price', target: 'willow sofa', amount: 799.5 }],
    ['reduce the price of aspen desk by ten percent', { intent: 'price', target: 'aspen desk', change: -10, percent: true }],
    ['set stock of poppy rug to 12', { intent: 'stock', target: 'poppy rug', amount: 12 }],
    ['delete robin mirror', { intent: 'delete', target: 'robin mirror' }],
    ['add a new product', { intent: 'newProduct' }],
    ['stop listening', { intent: 'stop' }],
    ['click save product', { intent: 'click', label: 'save product' }],
  ])('%s', (text, command) => expect(parse(text)).toMatchObject(command));

  test('dictation keeps capitals and punctuation', () => {
    expect(parse('Set postcode to LS1 1AA')).toEqual({ intent: 'setField', label: 'postcode', value: 'LS1 1AA' });
  });

  test('"price to" means the open product, or otherwise the form box', () => {
    expect(parse('set the price to 300', { current: products[0] })).toMatchObject({ intent: 'price', target: 'this' });
    expect(parse('set price to 300')).toMatchObject({ intent: 'setField', label: 'price' });
  });
});

describe('finding products', () => {
  const names = (text) => findProducts(text, context).map((p) => p.name);
  test('forgives small mishearings and plurals', () => {
    expect(names('willows sofas')).toEqual(['Willow Sofa']);
    expect(names('junipar desk')).toEqual(['Juniper Desk']);
  });
  test('returns several when unclear, and none when unknown', () => {
    expect(names('willow').length).toBeGreaterThan(1);
    expect(names('spaceship')).toEqual([]);
  });
});

test('number words become digits', () => {
  expect(normalise('one thousand two hundred and fifty')).toBe('1250');
  expect(normalise('a hundred pounds')).toBe('100 pounds');
});
