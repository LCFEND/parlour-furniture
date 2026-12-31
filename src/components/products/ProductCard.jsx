import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { capitalise, money } from '../../utils/format.js';
import ProductPicture from './ProductPicture.jsx';

export default function ProductCard({ product }) {
  const cart = useCart();
  const toast = useToast();
  const soldOut = product.stock === 0;

  const add = () =>
    toast(cart.add(product) ? `${product.name} added to your cart.` : `You have all ${product.stock} of these in your cart.`);

  return (
    <li className="card">
      <Link to={`/product/${product.id}`} className="card__link">
        <ProductPicture product={product} />
        <h3>{product.name}</h3>
      </Link>
      <p className="card__meta">{capitalise(product.colour)}, {product.material === 'painted' ? 'painted wood' : product.material}</p>
      <div className="card__buy">
        <strong>{money(product.price)}</strong>
        <button type="button" className="button button--small" onClick={add} disabled={soldOut} aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}>
          {soldOut ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </li>
  );
}
