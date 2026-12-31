import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="page">
      <nav className="tabs" aria-label="Admin">
        <NavLink to="/admin" end>Products</NavLink>
        <NavLink to="/admin/orders">Customer orders</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
