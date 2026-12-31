import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const { count } = useCart();

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="logo" aria-label="Parlour home">Parlour</Link>
        <button type="button" className="header__toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>Menu</button>
        <nav id="site-nav" className="header__nav" data-open={open} aria-label="Main">
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/voice">Voice guide</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <>
              <NavLink to="/account">Account</NavLink>
              <button type="button" className="link-button" onClick={signOut}>Sign out</button>
            </>
          ) : <NavLink to="/sign-in">Sign in</NavLink>}
        </nav>
        <Link to="/cart" className="header__cart" aria-label={`Cart, ${count} items`}>Cart <span>{count}</span></Link>
      </div>
    </header>
  );
}
