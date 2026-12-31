import { useState } from 'react';
import { useVoice } from '../../context/VoiceContext.jsx';

/** Typed commands go through the same path as speech, so nobody needs a microphone. */
export default function CommandBox({ label, placeholder }) {
  const { submit } = useVoice();
  const [text, setText] = useState('');

  const send = (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    submit(text.trim());
    setText('');
  };

  return (
    <form className="command" onSubmit={send} data-voice-ignore>
      <input aria-label={label} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
      <button type="submit" className="button">Go</button>
    </form>
  );
}
