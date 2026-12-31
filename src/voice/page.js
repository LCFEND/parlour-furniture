/**
 * Lets voice use any visible control by its label, which is how forms and
 * less common buttons are covered without a special command for each one.
 */
const simplify = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const isVisible = (el) => el.getClientRects().length > 0 && !el.disabled && !el.closest('[data-voice-ignore]');
const scope = () => document.querySelector('dialog[open]') ?? document;

const nameOf = (el) =>
  simplify(el.getAttribute('aria-label') || el.labels?.[0]?.querySelector('[data-label]')?.textContent || el.labels?.[0]?.textContent || el.textContent || '');

function bestMatch(elements, wanted) {
  const target = simplify(wanted);
  if (!target) return null;
  const named = elements.filter(isVisible).map((el) => ({ el, name: nameOf(el) }));
  return (
    named.find(({ name }) => name === target) ??
    named.find(({ name }) => name.startsWith(target)) ??
    named.find(({ name }) => name.includes(target))
  )?.el ?? null;
}

export function clickByLabel(label, exact = false) {
  const controls = [...scope().querySelectorAll('button, a[href], summary, input[type=checkbox], input[type=radio]')];
  const el = exact
    ? controls.filter(isVisible).find((control) => simplify(label) && nameOf(control) === simplify(label))
    : bestMatch(controls, label);
  el?.click();
  return Boolean(el);
}

const spokenEmail = (text) =>
  text.toLowerCase().replace(/\s+at\s+/g, '@').replace(/\s+dot\s+/g, '.').replace(/\s+/g, '');

/** Returns 'done', 'missing', 'password' or 'option' (no such choice in a list). */
export function setFieldByLabel(label, value) {
  const fields = [...scope().querySelectorAll('input:not([type=checkbox], [type=radio], [type=file]), select, textarea')];
  const el = bestMatch(fields, label);
  if (!el) return 'missing';
  if (el.type === 'password') return 'password';

  let next = value.trim();
  if (el.type === 'email') next = spokenEmail(next);
  if (el.type === 'number') next = next.replace(/[^\d.]/g, '');
  if (el.tagName === 'SELECT') {
    const option = [...el.options].find((o) => simplify(o.textContent) === simplify(next));
    if (!option) return 'option';
    next = option.value;
  }
  // Use the native setter so React notices the change.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, next);
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  el.focus();
  return 'done';
}
