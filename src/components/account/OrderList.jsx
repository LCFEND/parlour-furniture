import { Link } from 'react-router-dom';
import { dateText, money, plural } from '../../utils/format.js';

export default function OrderList({ orders }) {
  return (
    <ul className="orders">
      {orders.map((order) => (
        <li key={order.id}>
          <div>
            <Link to={`/orders/${order.id}`}>Order {order.id}</Link>
            <p className="muted">{dateText(order.placedAt)}, {plural(order.lines.reduce((n, l) => n + l.quantity, 0), 'item')}</p>
          </div>
          <span className="status">{order.status}</span>
          <strong>{money(order.total)}</strong>
        </li>
      ))}
    </ul>
  );
}
