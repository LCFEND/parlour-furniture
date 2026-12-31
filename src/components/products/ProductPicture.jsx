import { COLOURS, WOODS } from '../../data/catalogue.js';
import ArtShape from './ArtShape.jsx';

const ON_WALL = ['Mirror', 'Rug'];

/** Shows an uploaded photo when there is one, otherwise the drawn illustration. */
export default function ProductPicture({ product }) {
  if (product.image) return <img className="picture" src={product.image} alt={product.imageAlt} loading="lazy" />;
  return (
    <svg className="picture" viewBox="0 0 400 320" role="img" aria-label={product.imageAlt}>
      <rect width="400" height="320" fill="var(--tile)" />
      <rect y="252" width="400" height="68" fill="var(--tile-floor)" />
      {!ON_WALL.includes(product.type) && <ellipse cx="200" cy="281" rx="150" ry="9" fill="rgba(30,15,40,.13)" />}
      <ArtShape type={product.type} colour={COLOURS[product.colour] ?? COLOURS.grey} wood={WOODS[product.wood] ?? WOODS.oak} variant={product.variant} />
    </svg>
  );
}
