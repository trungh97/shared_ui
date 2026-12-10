import { AVATAR_TINTS, getInitials, getTint } from './utils';

describe('getInitials (AC-4)', () => {
  it.each([
    ['Ann Lee', 'AL'],
    ['ann lee', 'AL'],
    ['Nguyễn Văn An', 'NA'],
    ['Đặng Thu Hà', 'ĐH'],
    ['  Ánh   Dương  ', 'ÁD'],
    ['madonna', 'M'],
    ['', ''],
    ['   ', ''],
    [null, ''],
    [undefined, ''],
  ])('%p → %p', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });

  it('composes decomposed marks before taking the letter', () => {
    // "Ánh" written as A + combining acute accent
    expect(getInitials('Ánh Le')).toBe('ÁL');
  });
});

describe('getTint (AC-5)', () => {
  it('is stable for a key', () => {
    expect(getTint('user-42')).toBe(getTint('user-42'));
  });

  it('returns one of the four tints, also for an empty key', () => {
    expect(AVATAR_TINTS).toContain(getTint(''));
  });

  it('reaches all four tints over a fixed set of ids', () => {
    const ids = Array.from({ length: 12 }, (_, i) => `user-${i + 1}`);
    expect(new Set(ids.map(getTint))).toEqual(new Set(AVATAR_TINTS));
  });

  it('handles long keys without overflowing', () => {
    const uuid = 'cf0a6f4e-1b2c-4d5e-8f90-123456789abc'.repeat(10);
    expect(AVATAR_TINTS).toContain(getTint(uuid));
  });
});
