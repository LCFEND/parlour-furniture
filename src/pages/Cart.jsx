import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import CartSummary from '../components/account/CartSummary.jsx';
import ProductPicture from '../components/products/ProductPicture.jsx';
import Message from '../components/ui/Message.jsx';
import QuantityInput from '../components/ui/QuantityInput.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useVoiceScreen } from '../context/VoiceContext.jsx';
import { money } from '../utils/format.js';

export default function Cart() {
  const { lines, setQuantity, remove } = useCart();
  const visible = useMemo(() => lines.map((l) => l.product), [lines]);
  useVoiceScreen({ visible });

  if (!lines.length) {
    return <Message title="Your cart is empty" action={<Link className="button" to="/shop">See all furniture</Link>}>Add something you like and it will appear here.</Message>;
  }
  return (
    <div className="page">
      <h1>Your cart</h1>
      <div className="split">
        <ul className="lines">
          {lines.map(({ product, quantity }) => (
            <li key={product.id}>
              <ProductPicture product={product} />
              <div>
                <Link to={`/product/${product.id}`}>{product.name}</Link>
                <p className="muted">{money(product.price)} each</p>
                {quantity > product.stock && <p className="field__error">Only {product.stock} left. Lower the quantity to order.</p>}
                <div className="row">
                  <QuantityInput name={product.name} value={quantity} max={product.stock} onChange={(n) => setQuantity(product, n)} />
                  <button type="button" className="link-button" onClick={() => remove(product)} aria-label={`Remove ${product.name}`}>Remove</button>
                </div>
              </div>
              <strong>{money(product.price * quantity)}</strong>
            </li>
          ))}
        </ul>
        <CartSummary><Link className="button button--wide" to="/checkout">Check out</Link></CartSummary>
      </div>
    </div>
  );
}
