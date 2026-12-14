import {
  adventurer,
  bigSmile,
  bottts,
  funEmoji,
  thumbs,
} from '@dicebear/collection';
import { createAvatar } from '@dicebear/core';

export const DEFAULT_AVATAR_STYLE = 'fun-emoji';

// Bright pastel palette: pink, kuning, biru muda, ungu muda, mint, peach
export const AVATAR_PASTEL_COLORS = [
  { id: 'pink', label: 'Pink Pastel', hex: 'ffd6e7' },
  { id: 'kuning', label: 'Kuning Pastel', hex: 'fef08a' },
  { id: 'biru-muda', label: 'Biru Muda', hex: 'bae6fd' },
  { id: 'ungu-muda', label: 'Ungu Muda', hex: 'e9d5ff' },
  { id: 'mint', label: 'Mint Pastel', hex: 'a7f3d0' },
  { id: 'peach', label: 'Peach Pastel', hex: 'fed7aa' },
];

export const AVATAR_CATEGORIES = [
  { id: 'fun-emoji', label: 'Emoji' },
  { id: 'adventurer', label: 'Karakter' },
  { id: 'thumbs', label: 'Maskot' },
  { id: 'bottts', label: 'Robot' },
];

// Curated cheerful-only expression presets (no sad, crying, angry, sick/thermometer, mask, or dizzy faces)
const STYLE_CONFIG = {
  'fun-emoji': {
    collection: funEmoji,
    options: {
      eyes: [
        'cute',
        'wink',
        'wink2',
        'plain',
        'glasses',
        'closed',
        'love',
        'stars',
        'shades',
      ],
      mouth: [
        'lilSmile',
        'cute',
        'wideSmile',
        'smileTeeth',
        'smileLol',
        'tongueOut',
        'kissHeart',
      ],
    },
  },
  adventurer: {
    collection: adventurer,
    options: {
      eyes: [
        'variant01',
        'variant02',
        'variant03',
        'variant04',
        'variant14',
        'variant19',
        'variant21',
        'variant23',
        'variant26',
      ],
      eyebrows: [
        'variant02',
        'variant09',
        'variant10',
        'variant12',
        'variant13',
        'variant14',
      ],
      mouth: [
        'variant01',
        'variant02',
        'variant05',
        'variant22',
        'variant25',
        'variant26',
        'variant27',
        'variant28',
        'variant29',
        'variant30',
      ],
      features: ['blush', 'freckles'],
      featuresProbability: 65,
    },
  },
  thumbs: {
    collection: thumbs,
    options: {
      eyes: [
        'variant1W12',
        'variant1W14',
        'variant3W12',
        'variant3W14',
        'variant4W12',
        'variant4W14',
        'variant7W12',
        'variant7W14',
        'variant8W12',
        'variant8W14',
      ],
      mouth: ['variant1', 'variant2', 'variant3', 'variant4'],
      shapeColor: [
        'ff6b9d',
        '3b82f6',
        '10b981',
        'f97316',
        '8b5cf6',
        'ec4899',
        '06b6d4',
        'f59e0b',
      ],
      eyesColor: ['ffffff'],
      mouthColor: ['ffffff'],
      faceOffsetX: [-6, 6],
      faceOffsetY: [-5, 5],
      faceRotation: [-10, 10],
      shapeRotation: [-10, 10],
    },
  },
  bottts: {
    collection: bottts,
    options: {
      eyes: [
        'eva',
        'frame1',
        'frame2',
        'glow',
        'happy',
        'hearts',
        'round',
        'roundFrame01',
        'roundFrame02',
      ],
      mouth: ['smile01', 'smile02'],
      mouthProbability: 100,
      top: [
        'antenna',
        'antennaCrooked',
        'bulb01',
        'glowingBulb01',
        'glowingBulb02',
        'lights',
        'radar',
      ],
      texture: ['circuits', 'dots'],
      textureProbability: 25,
      baseColor: [
        'ff5c8a',
        '2563eb',
        '0fa968',
        'f97316',
        '7c3aed',
        '0891b2',
        'db2777',
        '4f46e5',
      ],
    },
  },
  // Backward-compatibility style with cheerful-only expressions
  'big-smile': {
    collection: bigSmile,
    options: {
      eyes: ['cheery', 'normal', 'starstruck', 'winking'],
      mouth: ['openedSmile', 'teethSmile', 'kawaii'],
      accessories: ['catEars', 'glasses', 'sailormoonCrown'],
      accessoriesProbability: 45,
    },
  },
};

