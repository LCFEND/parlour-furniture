const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export const money = (amount) => pounds.format(amount).replace(/\.00$/, '');
export const dateText = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;
export const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export const FREE_DELIVERY_FROM = 500;
export const deliveryFor = (subtotal) => (subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : 39);
