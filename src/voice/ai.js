/** Page-side connection to the AI worker. Nothing is downloaded until voice is switched on. */
let worker = null;
let status = 'off'; // off | loading | ready | failed
let nextId = 1;
const waiting = new Map();
const listeners = new Set();

function setStatus(value) {
  status = value;
  listeners.forEach((listener) => listener());
}

export const getAiStatus = () => status;
export function subscribeToAi(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function fail() {
  waiting.forEach((resolve) => resolve(null));
  waiting.clear();
  worker?.terminate();
  worker = null;
  setStatus('failed');
}

export function startAi() {
  if (worker) return;
  setStatus('loading');
  worker = new Worker(new URL('./ai.worker.js', import.meta.url), { type: 'module' });
  worker.onerror = fail;
  worker.onmessage = ({ data }) => {
    if (data.type === 'ready') setStatus('ready');
    if (data.type === 'failed') fail();
    if (data.type === 'result') {
      waiting.get(data.id)?.(data.result);
      waiting.delete(data.id);
    }
  };
}

/** Resolves to null if the model is not ready, so exact commands always keep working. */
export function askAi(text) {
  if (status !== 'ready') return Promise.resolve(null);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    worker.postMessage({ id, text });
    setTimeout(() => {
      waiting.delete(id);
      resolve(null);
    }, 5000);
  });
}
