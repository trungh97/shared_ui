import { AvatarTint } from './types';

export const AVATAR_TINTS: readonly AvatarTint[] = [
  'brand',
  'amber',
  'green',
  'rose',
];

/**
 * Up to two initials: the first letter of the first and of the last word, uppercased.
 * Marks are kept ("Đặng Thu Hà" → "ĐH"). An empty or missing name gives ''.
 */
export const getInitials = (name?: string | null): string => {
  const words = (name ?? '')
    .normalize('NFC')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';

  const firstLetter = (word: string) => Array.from(word)[0] ?? '';
  const first = firstLetter(words[0]);
  const last = words.length > 1 ? firstLetter(words[words.length - 1]) : '';
  return (first + last).toUpperCase();
};

/** A stable tint for a key (a user or group id): the same key always gets the same tint. */
export const getTint = (key: string): AvatarTint => {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) | 0;
  }
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
};
