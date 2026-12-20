import { expect, test } from 'bun:test';
import type { TContext } from '../../types';
import { getStreamToken, getUserIdByStreamToken } from '../stream-tokens';

// a storage whose writes yield between calls, so concurrent callers interleave
const createContext = () => {
  const values = new Map<string, unknown>();
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

  const storage = {
    get: async (key: string) => {
      await tick();

      return values.get(key);
    },
    set: async (key: string, value: unknown) => {
      await tick();
      values.set(key, value);
    },
    delete: async (key: string) => {
      await tick();
      values.delete(key);
    },
    update: async (key: string, updater: (current: unknown) => unknown) => {
      await tick();
      values.set(key, updater(values.get(key)));

      return values.get(key);
    }
  };

  return { ctx: { storage } as unknown as TContext, values };
};

test('concurrent first requests agree on one working key', async () => {
  const { ctx, values } = createContext();

  const [first, second] = await Promise.all([
    getStreamToken(ctx, 7),
    getStreamToken(ctx, 7)
  ]);

  expect(first).toBe(second);
  expect(await getUserIdByStreamToken(ctx, first)).toBe(7);
  expect([...values.keys()].filter((key) => key.startsWith('token:'))).toEqual([
    `token:${first}`
  ]);
});
