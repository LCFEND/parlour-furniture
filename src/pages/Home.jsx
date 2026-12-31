import { Link } from 'react-router-dom';
import RoomScene from '../components/layout/RoomScene.jsx';
import ProductPicture from '../components/products/ProductPicture.jsx';
import CommandBox from '../components/voice/CommandBox.jsx';
import ExampleCommands from '../components/voice/ExampleCommands.jsx';
import MicIcon from '../components/voice/MicIcon.jsx';
import { useProducts } from '../context/ProductsContext.jsx';
import { useVoice } from '../context/VoiceContext.jsx';
import { ROOMS } from '../data/catalogue.js';
import { plural } from '../utils/format.js';

const EXAMPLES = ['Green sofas under £900', 'Somewhere to put my clothes', 'Oak furniture for a small space'];
const ROOM_PICTURES = { 'Living room': 'Sofa', 'Dining room': 'Dining Table', Bedroom: 'Bed', 'Home office': 'Desk', Hallway: 'Mirror' };

export default function Home() {
  const { products } = useProducts();
  const { activate } = useVoice();

  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <h1>Furniture you can just ask for</h1>
          <p>Say what you need in your own words. Parlour finds it, fills your cart and takes the order.</p>
          <button type="button" className="button button--voice" onClick={activate}><MicIcon /> Start talking</button>
          <CommandBox label="Describe what you need" placeholder="Or type what you need" />
          <ExampleCommands commands={EXAMPLES} />
        </div>
        <RoomScene />
      </section>

      <section className="page">
        <h2>Shop by room</h2>
        <ul className="rooms">
          {ROOMS.map((room) => {
            const inRoom = products.filter((p) => p.rooms.includes(room));
            const picture = inRoom.find((p) => p.type === ROOM_PICTURES[room]) ?? inRoom[0];
            return (
              <li key={room}>
                <Link to={`/shop?room=${encodeURIComponent(room)}`}>
                  {picture && <ProductPicture product={picture} />}
                  <h3>{room}</h3>
                  <p className="muted">{plural(inRoom.length, 'product')}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
