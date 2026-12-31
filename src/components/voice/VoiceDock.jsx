import { useVoice } from '../../context/VoiceContext.jsx';
import { speechSupported } from '../../voice/useSpeech.js';
import CommandBox from './CommandBox.jsx';
import MicIcon from './MicIcon.jsx';

const AI_TEXT = {
  off: '',
  loading: 'Loading the AI model. Exact commands already work.',
  ready: 'AI ready',
  failed: 'The AI model could not load. Exact commands still work.',
};

export default function VoiceDock() {
  const voice = useVoice();
  const { heard, reply, thinking, ai } = voice.turn;

  if (!voice.open) {
    return (
      <button type="button" className="voice-button" onClick={voice.activate} data-voice-ignore>
        <MicIcon /> Start voice
      </button>
    );
  }

  return (
    <section className="dock" aria-label="Voice assistant" data-listening={voice.listening} data-voice-ignore>
      <div className="dock__top">
        <button type="button" className="dock__mic" onClick={voice.listening ? voice.stop : voice.activate} disabled={!speechSupported} aria-label={voice.listening ? 'Stop listening' : 'Start listening'}>
          <MicIcon />
        </button>
        <div className="dock__state">
          <strong>{voice.listening ? 'Listening' : 'Not listening'}</strong>
          <span>{AI_TEXT[voice.aiStatus]}</span>
        </div>
        <button type="button" className="link-button" onClick={voice.toggleMuted}>{voice.muted ? 'Unmute replies' : 'Mute replies'}</button>
        <button type="button" className="link-button" onClick={voice.close}>Close</button>
      </div>
      {(voice.interim || heard) && <p className="dock__heard">“{voice.interim || heard}”</p>}
      <p className="dock__reply" role="status">
        {thinking ? 'Working on it…' : reply || 'Try “green sofas under £900” or “help”.'}
        {ai && !thinking && <span className="dock__ai">Understood by AI</span>}
      </p>
      {voice.error && <p className="field__error" role="alert">{voice.error}</p>}
      {!speechSupported && <p className="field__error">This browser has no speech recognition. Use Chrome, Edge or Safari to speak, or type below.</p>}
      <CommandBox label="Type a command" placeholder="Or type a command" />
    </section>
  );
}
