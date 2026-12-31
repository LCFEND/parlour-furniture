import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { placeOrder } from '../api/orders.js';
import CartSummary from '../components/account/CartSummary.jsx';
import Field from '../components/ui/Field.jsx';
import Message from '../components/ui/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductsContext.jsx';

const REQUIRED = {
  name: 'Enter the name for the delivery.',
  line1: 'Enter the first line of the address.',
  city: 'Enter a town or city.',
  postcode: 'Enter a postcode.',
};

export default function Checkout() {
  const { user } = useAuth();
  const { lines, clear } = useCart();
  const { reload } = useProducts();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ name: user.name, line1: '', city: '', postcode: '' });
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  if (!lines.length && !busy) {
    return <Message title="Nothing to check out yet" action={<Link className="button" to="/shop">See all furniture</Link>} />;
  }

  const field = (key) => ({
    name: key,
    value: address[key],
    error: errors[key],
    required: true,
    onChange: (event) => setAddress((current) => ({ ...current, [key]: event.target.value })),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const found = Object.fromEntries(Object.entries(REQUIRED).filter(([key]) => !address[key].trim()));
    setErrors(found);
    setProblem('');
    const [first] = Object.keys(found);
    if (first) {
      event.target.elements[first].focus();
      return;
    }
    setBusy(true);
    try {
      const order = await placeOrder({ items: lines.map((l) => ({ id: l.product.id, quantity: l.quantity })), address });
      clear();
      await reload();
      navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } });
    } catch (error) {
      setProblem(error.message);
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <h1>Checkout</h1>
      <form className="split" onSubmit={submit} noValidate data-checkout-form>
        <div className="form">
          <h2>Delivery address</h2>
          <Field label="Full name" autoComplete="name" {...field('name')} />
          <Field label="Address" autoComplete="address-line1" {...field('line1')} />
          <Field label="Town or city" autoComplete="address-level2" {...field('city')} />
          <Field label="Postcode" autoComplete="postal-code" {...field('postcode')} />
          <p className="note">This is a demonstration, so there is no payment step. Use a made-up address.</p>
        </div>
        <CartSummary>
          {problem && <p className="field__error" role="alert">{problem}</p>}
          <button type="submit" className="button button--wide" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
        </CartSummary>
      </form>
    </div>
  );
}
