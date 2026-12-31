/**
 * Mock database. Data lives in this browser's localStorage, so each visitor has
 * their own copy. Swap the files in src/api for fetch() calls to use a real server.
 */
const PREFIX = 'parlour.v1.';

export class ApiError extends Error {}

export function read(table, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + table);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function write(table, value) {
  try {
    localStorage.setItem(PREFIX + table, JSON.stringify(value));
  } catch {
    throw new ApiError('This browser has run out of storage space. Try a smaller picture.');
  }
}

export const remove = (table) => localStorage.removeItem(PREFIX + table);

/** Small delay so loading states behave as they would with a real network. */
export const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 120));