export const AVATAR_STYLE_ATTRIBUTIONS = [
  {
    id: 'fun-emoji',
    category: 'Emoji',
    title: 'Fun Emoji Set',
    creator: 'Davis Uche',
    license: 'CC BY 4.0',
  },
  {
    id: 'adventurer',
    category: 'Karakter',
    title: 'Adventurer',
    creator: 'Lisa Wischofsky',
    license: 'CC BY 4.0',
  },
  {
    id: 'thumbs',
    category: 'Maskot',
    title: 'Thumbs',
    creator: 'DiceBear',
    license: 'CC0 1.0',
  },
  {
    id: 'bottts',
    category: 'Robot',
    title: 'Bottts',
    creator: 'Pablo Stanley',
    license: 'Free for personal and commercial use (bottts.com)',
  },
  {
    id: 'big-smile',
    category: 'Klasik',
    title: 'Custom Avatar (Big Smile)',
    creator: 'Ashley Seo',
    license: 'CC BY 4.0',
  },
];

function hashString(input) {
  const str = String(input || 'Taskly');
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function normalizeAvatarBgHex(bgColor) {
  if (typeof bgColor !== 'string') return '';
  const cleaned = bgColor.trim().replace(/^#/, '').toLowerCase();
  return /^[0-9a-f]{6}$/.test(cleaned) ? cleaned : '';
}

export function getDeterministicPastelHex(seed) {
  const idx = hashString(seed) % AVATAR_PASTEL_COLORS.length;
  return AVATAR_PASTEL_COLORS[idx].hex;
}

export function resolveAvatarBgHex(bgColor, seed) {
  return normalizeAvatarBgHex(bgColor) || getDeterministicPastelHex(seed);
}

export function resolveAvatarStyle(style) {
  if (style && Object.prototype.hasOwnProperty.call(STYLE_CONFIG, style)) {
    return style;
  }
  return DEFAULT_AVATAR_STYLE;
}

export function resolveAvatarCategory(style) {
  const found = AVATAR_CATEGORIES.find((cat) => cat.id === style);
  return found ? found.id : DEFAULT_AVATAR_STYLE;
}

export function generateAvatarDataUri(
  seed,
  style = DEFAULT_AVATAR_STYLE,
  bgColor = '',
) {
  const resolvedStyle = resolveAvatarStyle(style);
  const config = STYLE_CONFIG[resolvedStyle] || STYLE_CONFIG[DEFAULT_AVATAR_STYLE];
  const safeSeed = (seed && String(seed).trim()) || 'Taskly';
  const resolvedBg = resolveAvatarBgHex(bgColor, safeSeed);

  return createAvatar(config.collection, {
    ...config.options,
    seed: safeSeed,
    backgroundColor: [resolvedBg],
    size: 128,
  }).toDataUri();
}

export function generateAvatarCategoryBatch(
  categoryId = DEFAULT_AVATAR_STYLE,
  count = 12,
  batchIndex = 0,
) {
  const resolvedStyle = resolveAvatarCategory(categoryId);
  const pastelCount = AVATAR_PASTEL_COLORS.length;
  const colorOffset = (hashString(`${resolvedStyle}-${batchIndex}`) % pastelCount);

  return Array.from({ length: count }, (_, idx) => {
    const seed =
      batchIndex === 0
        ? `taskly-${resolvedStyle}-preset-${idx + 1}`
        : `taskly-${resolvedStyle}-b${batchIndex}-${idx + 1}`;
    // Spread all 6 pastel colors evenly across the 12 grid slots without adjacent duplicates
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const bgHex =
      AVATAR_PASTEL_COLORS[(col + row * 2 + colorOffset + batchIndex) % pastelCount].hex;

    return {
      seed,
      style: resolvedStyle,
      bgColor: bgHex,
      uri: generateAvatarDataUri(seed, resolvedStyle, bgHex),
    };
  });
}
