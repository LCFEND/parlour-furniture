import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { getAiStatus, startAi, subscribeToAi } from '../voice/ai.js';
import { useCommandRunner } from '../voice/useCommandRunner.js';
import { useSpeech } from '../voice/useSpeech.js';

const VoiceContext = createContext(null);
export const useVoice = () => useContext(VoiceContext);

const NOTHING = { visible: [], current: null, order: null };

export function VoiceProvider({ children }) {
  const screen = useRef(NOTHING);
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState({ heard: '', reply: '', thinking: false, ai: false });
  const [voiceFilters, setVoiceFilters] = useState([]);
  const aiStatus = useSyncExternalStore(subscribeToAi, getAiStatus);
  const run = useCommandRunner(screen, setVoiceFilters);

  const submit = async (text) => {
    setOpen(true);
    startAi();
    setTurn({ heard: text, reply: '', thinking: true, ai: false });
    const { reply, stop, ai = false } = await run(text);
    setTurn({ heard: text, reply, thinking: false, ai });
    if (stop) speech.stop();
    else speech.speak(reply);
  };
  const speech = useSpeech(submit);

  const value = {
    ...speech,
    open,
    turn,
    aiStatus,
    voiceFilters,
    submit,
    screen,
    activate: () => {
      setOpen(true);
      startAi();
      speech.start();
    },
    close: () => {
      speech.stop();
      setOpen(false);
    },
  };

  return <VoiceContext value={value}>{children}</VoiceContext>;
}

/** Pages call this so that "the second one", "it" and "the receipt" mean something. */
export function useVoiceScreen({ visible, current, order }) {
  const { screen } = useVoice();
  const details = useMemo(
    () => ({ visible: visible ?? [], current: current ?? null, order: order ?? null }),
    [visible, current, order],
  );
  useEffect(() => {
    screen.current = details;
    return () => {
      screen.current = NOTHING;
    };
  }, [screen, details]);
}
