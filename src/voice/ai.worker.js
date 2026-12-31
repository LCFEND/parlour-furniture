import { env, pipeline } from '@huggingface/transformers';
import { createUnderstanding, MODEL } from './understanding.js';

// The model runs here, off the main thread, so the page stays smooth.
env.allowLocalModels = false;

const ready = (async () => {
  const extractor = await pipeline('feature-extraction', MODEL, { dtype: 'q8' });
  const embed = async (sentences) =>
    (await extractor(sentences, { pooling: 'mean', normalize: true })).tolist();
  return createUnderstanding(embed);
})();

ready.then(
  () => self.postMessage({ type: 'ready' }),
  (error) => self.postMessage({ type: 'failed', message: error.message }),
);

self.onmessage = async ({ data }) => {
  try {
    const understand = await ready;
    self.postMessage({ type: 'result', id: data.id, result: await understand(data.text) });
  } catch {
    self.postMessage({ type: 'result', id: data.id, result: null });
  }
};
