import { RANGE_NAMES } from '../data/catalogue.js';
import { FILLER, VOCABULARY } from './vocabulary.js';

/**
 * Exact command parsing. Prices, quantities and product names must never be guessed,
 * so they are read by rules. Vaguer requests are passed on to the AI model (see ai.js).
 */
const SMALL = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const ORDINALS = 'first second third fourth fifth sixth seventh eighth ninth tenth'.split(' ');
const ORDINAL = `${ORDINALS.join('|')}|last|\\d+(?:st|nd|rd|th)`;

function wordsToNumbers(text) {
  const words = text.split(' ');
  const isUnit = (word) => word === 'hundred' || word === 'thousand';
  const isNumber = (word) => SMALL.includes(word) || TENS.indexOf(word) >= 2;
  const out = [];
  let thousands = 0;
  let part = null; // The amount being built, below one thousand.
  let previous = '';
  const flush = () => {
    if (part !== null) out.push(String(thousands + part));
    thousands = 0;
    part = null;
  };

  words.forEach((word, i) => {
    if (isNumber(word)) {
      if (SMALL.includes(previous)) flush(); // "one two" is two separate numbers.
      part = (part ?? 0) + (SMALL.includes(word) ? SMALL.indexOf(word) : TENS.indexOf(word) * 10);
    } else if (isUnit(word)) {
      if (part === null && /^\d+$/.test(out.at(-1) ?? '')) part = Number(out.pop());
      if (part === null && out.at(-1) === 'a') out.pop();
      if (word === 'hundred') part = (part || 1) * 100;
      else {
        thousands = (part || 1) * 1000;
        part = 0;
      }
    } else if (word === 'and' && isUnit(previous) && isNumber(words[i + 1] ?? '') && !isUnit(words[i + 2])) {
      // "two hundred and fifty" is one number, but "two hundred and five hundred" is two.
    } else {
      flush();
      out.push(word);
    }
    previous = word;
  });
  flush();
  return out.join(' ');
}

