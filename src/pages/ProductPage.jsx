import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard.jsx';
import ProductPicture from '../components/products/ProductPicture.jsx';
import Message from '../components/ui/Message.jsx';
import QuantityInput from '../components/ui/QuantityInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useVoiceScreen } from '../context/VoiceContext.jsx';
import { FEATURES } from '../data/catalogue.js';
import { capitalise, money } from '../utils/format.js';

export default function ProductPage() {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const { isAdmin } = useAuth();
  const cart = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === id);
  const similar = useMemo(
    () => (product ? products.filter((p) => p.type === product.type && p.id !== id).sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price)).slice(0, 4) : []),
    [products, product, id],
  );
  useVoiceScreen({ visible: similar, current: product });

  if (loading) return <p className="loading">Loading…</p>;
  if (!product) return <Message title="We don't sell that any more" action={<Link className="button" to="/shop">See all furniture</Link>} />;

  const add = () => {
    const added = cart.add(product, quantity);
    toast(added ? `${added} × ${product.name} added to your cart.` : 'You already have all of our stock in your cart.');
  };
  const facts = {
    Colour: capitalise(product.colour),
    Material: product.material === 'painted' ? 'Painted wood' : capitalise(product.material),
    Style: product.style,
    Size: `${product.width} × ${product.depth} × ${product.height} cm (width × depth × height)`,
    'Good for': product.features.map((f) => FEATURES[f] ?? f).join(', '),
  };

  return (
    <div className="page">
      <article className="product">
        <ProductPicture product={product} />
        <div>
          <Link to={`/shop?type=${encodeURIComponent(product.type)}`}>All {product.type.toLowerCase()}s</Link>
          <h1>{product.name}</h1>
          <p className="product__price">{money(product.price)}</p>
          <p>{product.description}</p>
          <p className={product.stock ? 'in-stock' : 'field__error'}>{product.stock ? `${product.stock} in stock` : 'Out of stock'}</p>
          {product.stock > 0 && (
            <div className="row">
              <QuantityInput name={product.name} value={quantity} max={product.stock} onChange={setQuantity} />
              <button type="button" className="button" onClick={add}>Add to cart</button>
            </div>
          )}
          <dl className="facts">
            {Object.entries(facts).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          {isAdmin && <Link to={`/admin/products/${product.id}`}>Edit this product</Link>}
        </div>
      </article>
      <h2>Similar pieces</h2>
      <ul className="grid">{similar.map((p) => <ProductCard key={p.id} product={p} />)}</ul>
    </div>
  );
}
