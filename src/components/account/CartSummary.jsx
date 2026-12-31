import { useCart } from '../../context/CartContext.jsx';
import { FREE_DELIVERY_FROM, money } from '../../utils/format.js';

export default function CartSummary({ children }) {
  const { subtotal, delivery, total } = useCart();
  return (
    <aside className="summary" aria-label="Order summary">
      <h2>Summary</h2>
      <dl>
        <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>{delivery ? money(delivery) : 'Free'}</dd></div>
        <div className="summary__total"><dt>Total</dt><dd>{money(total)}</dd></div>
      </dl>
      {delivery > 0 && <p className="muted">Spend {money(FREE_DELIVERY_FROM - subtotal)} more for free delivery.</p>}
      {children}
    </aside>
  );
}
