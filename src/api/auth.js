import { ApiError, read, remove, respond, write } from './db.js';

/** Public demo logins. They only unlock data stored in the visitor's own browser. */
export const DEMO_ACCOUNTS = {
  customer: { email: 'demo@parlour.example', password: 'demo1234', name: 'Demo Customer', role: 'customer' },
  admin: { email: 'admin@parlour.example', password: 'admin1234', name: 'Demo Admin', role: 'admin' },
};

const toHex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100_000 },
    key,
    256,
  );
  return toHex(bits);
}

async function makeUser({ name, email, password, role }) {
  const salt = crypto.randomUUID();
  return { id: crypto.randomUUID(), name, email, role, salt, hash: await hashPassword(password, salt) };
}

async function getUsers() {
  const saved = read('users', null);
  if (saved) return saved;
  const seeded = await Promise.all(Object.values(DEMO_ACCOUNTS).map(makeUser));
  write('users', seeded);
  return seeded;
}

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });
const cleanEmail = (email) => email.trim().toLowerCase();

export const currentUser = () => read('session', null);

export function requireUser() {
  const user = currentUser();
  if (!user) throw new ApiError('Please sign in first.');
  return user;
}

export function requireAdmin() {
  const user = requireUser();
  if (user.role !== 'admin') throw new ApiError('Only an admin can do that.');
  return user;
}

export async function signIn({ email, password }) {
  const user = (await getUsers()).find((u) => u.email === cleanEmail(email));
  if (!user || user.hash !== (await hashPassword(password, user.salt))) {
    throw new ApiError('That email and password do not match an account.');
  }
  write('session', publicUser(user));
  return respond(publicUser(user));
}

export async function register({ name, email, password }) {
  const users = await getUsers();
  if (users.some((u) => u.email === cleanEmail(email))) {
    throw new ApiError('An account with that email already exists. Sign in instead.');
  }
  const user = await makeUser({ name: name.trim(), email: cleanEmail(email), password, role: 'customer' });
  write('users', [...users, user]);
  write('session', publicUser(user));
  return respond(publicUser(user));
}

export const signOut = () => remove('session');
