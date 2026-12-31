import { decide, INTENT_EXAMPLES, SEARCH_CONCEPTS } from './concepts.js';

export const MODEL = 'Xenova/all-MiniLM-L6-v2';

const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

/** `embed` turns a list of sentences into a list of normalised number vectors. */
export async function createUnderstanding(embed) {
  const groups = [...INTENT_EXAMPLES, ...SEARCH_CONCEPTS];
  const vectors = await embed(groups.flatMap((g) => g.phrases));
  let next = 0;
  const indexed = groups.map((g) => ({ ...g, vectors: g.phrases.map(() => vectors[next++]) }));

  return async (text) => {
    const [spoken] = await embed([text]);
    const scored = indexed.map(({ vectors: examples, ...group }) => ({
      ...group,
      score: Math.max(...examples.map((v) => dot(spoken, v))),
    }));
    return decide(scored.filter((g) => g.command), scored.filter((g) => g.key));
  };
}
