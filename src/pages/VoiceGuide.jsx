import ExampleCommands from '../components/voice/ExampleCommands.jsx';

const GROUPS = [
  ['Find furniture', ['Green velvet sofas', 'Desks under £300', 'Only the oak ones', 'My flat is tiny', 'Something to sleep on', 'Remove the oak filter', 'Cheapest first', 'Next page', 'Clear filters']],
  ['Look closer and buy', ['Open the second one', 'Describe the Willow Sofa', 'Add two Harbour Dining Chairs', 'What is in my cart', 'Change quantity of Harbour Dining Chair to 4', 'Remove the Harbour Dining Chair from my cart']],
  ['Order', ['Sign in as demo customer', 'Checkout', 'Set address to 1 Sample Street', 'Set town to Leeds', 'Set postcode to LS1 1AA', 'Place order', 'Yes', 'Download receipt']],
  ['Run the shop', ['Sign in as admin', 'Change the price of Willow Sofa to 799', 'Reduce the price of Aspen Desk by 10 percent', 'Set stock of Poppy Rug to 12', 'Edit Rowan Bed', 'Add a new product', 'Delete Robin Mirror']],
  ['Get around', ['Go to my orders', 'Scroll down', 'Go back', 'Click menu', 'Sign out', 'Stop listening']],
];

export default function VoiceGuide() {
  return (
    <div className="page page--narrow">
      <h1>What you can say</h1>
      <p>Press <strong>Start voice</strong>, then speak normally. You can also select any phrase below to try it.</p>
      {GROUPS.map(([title, commands]) => (
        <section key={title}><h2>{title}</h2><ExampleCommands commands={commands} /></section>
      ))}
      <h2>Anything else on the page</h2>
      <p>Say “click” and a button's name, or “set”, a box's name, “to” and your answer. Passwords must be typed, so nobody overhears them.</p>
      <h2>How it works</h2>
      <p>Your browser turns speech into text. Prices, quantities and product names are then read by fixed rules, because they must be exact. Everything else goes to a small AI model that runs on your device and compares meanings, so “somewhere to put my clothes” finds wardrobes.</p>
      <h2>Privacy</h2>
      <p>Some browsers, including Chrome, send your speech to their own online service to turn it into text. Parlour never receives or stores recordings. The AI model is downloaded from Hugging Face the first time you use voice.</p>
    </div>
  );
}
