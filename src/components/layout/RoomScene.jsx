import { COLOURS, WOODS } from '../../data/catalogue.js';
import ArtShape from '../products/ArtShape.jsx';

const PIECES = [
  { type: 'Mirror', colour: 'mustard', wood: 'walnut', variant: 2, at: 'translate(306 26) scale(.72)' },
  { type: 'Rug', colour: 'pink', variant: 1, at: 'translate(70 238) scale(1.25 .8)' },
  { type: 'Floor Lamp', colour: 'mustard', wood: 'walnut', variant: 0, at: 'translate(-70 72) scale(1.12)' },
  { type: 'Sofa', colour: 'green', wood: 'walnut', variant: 1, at: 'translate(92 90) scale(1.12)' },
  { type: 'Coffee Table', colour: 'red', wood: 'oak', variant: 1, at: 'translate(172 226) scale(.78)' },
];

export default function RoomScene() {
  return (
    <svg className="scene" viewBox="0 0 600 500" role="img" aria-label="Illustration of a living room with a green sofa, coffee table, floor lamp, round mirror and pink rug">
      {/* The floor runs past the edges and is cropped by the banner. */}
      <rect x="-2000" y="372" width="4600" height="900" fill="#b3a3c6" />
      {PIECES.map(({ type, colour, wood, variant, at }) => (
        <g key={type} transform={at}><ArtShape type={type} colour={COLOURS[colour]} wood={WOODS[wood]} variant={variant} /></g>
      ))}
    </svg>
  );
}
