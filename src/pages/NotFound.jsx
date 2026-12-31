import { Link } from 'react-router-dom';
import Message from '../components/ui/Message.jsx';

export default function NotFound() {
  return <Message title="This page doesn't exist" action={<Link className="button" to="/shop">See all furniture</Link>} />;
}
