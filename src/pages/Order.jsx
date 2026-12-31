import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { listMyOrders } from '../api/orders.js';
import Message from '../components/ui/Message.jsx';
import { useVoiceScreen } from '../context/VoiceContext.jsx';
import { dateText, money } from '../utils/format.js';
import { downloadReceipt } from '../utils/receipt.js';

export default function Order() {
  const { id } = useParams();
  const { state } = useLocation();
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    listMyOrders().then(setOrders);
  }, []);
  const order = orders?.find((o) => o.id === id);
  useVoiceScreen({ order });

  if (!orders) return <p className="loading">Loading…</p>;
  if (!order) return <Message title="We can't find that order" action={<Link className="button" to="/account">See your orders</Link>} />;

  return (
    <div className="page page--narrow">
      <h1>{state?.justPlaced ? 'Thank you, your order is in' : `Order ${order.id}`}</h1>
      <p>Order {order.id}, placed on {dateText(order.placedAt)}. <span className="status">{order.status}</span></p>
      <button type="button" className="button" onClick={() => downloadReceipt(order)}>Download receipt</button>
      <table className="table">
        <thead><tr><th>Item</th><th>Quantity</th><th>Price</th></tr></thead>
        <tbody>
          {order.lines.map((l) => <tr key={l.id}><td>{l.name}</td><td>{l.quantity}</td><td>{money(l.price * l.quantity)}</td></tr>)}
        </tbody>
        <tfoot>
          <tr><td colSpan="2">Delivery</td><td>{order.delivery ? money(order.delivery) : 'Free'}</td></tr>
          <tr><th colSpan="2">Total</th><th>{money(order.total)}</th></tr>
        </tfoot>
      </table>
      <h2>Delivering to</h2>
      <address>{order.address.name}<br />{order.address.line1}<br />{order.address.city}<br />{order.address.postcode}</address>
    </div>
  );
}
