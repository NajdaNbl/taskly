import { createAvatar } from '@dicebear/core';
import { bigSmile, funEmoji } from '@dicebear/collection';

const STYLE_MAP = {
  'fun-emoji': funEmoji,
  'big-smile': bigSmile,
};

export const DEFAULT_AVATAR_STYLE = 'fun-emoji';

export function generateAvatarDataUri(seed, style = DEFAULT_AVATAR_STYLE) {
  const collection = STYLE_MAP[style] || funEmoji;
  const safeSeed = (seed && String(seed).trim()) || 'Taskly';
  return createAvatar(collection, {
    seed: safeSeed,
    backgroundColor: ['transparent'],
    size: 128,
  }).toDataUri();
}

export function generateAvatarSeedBatch(count = 12, batchIndex = 0) {
  const prefix = `taskly-${batchIndex}-${Date.now().toString(36)}`;
  return Array.from({ length: count }, (_, idx) => `${prefix}-${idx}`);
}
