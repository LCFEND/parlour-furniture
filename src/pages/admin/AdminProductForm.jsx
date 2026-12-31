import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { validateProduct } from '../../api/products.js';
import ProductPicture from '../../components/products/ProductPicture.jsx';
import Field from '../../components/ui/Field.jsx';
import Message from '../../components/ui/Message.jsx';
import { useProducts } from '../../context/ProductsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { COLOURS, defaultsForType, describePicture, MATERIALS, PRODUCT_TYPES, STYLES } from '../../data/catalogue.js';
import { capitalise } from '../../utils/format.js';
import { fileToSmallImage } from '../../utils/image.js';

const typeDetails = (type) => {
  const { category, rooms, features } = defaultsForType(type);
  return { type, category, rooms, features };
};
const BLANK = {
  ...typeDetails('Sofa'), name: '', description: '', price: '', stock: '', colour: 'green', material: 'linen', wood: 'oak',
  style: 'Modern', width: '', depth: '', height: '', variant: 0, image: '', imageAlt: '',
};

function ProductEditor({ product }) {
  const { createProduct, updateProduct } = useProducts();
  const navigate = useNavigate();
  const toast = useToast();
  const [values, setValues] = useState(product ?? BLANK);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');

  const set = (changes) => setValues((current) => ({ ...current, ...changes }));
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange: (e) => set({ [name]: e.target.value }) });
  const choices = (list) => list.map((value) => <option key={value} value={value}>{capitalise(value)}</option>);

  // Keep the picture description in step with the drawing unless it was edited by hand.
  const look = (changes) => setValues((current) => {
    const next = { ...current, ...changes };
    const automatic = !current.imageAlt || current.imageAlt === describePicture(current);
    return { ...next, imageAlt: automatic ? describePicture(next) : current.imageAlt };
  });

  const upload = async (event) => {
    const [file] = event.target.files;
    if (!file) return;
    try {
      set({ image: await fileToSmallImage(file), imageAlt: '' });
      setProblem('');
    } catch {
      setProblem('That file could not be read as a picture. Try a JPG or PNG.');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validateProduct(values);
    if (values.image && !values.imageAlt.trim()) found.imageAlt = 'Describe the photo for people who cannot see it.';
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      event.target.elements[first].focus();
      return;
    }
    try {
      const saved = product ? await updateProduct(product.id, values) : await createProduct(values);
      toast(`${saved.name} saved.`);
      navigate('/admin');
    } catch (error) {
      setProblem(error.message);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1>{product ? `Edit ${product.name}` : 'Add a product'}</h1>
      <div className="split">
        <div className="form">
          <Field label="Product name" {...field('name')} />
          <Field label="Description" as="textarea" rows="4" {...field('description')} />
          <div className="form__pair">
            <Field label="Price" type="number" min="0" step="0.01" hint="In pounds" {...field('price')} />
            <Field label="Stock" type="number" min="0" {...field('stock')} />
          </div>
          <div className="form__pair">
            <Field label="Type" as="select" {...field('type')} onChange={(e) => look(typeDetails(e.target.value))}>{choices(PRODUCT_TYPES)}</Field>
            <Field label="Style" as="select" {...field('style')}>{choices(STYLES)}</Field>
            <Field label="Colour" as="select" {...field('colour')} onChange={(e) => look({ colour: e.target.value })}>{choices(Object.keys(COLOURS))}</Field>
            <Field label="Material" as="select" {...field('material')} onChange={(e) => look({ material: e.target.value })}>{choices(MATERIALS)}</Field>
          </div>
          <div className="form__pair">
            <Field label="Width" type="number" min="1" hint="cm" {...field('width')} />
            <Field label="Depth" type="number" min="1" hint="cm" {...field('depth')} />
            <Field label="Height" type="number" min="1" hint="cm" {...field('height')} />
          </div>
        </div>
        <aside className="summary" aria-label="Picture">
          <h2>Picture</h2>
          <ProductPicture product={{ ...values, imageAlt: values.imageAlt || describePicture(values) }} />
          <Field label="Upload a photo" type="file" accept="image/*" onChange={upload} hint="Leave empty to use the drawing." />
          {values.image && <button type="button" className="link-button" onClick={() => set({ image: '', imageAlt: describePicture(values) })}>Use the drawing instead</button>}
          <Field label="Picture description" as="textarea" rows="3" {...field('imageAlt')} />
          {problem && <p className="field__error" role="alert">{problem}</p>}
          <button type="submit" className="button button--wide">Save product</button>
          <Link to="/admin">Cancel</Link>
        </aside>
      </div>
    </form>
  );
}

export default function AdminProductForm() {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const product = products.find((p) => p.id === id);
  if (loading) return <p className="loading">Loading…</p>;
  if (id !== 'new' && !product) return <Message title="That product no longer exists" action={<Link className="button" to="/admin">See all products</Link>} />;
  return <ProductEditor key={id} product={product} />;
}
