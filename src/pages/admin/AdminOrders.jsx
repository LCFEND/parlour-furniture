import { useEffect, useState } from 'react';
import { listAllOrders, ORDER_STATUSES, setOrderStatus } from '../../api/orders.js';
import { dateText, money } from '../../utils/format.js';

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    listAllOrders().then(setOrders);
  }, []);

  return (
    <>
      <h1>Customer orders</h1>
      {!orders && <p className="loading">Loading…</p>}
      {orders?.length === 0 && <p>No orders yet. They will appear here as customers place them.</p>}
      {orders?.length > 0 && (
        <table className="table table--stack">
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}<br /><span className="muted">{dateText(o.placedAt)}</span></td>
                <td data-label-text="Customer">{o.email}</td>
                <td data-label-text="Total">{money(o.total)}</td>
                <td>
                  <select aria-label={`Status of ${o.id}`} value={o.status} onChange={async (e) => setOrders(await setOrderStatus(o.id, e.target.value))}>
                    {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
