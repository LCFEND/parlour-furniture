import { useCallback, useEffect, useRef, useState } from 'react';

const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
export const speechSupported = Boolean(Recognition);

const ERRORS = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser settings, or type your request below.',
  'service-not-allowed': 'This browser does not allow speech recognition here. Type your request below.',
  'audio-capture': 'No microphone was found. Connect one, or type your request below.',
  network: 'Speech recognition could not reach its service. Check your connection, or type your request below.',
};

/** Wraps the browser's speech recognition and spoken replies. */
export function useSpeech(onHeard) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(false);
  const wanted = useRef(false);
  const speaking = useRef(false);
  const recognition = useRef(null);
  const latest = useRef(null);
  const handler = useRef(onHeard);
  useEffect(() => {
    handler.current = onHeard;
  }, [onHeard]);

  const listen = useCallback(() => {
    if (!wanted.current || speaking.current) return;
    try {
      recognition.current?.start();
    } catch {
      // Already running.
    }
  }, []);

  const stop = useCallback(() => {
    wanted.current = false;
    recognition.current?.abort();
    setListening(false);
    setInterim('');
  }, []);

  const start = useCallback(() => {
    setError('');
    if (!Recognition) return;
    if (!recognition.current) {
      const engine = new Recognition();
      engine.lang = 'en-GB';
      engine.interimResults = true;
      engine.onresult = (event) => {
        const result = event.results[event.results.length - 1];
        const text = result[0].transcript.trim();
        setInterim(result.isFinal ? '' : text);
        if (result.isFinal && text) handler.current(text);
      };
      engine.onerror = ({ error: code }) => {
        if (!ERRORS[code]) return; // Silence and interruptions are normal.
        setError(ERRORS[code]);
        stop();
      };
      engine.onend = () => setTimeout(listen, 250);
      recognition.current = engine;
    }
    wanted.current = true;
    setListening(true);
    listen();
  }, [listen, stop]);

  const speak = useCallback((text) => {
    const synth = globalThis.speechSynthesis;
    if (!synth || muted || !wanted.current) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB';
    // Pause the microphone so the site does not hear itself.
    speaking.current = true;
    recognition.current?.abort();
    latest.current = utterance;
    const resume = () => {
      if (latest.current !== utterance) return;
      speaking.current = false;
      listen();
    };
    utterance.onend = resume;
    utterance.onerror = resume;
    synth.speak(utterance);
  }, [listen, muted]);

  useEffect(() => () => {
    wanted.current = false;
    recognition.current?.abort();
    globalThis.speechSynthesis?.cancel();
  }, []);

  const toggleMuted = useCallback(() => {
    globalThis.speechSynthesis?.cancel();
    setMuted((value) => !value);
  }, []);

  return { listening, interim, error, muted, toggleMuted, start, stop, speak };
}