export function normalise(raw) {
  const text = raw
    .toLowerCase()
    .replace(/(\d),(?=\d{3})/g, '$1')
    .replace(/[?!,;:"“”]|\.(?!\d)/g, ' ')
    .replace(/[-–]/g, ' ')
    .replace(/£\s*/g, '')
    .replace(new RegExp(`\\b(this|that|${ORDINAL}) one\\b`, 'g'), '$1')
    .replace(/^\s*(?:(?:hey|ok|okay|hi) )?(?:parlour|parlor)\b/, '')
    .replace(/\b(?:please|thanks|thank you|can you|could you|would you)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return wordsToNumbers(text);
}

function editDistance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const sameWord = (a, b) =>
  a === b || a === `${b}s` || b === `${a}s` || (a.length > 4 && b.length > 4 && editDistance(a, b) <= 1);

/** Finds the product somebody means. Returns several candidates when it is unclear. */
export function findProducts(phrase, { products, visible = [], current = null }) {
  const text = phrase.replace(/^(?:the|a|an|my) /, '').trim();
  if (/^(?:it|this|that|this product|this item)$/.test(text)) return current ? [current] : [];

  const ordinal = text.match(new RegExp(`^(${ORDINAL})(?: (?:item|product|result))?$`));
  const numbered = text.match(/^(?:number|item|product) (\d+)$/);
  if (ordinal || numbered) {
    const word = ordinal?.[1];
    let index = numbered ? Number(numbered[1]) - 1 : ORDINALS.indexOf(word);
    if (word === 'last') index = visible.length - 1;
    else if (index < 0) index = parseInt(word, 10) - 1;
    return visible[index] ? [visible[index]] : [];
  }

  const said = text.split(' ').filter((w) => w && !['the', 'a', 'an'].includes(w));
  if (!said.length) return [];
  const nameWords = (p) => normalise(p.name).split(' ');
  const heard = said.join('');
  const exact = products.filter((p) => nameWords(p).join('') === heard);
  if (exact.length) return exact;
  const full = products.filter((p) => {
    const words = nameWords(p);
    return words.length === said.length && words.every((w, i) => sameWord(w, said[i]));
  });
  if (full.length) return full;
  const partial = (list) => list.filter((p) => said.every((w) => nameWords(p).some((n) => sameWord(n, w))));
  const onScreen = partial(visible);
  return onScreen.length ? onScreen : partial(products);
}

/** Pulls filters out of a sentence. `rest` holds words the rules did not understand. */
export function extractFilters(input) {
  let text = ` ${input} `;
  const filters = {};
  const take = (pattern, handler) => {
    text = text.replace(pattern, (...args) => {
      handler(...args);
      return ' ';
    });
  };

  const amount = '(\\d+(?:\\.\\d+)?)(?: (?:pounds?|quid))?';
  take(new RegExp(`\\bbetween ${amount} (?:and|to) ${amount}\\b`), (_, a, b) => {
    filters.min = Math.min(a, b);
    filters.max = Math.max(a, b);
  });
  take(new RegExp(`\\b(?:under|below|less than|up to|max(?:imum)?(?: of)?|cheaper than|no more than|within) ${amount}\\b`), (_, n) => { filters.max = Number(n); });
  take(new RegExp(`\\b(?:over|above|more than|at least|min(?:imum)?(?: of)?|from) ${amount}\\b`), (_, n) => { filters.min = Number(n); });
  take(new RegExp(`\\b(?:around|about|roughly) ${amount}\\b`), (_, n) => {
    filters.min = Math.round(n * 0.8);
    filters.max = Math.round(n * 1.2);
  });
  take(/\b(?:in stock|available(?: now)?)\b/, () => { filters.inStock = true; });
  take(/\b(?:cheap(?:est)?|affordable|budget|inexpensive|lowest price)\b/, () => { filters.sort = 'price-asc'; });
  take(/\b(?:expensive|luxury|premium|highest price)\b/, () => { filters.sort = 'price-desc'; });

  for (const { key, values, pattern } of VOCABULARY) {
    take(pattern, () => {
      filters[key] = [...new Set([...(filters[key] ?? []), ...values])];
    });
  }
  for (const range of RANGE_NAMES) {
    take(new RegExp(`\\b${range.toLowerCase()}\\b`), () => { filters.q = range; });
  }

  const rest = text.split(/\s+/).filter((word) => word && !FILLER.has(word)).join(' ');
  return { filters, rest };
}

const PAGES = [
  [/^(?:home|home ?page|start|front page)$/, '/', 'Home'],
  [/^(?:shop|store|catalogue|products|all products|everything|all furniture)$/, '/shop', 'All furniture'],
  [/^(?:cart|basket|bag|shopping (?:cart|basket|bag))$/, '/cart', 'Your cart'],
  [/^(?:account|profile)$/, '/account', 'Your account'],
  [/^(?:orders?|order history|past orders|receipts?)$/, '/account', 'Your orders'],
  [/^(?:sign in|log ?in|sign in page)$/, '/sign-in', 'Sign in'],
  [/^(?:sign up|register|registration|create (?:an )?account)$/, '/register', 'Create an account'],
  [/^(?:admin(?: section| area| page)?|manage products)$/, '/admin', 'Admin products'],
  [/^(?:admin orders|customer orders|manage orders)$/, '/admin/orders', 'Customer orders'],
  [/^(?:voice (?:help|guide|commands)|commands)$/, '/voice', 'Voice guide'],
];

const RULES = [
  [/^(?:yes|yeah|yep|confirm|do it|go ahead|correct|sure)$/, () => ({ intent: 'yes' })],
  [/^(?:no|nope|cancel|never mind|do not|don't)$/, () => ({ intent: 'no' })],
  [/^(?:stop listening|stop|turn off(?: voice)?|goodbye|bye)$/, () => ({ intent: 'stop' })],
  [/^(?:help|what can (?:i|you) (?:say|do)|voice (?:help|guide|commands))$/, () => ({ intent: 'help' })],
  [/^(?:go )?back$/, () => ({ intent: 'back' })],
  [/^(?:scroll |page )(down|up)$/, (m) => ({ intent: 'scroll', direction: m[1] })],
  [/^(?:go to )?(?:the )?(next|previous) page$/, (m) => ({ intent: 'page', step: m[1] === 'next' ? 1 : -1 })],
  [/^(?:sign|log) ?out$/, () => ({ intent: 'signOut' })],
  [/^(?:sign|log) ?in as (?:the |a |an )?(?:demo )?(admin|customer|user|demo)(?: user| customer)?$/, (m) => ({ intent: 'demoSignIn', account: m[1] === 'admin' ? 'admin' : 'customer' })],

  [/^(?:change|set|update|make) (?:the )?price (?:of|for|on) (.+?) (?:to|at) (\d+(?:\.\d+)?)(?: pounds?)?$/, (m) => ({ intent: 'price', target: m[1], amount: Number(m[2]) })],
  [/^(reduce|lower|drop|cut|increase|raise) (?:the )?price (?:of|for|on) (.+?) by (\d+(?:\.\d+)?) ?(%|percent|pounds?)?$/, (m) => ({ intent: 'price', target: m[2], change: Number(m[3]) * (/increase|raise/.test(m[1]) ? 1 : -1), percent: /%|percent/.test(m[4] ?? '') })],
  [/^(?:change|set|update) (?:the )?stock (?:of|for|on) (.+?) to (\d+)$/, (m) => ({ intent: 'stock', target: m[1], amount: Number(m[2]) })],
  [/^edit (?!profile|account)(.+)$/, (m) => ({ intent: 'edit', target: m[1] })],
  [/^delete (.+)$/, (m) => ({ intent: 'delete', target: m[1] })],
  [/^(?:add|create|make) (?:a )?new product$|^new product$/, () => ({ intent: 'newProduct' })],

  [/^(?:empty|clear) (?:the |my )?(?:cart|basket|bag)$/, () => ({ intent: 'emptyCart' })],
  [/^(?:change|set|update|make) (?:the )?quantity(?: (?:of|for) (.+?))? (?:to )?(\d+)$/, (m) => ({ intent: 'quantity', target: m[1] ?? 'this', amount: Number(m[2]) })],
  [/^(?:remove|take out) (?:the )?(.+?) filters?$/, (m) => ({ intent: 'removeFilter', target: m[1] })],
  [/^(?:remove|take out) (.+?)(?: (?:from|out of) (?:the |my )?(?:cart|basket|bag))?$/, (m) => ({ intent: 'removeFromCart', target: m[1] })],
  [/^(?:add|put) (?:it |this |that )?(?:to|in) (?:the |my )?(?:cart|basket|bag)$/, () => ({ intent: 'add', amount: 1, target: 'this' })],
  [/^(?:add|put|buy) (?:(\d+|a|an) (?:of )?)?(.+?)(?: (?:to|in|into) (?:the |my )?(?:cart|basket|bag))?$/, (m) => ({ intent: 'add', amount: Number(m[1]) || 1, target: m[2] })],
  [/^(?:what is|what's|whats|read) (?:in )?(?:the |my )?(?:cart|basket|bag|total)$|^how much is (?:my|the) (?:total|cart|basket)$/, () => ({ intent: 'readCart' })],
  [/^(?:place|submit|confirm|complete)(?: the| my)? order$/, () => ({ intent: 'placeOrder' })],
  [/^(?:go to |proceed to |take me to |open )?(?:the |my )?check ?out$/, () => ({ intent: 'checkout' })],
  [/^(?:download|get|save|print)(?: the| my)?(?: latest| last)? receipt$/, () => ({ intent: 'receipt' })],
  [/^(?:describe|read|tell me about) (.+)$/, (m) => ({ intent: 'describe', target: m[1] })],

  [/^(?:clear|reset|remove)(?: all)?(?: the| my)? (?:filters?|search|everything)$|^start (?:again|over)$/, () => ({ intent: 'clearFilters' })],
  [/^(?:sort (?:by )?|show )?(?:the )?(?:price )?(?:cheapest|lowest|low to high)(?: price)?(?: first)?$/, () => ({ intent: 'sort', sort: 'price-asc' })],
  [/^(?:sort (?:by )?|show )?(?:the )?(?:price )?(?:most expensive|highest|high to low)(?: price)?(?: first)?$/, () => ({ intent: 'sort', sort: 'price-desc' })],
  [/^sort (?:by )?(?:name|alphabetically|a to z)$/, () => ({ intent: 'sort', sort: 'name' })],
  [/^sort (?:by )?featured$/, () => ({ intent: 'sort', sort: 'featured' })],
  [/^(?:click|press|tap|tick|untick|select|choose) (?:on )?(?:the )?(.+?)(?: button| link)?$/, (m) => ({ intent: 'click', label: m[1] })],
];

export function parseCommand(raw, context) {
  const text = normalise(raw);
  if (!text) return null;

  const thisPrice = text.match(/^(?:change|set|update|make) (?:the )?price (?:to )?(\d+(?:\.\d+)?)(?: pounds?)?$/);
  if (thisPrice && context.current) return { intent: 'price', target: 'this', amount: Number(thisPrice[1]) };

  for (const [pattern, build] of RULES) {
    const match = text.match(pattern);
    if (match) return build(match);
  }

  // Dictation keeps the original wording so names and postcodes are not altered.
  const dictation = raw.trim().match(/^(?:please )?(?:set|change|enter|type|fill in|fill|put)\s+(?:the |my )?(.+?)\s+(?:to|as|with)\s+(.+?)[.]?$/i);
  if (dictation) return { intent: 'setField', label: dictation[1].toLowerCase(), value: dictation[2] };

  const destination = text
    .replace(/^(?:go to|take me to|open|show(?: me)?|visit|view|see)\s+/, '')
    .replace(/^(?:the|my|your)\s+/, '');
  const page = PAGES.find(([pattern]) => pattern.test(destination));
  if (page) return { intent: 'go', path: page[1], label: page[2] };

  if (destination !== text) {
    const matches = findProducts(destination, context);
    const isOrdinal = new RegExp(`^(?:${ORDINAL}|(?:number|item|product) \\d+|this|it)\\b`).test(destination);
    if (isOrdinal || (matches.length === 1 && destination.includes(' '))) return { intent: 'open', target: destination };
  }

  const { filters, rest } = extractFilters(text);
  if (Object.keys(filters).length) return { intent: 'search', filters, rest };
  return null;
}
