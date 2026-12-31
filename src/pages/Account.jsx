import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listMyOrders } from '../api/orders.js';
import OrderList from '../components/account/OrderList.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Account() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    listMyOrders().then(setOrders);
  }, []);

  return (
    <div className="page page--narrow">
      <h1>Hello, {user.name}</h1>
      <p className="muted">Signed in as {user.email}</p>
      <h2>Your orders</h2>
      {!orders && <p className="loading">Loading…</p>}
      {orders?.length === 0 && <p>You haven't ordered anything yet. <Link to="/shop">See all furniture</Link></p>}
      {orders?.length > 0 && <OrderList orders={orders} />}
    </div>
  );
}
