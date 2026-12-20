import { randomBytes } from 'crypto';
import type { TContext } from '../types';

const tokenKey = (token: string) => `token:${token}`;
const userKey = (userId: number) => `user:${userId}`;

const generateToken = () => {
  const bytes = randomBytes(24);

  return bytes.toString('base64url');
};

// the key's own entry goes first: a crash before the user's entry leaves an
// orphan that getUserIdByStreamToken never accepts, instead of a user holding
// a key that cannot stream
const createToken = async (ctx: TContext, userId: number) => {
  const token = generateToken();

  await ctx.storage.set(tokenKey(token), userId);
  await ctx.storage.set(userKey(userId), token);

  return token;
};

/** the user's stream key, created the first time they ask for it */
const getStreamToken = async (ctx: TContext, userId: number) => {
  const current = await ctx.storage.get<string>(userKey(userId));

  if (current) return current;

  const candidate = generateToken();

  await ctx.storage.set(tokenKey(candidate), userId);

  // the settings screen can ask twice at once on first open, and only one of
  // the two keys may become the user's
  const stored = await ctx.storage.update<string>(
    userKey(userId),
    (existing) => existing ?? candidate
  );

  if (stored === candidate) return candidate;

  await ctx.storage.delete(tokenKey(candidate));

  if (!stored) throw new Error('The stream key was not stored');

  return stored;
};

/** replaces the user's stream key, so the old one stops working at once */
const resetStreamToken = async (ctx: TContext, userId: number) => {
  const current = await ctx.storage.get<string>(userKey(userId));

  if (current) {
    await ctx.storage.delete(tokenKey(current));
  }

  return createToken(ctx, userId);
};

/** forgets the user's stream key, for a deleted account */
const deleteStreamToken = async (ctx: TContext, userId: number) => {
  const current = await ctx.storage.get<string>(userKey(userId));

  if (current) {
    await ctx.storage.delete(tokenKey(current));
  }

  await ctx.storage.delete(userKey(userId));
};

/**
 * Only the key the user currently holds counts, so a key left behind by a
 * reset that failed halfway, or by an earlier version, cannot stream.
 */
const getUserIdByStreamToken = async (ctx: TContext, token: string) => {
  const userId = await ctx.storage.get<number>(tokenKey(token));

  if (!userId) return undefined;

  const current = await ctx.storage.get<string>(userKey(userId));

  return current === token ? userId : undefined;
};

export {
  deleteStreamToken,
  getStreamToken,
  getUserIdByStreamToken,
  resetStreamToken
};
