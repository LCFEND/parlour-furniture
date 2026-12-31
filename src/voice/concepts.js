/**
 * Example phrases for the AI model. It compares what was said with these by meaning,
 * so "somewhere to put my clothes" finds wardrobes without sharing a single keyword.
 */
export const INTENT_EXAMPLES = [
  { command: { intent: 'go', path: '/cart', label: 'Your cart' }, phrases: ['what have I picked so far', 'let me see the things I chose'] },
  { command: { intent: 'checkout' }, phrases: ["I'm ready to pay now", 'let me buy these things', 'I want to finish my purchase'] },
  { command: { intent: 'go', path: '/account', label: 'Your orders' }, phrases: ['what have I bought before', 'where is my delivery', 'track my parcel'] },
  { command: { intent: 'receipt' }, phrases: ['I need proof of purchase', 'give me the invoice for what I bought'] },
  { command: { intent: 'clearFilters' }, phrases: ['forget all that and start fresh', 'undo my choices and show the whole range'] },
  { command: { intent: 'sort', sort: 'price-asc' }, phrases: ["that's too much money", 'do you have anything less expensive', 'these cost too much'] },
  { command: { intent: 'help' }, phrases: ['how does this work', "I'm confused, what do I say", 'what are you able to do'] },
];

export const SEARCH_CONCEPTS = [
  { key: 'type', value: 'Bed', phrases: ['something to sleep on', 'a place to sleep at night'] },
  { key: 'type', value: 'Wardrobe', phrases: ['somewhere to put my clothes', 'a place to hang coats and dresses'] },
  { key: 'type', value: 'Bookcase', phrases: ['somewhere to keep my books', 'a place for novels and magazines'] },
  { key: 'type', value: 'Floor Lamp', phrases: ['my room is too dark', 'something to brighten the room in the evening'] },
  { key: 'type', value: 'Rug', phrases: ['my floor is cold', 'something soft under my feet'] },
  { key: 'type', value: 'Dining Table', phrases: ['somewhere for us to eat dinner', 'a place to have meals together'] },
  { key: 'type', value: 'Sofa', phrases: ['somewhere to lie down and watch television', 'a seat for three people'] },
  { key: 'type', value: 'Armchair', phrases: ['somewhere comfy to sit on my own', 'a comfortable seat for one'] },
  { key: 'type', value: 'Mirror', phrases: ['something to check my outfit in', 'somewhere to see my reflection'] },
  { key: 'type', value: 'Desk', phrases: ['somewhere to put my laptop and work', 'a place to do homework'] },
  { key: 'feature', value: 'cosy', phrases: ['warm, snug and relaxing', 'something soft to curl up on'] },
  { key: 'feature', value: 'small-space', phrases: ['my flat is tiny', 'my apartment is very small', 'something that does not take up much space'] },
  { key: 'feature', value: 'family', phrases: ['we have young children', 'it must survive toddlers', 'my child will ruin it'] },
  { key: 'feature', value: 'easy-clean', phrases: ['I keep spilling things', 'it should wipe down easily', 'my dog makes a mess'] },
  { key: 'feature', value: 'hosting', phrases: ['friends are coming for dinner', 'I am throwing a party with lots of guests'] },
  { key: 'feature', value: 'storage', phrases: ['my house is cluttered', 'I have nowhere to put everything'] },
  { key: 'feature', value: 'statement', phrases: ['something bold that people will notice', 'a striking centrepiece'] },
];

export const INTENT_THRESHOLD = 0.55;
export const CONCEPT_THRESHOLD = 0.42;
export const TYPE_THRESHOLD = 0.48; // Naming the wrong product type is worse than naming none.

/** Turns similarity scores into a command, or null when nothing is close enough. */
export function decide(intentScores, conceptScores) {
  const bestIntent = intentScores.toSorted((a, b) => b.score - a.score)[0];
  const concepts = conceptScores.filter((c) => c.score >= CONCEPT_THRESHOLD).sort((a, b) => b.score - a.score);
  if (bestIntent.score >= INTENT_THRESHOLD && bestIntent.score > (concepts[0]?.score ?? 0)) {
    return { command: bestIntent.command, concepts: [] };
  }
  const type = concepts.find((c) => c.key === 'type' && c.score >= TYPE_THRESHOLD);
  const feature = concepts.find((c) => c.key === 'feature');
  return { command: null, concepts: [type, feature].filter(Boolean) };
}
