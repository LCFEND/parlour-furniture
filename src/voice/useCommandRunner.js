import { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DEMO_ACCOUNTS } from '../api/auth.js';
import { listMyOrders } from '../api/orders.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductsContext.jsx';
import { applyFilters, EMPTY_FILTERS, filtersFromParams, LIST_KEYS, paramsFromFilters } from '../utils/filters.js';
import { money, plural } from '../utils/format.js';
import { downloadReceipt } from '../utils/receipt.js';
import { askAi, getAiStatus } from './ai.js';
import { clickByLabel, setFieldByLabel } from './page.js';
import { extractFilters, findProducts, normalise, parseCommand } from './parser.js';

const ADMIN_ONLY = 'That needs an admin account. Say "sign in as admin" to use the demo one.';

/** Carries out spoken or typed commands. `screen` describes what is currently on the page. */
export function useCommandRunner(screen, onVoiceFilters) {
  const navigate = useNavigate();
  const location = useLocation();
  const { products, updateProduct, deleteProduct } = useProducts();
  const cart = useCart();
  const auth = useAuth();
  const pending = useRef(null);
  const usedAi = useRef(false);

  const onShop = location.pathname === '/shop';
  const activeFilters = () =>
    (onShop ? filtersFromParams(new URLSearchParams(location.search)) : EMPTY_FILTERS);
  const goShop = (filters) => navigate(`/shop?${paramsFromFilters(filters)}`);

  const ask = (question, action) => {
    pending.current = action;
    return `${question} Say yes or no.`;
  };

  /** Runs `action` only when exactly one product fits, otherwise asks. */
  const withProduct = (target, action, list = products) => {
    const { visible, current } = screen.current;
    const found = findProducts(target, { products: list, visible, current });
    if (found.length === 1) return action(products.find((p) => p.id === found[0].id) ?? found[0]);
    if (!found.length) return `I couldn't find "${target}". Try its full name, such as "Willow Sofa".`;
    const names = found.slice(0, 3).map((p) => p.name).join(', ');
    return `${plural(found.length, 'product')} match, including ${names}. Which one do you mean?`;
  };

  const search = async ({ filters = {}, rest = '' }, known) => {
    const concepts = known ?? (rest ? (await askAi(rest))?.concepts : null) ?? [];
    const type = !filters.type && concepts.find((c) => c.key === 'type');
    const feature = !filters.feature && concepts.find((c) => c.key === 'feature');
    const wanted = { ...filters, ...(type && { type: [type.value] }) };

    // Naming a type, room or range starts again. Anything else narrows the current results.
    const current = activeFilters();
    const fresh = wanted.type || wanted.room || wanted.q;
    let next = { ...(fresh ? { ...EMPTY_FILTERS, sort: current.sort } : current), ...wanted, page: 1 };
    usedAi.current = Boolean(type);
    if (feature) {
      const narrowed = { ...next, feature: [...next.feature, feature.value] };
      if (applyFilters(products, narrowed).length) {
        next = narrowed;
        wanted.feature = [feature.value];
        usedAi.current = true;
      }
    }

    onVoiceFilters(Object.entries(wanted).flatMap(([key, value]) =>
      (Array.isArray(value) ? value.map((v) => `${key}:${v}`) : [`${key}:${value}`])));
    goShop(next);
    const count = applyFilters(products, next).length;
    return count
      ? `${plural(count, 'match').replace('matchs', 'matches')}.`
      : 'Nothing fits all of that. Say "clear filters", or remove one of them.';
  };

  const removeFilter = (target) => {
    const { filters: named } = extractFilters(normalise(target));
    const current = activeFilters();
    const next = { ...current, page: 1 };
    let changed = false;
    for (const key of LIST_KEYS) {
      next[key] = current[key].filter((v) => !named[key]?.includes(v));
      changed ||= next[key].length !== current[key].length;
    }
    if (/price|budget/.test(target) && (current.min != null || current.max != null)) {
      Object.assign(next, { min: null, max: null });
      changed = true;
    }
    if (changed) goShop(next);
    return changed;
  };

  const handlers = {
    help: () => {
      navigate('/voice');
      return 'Here is everything you can say.';
    },
    back: () => {
      navigate(-1);
      return 'Going back.';
    },
    scroll: ({ direction }) => {
      window.scrollBy({ top: window.innerHeight * (direction === 'down' ? 0.8 : -0.8), behavior: 'smooth' });
      return `Scrolling ${direction}.`;
    },
    page: ({ step }) => {
      const label = step > 0 ? 'Next page' : 'Previous page';
      return clickByLabel(label) ? `${label}.` : 'There are no more pages that way.';
    },
    go: ({ path, label }) => {
      if (path.startsWith('/admin') && !auth.isAdmin) return ADMIN_ONLY;
      navigate(path);
      return `${label}.`;
    },
    open: ({ target }) => withProduct(target, (p) => {
      navigate(`/product/${p.id}`);
      return `${p.name}, ${money(p.price)}.`;
    }),
    describe: ({ target }) => withProduct(target, (p) =>
      `${p.name}, ${money(p.price)}. ${p.description} ${p.stock ? `${p.stock} in stock.` : 'Out of stock.'}`),

    clearFilters: () => {
      onVoiceFilters([]);
      navigate('/shop');
      return `Showing all ${products.length} products.`;
    },
    sort: ({ sort }) => {
      goShop({ ...activeFilters(), sort, page: 1 });
      return { 'price-asc': 'Cheapest first.', 'price-desc': 'Most expensive first.', name: 'Sorted by name.', featured: 'Featured order.' }[sort];
    },
    removeFilter: ({ target }) => (removeFilter(target) ? `Removed ${target}.` : `There is no "${target}" filter on.`),

    add: async ({ target, amount }) => {
      const { visible, current } = screen.current;
      if (!findProducts(target, { products, visible, current }).length) {
        const wanted = extractFilters(target);
        if (Object.keys(wanted.filters).length) return search(wanted);
      }
      return withProduct(target, (p) => {
        const added = cart.add(p, amount);
        if (!added) return p.stock ? `You already have all ${p.stock} in your cart.` : `The ${p.name} is out of stock.`;
        return `Added ${plural(added, p.name)} to your cart${added < amount ? ', which is all we have left' : ''}.`;
      });
    },
    removeFromCart: ({ target }) => {
      if (onShop && removeFilter(target)) return `Removed ${target}.`;
      return withProduct(target, (p) => {
        cart.remove(p);
        return `Removed the ${p.name}.`;
      }, cart.lines.map((l) => l.product));
    },
    quantity: ({ target, amount }) => {
      const inCart = cart.lines.map((l) => l.product);
      const set = (p) => `${p.name}: ${cart.setQuantity(p, amount)} in your cart.`;
      if (target === 'this' && inCart.length === 1) return set(inCart[0]);
      return withProduct(target, set, inCart);
    },
    emptyCart: () => (cart.count
      ? ask(`Remove ${plural(cart.count, 'item')} from your cart?`, () => {
        cart.clear();
        return 'Your cart is empty.';
      })
      : 'Your cart is already empty.'),
    readCart: () => (cart.count
      ? `${cart.lines.map((l) => plural(l.quantity, l.product.name)).join(', ')}. The total is ${money(cart.total)}${cart.delivery ? ' including delivery' : ' with free delivery'}.`
      : 'Your cart is empty.'),

    checkout: () => {
      if (!cart.count) return 'Your cart is empty, so there is nothing to check out yet.';
      navigate('/checkout');
      return auth.user ? 'Check your details, then say "place order".' : 'Please sign in first. You can say "sign in as demo customer".';
    },
    placeOrder: () => {
      const form = document.querySelector('[data-checkout-form]');
      if (!form) return handlers.checkout();
      const missing = [...form.querySelectorAll(':invalid')].map((el) => el.labels?.[0]?.querySelector('[data-label]')?.textContent).filter(Boolean);
      if (missing.length) {
        form.requestSubmit();
        return `Still needed: ${missing.join(', ')}. Say, for example, "set ${missing[0].toLowerCase()} to", then the answer.`;
      }
      return ask(`Place this order for ${money(cart.total)}?`, () => {
        form.requestSubmit();
        return 'Placing your order.';
      });
    },
    receipt: async () => {
      if (!auth.user) return 'Sign in to download a receipt.';
      const order = screen.current.order ?? (await listMyOrders())[0];
      if (!order) return "You haven't placed an order yet.";
      await downloadReceipt(order);
      return `Downloading the receipt for order ${order.id}.`;
    },

    demoSignIn: async ({ account }) => {
      await auth.signIn(DEMO_ACCOUNTS[account]);
      if (account === 'admin') navigate('/admin');
      return `Signed in as ${DEMO_ACCOUNTS[account].name}.`;
    },
    signOut: () => {
      auth.signOut();
      navigate('/');
      return 'Signed out.';
    },

    price: ({ target, amount, change, percent }) => (!auth.isAdmin ? ADMIN_ONLY : withProduct(target, (p) => {
      const raw = amount ?? (percent ? p.price * (1 + change / 100) : p.price + change);
      const price = Math.round(raw * 100) / 100;
      if (!(price > 0)) return 'The price has to be above £0.';
      return ask(`Change the ${p.name} from ${money(p.price)} to ${money(price)}?`, async () => {
        await updateProduct(p.id, { price });
        return `The ${p.name} is now ${money(price)}.`;
      });
    })),
    stock: ({ target, amount }) => (!auth.isAdmin ? ADMIN_ONLY : withProduct(target, async (p) => {
      await updateProduct(p.id, { stock: amount });
      return `The ${p.name} now has ${amount} in stock.`;
    })),
    edit: ({ target }) => (!auth.isAdmin ? ADMIN_ONLY : withProduct(target, (p) => {
      navigate(`/admin/products/${p.id}`);
      return `Editing the ${p.name}. Say "set price to 300", then "save product".`;
    })),
    delete: ({ target }) => (!auth.isAdmin ? ADMIN_ONLY : withProduct(target, (p) =>
      ask(`Delete the ${p.name} for good?`, async () => {
        await deleteProduct(p.id);
        return `Deleted the ${p.name}.`;
      }))),
    newProduct: () => {
      if (!auth.isAdmin) return ADMIN_ONLY;
      navigate('/admin/products/new');
      return 'New product. Start with "set product name to", then the name.';
    },

    click: ({ label }) => (clickByLabel(label) ? `${label}.` : `I can't see "${label}" on this page.`),
    setField: ({ label, value }) => ({
      done: `${label} set.`,
      missing: `I can't see a "${label}" box on this page.`,
      password: 'Please type passwords, so nobody overhears them.',
      option: `"${value}" isn't one of the choices for ${label}.`,
    }[setFieldByLabel(label, value)]),
  };

  const answer = (isYes) => {
    const action = pending.current;
    pending.current = null;
    if (action) return isYes ? action() : 'OK, nothing changed.';
    const button = document.querySelector(`dialog[open] [data-${isYes ? 'confirm' : 'cancel'}]`);
    button?.click();
    return button ? 'OK.' : 'There is nothing to confirm right now.';
  };

  return async function run(raw) {
    try {
      const command = parseCommand(raw, { products, ...screen.current });
      if (command?.intent === 'yes' || command?.intent === 'no') return { reply: await answer(command.intent === 'yes') };
      pending.current = null;
      if (command?.intent === 'stop') return { reply: 'Voice is off.', stop: true };
      if (command?.intent === 'search') return { reply: await search(command), ai: usedAi.current };
      if (command) return { reply: await handlers[command.intent](command) };

      const spoken = normalise(raw);
      if (clickByLabel(spoken, true) || clickByLabel(spoken.replace(/^(?:open|show|close) (?:the |my )?/, ''), true)) {
        return { reply: 'Done.' };
      }

      const meaning = await askAi(raw);
      if (meaning?.command) return { reply: await handlers[meaning.command.intent](meaning.command), ai: true };
      if (meaning?.concepts.length) return { reply: await search({}, meaning.concepts), ai: true };
      return {
        reply: getAiStatus() === 'loading'
          ? 'The AI model is still loading. For now, try something exact, such as "green sofas under £900".'
          : 'I didn\'t understand that. Try "green sofas under £900", or say "help".',
      };
    } catch (error) {
      return { reply: error.message || 'Something went wrong. Please try again.' };
    }
  };
}
