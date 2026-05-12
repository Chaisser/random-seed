import { describe, it, expect } from 'vitest';
import {
  createRNG,
  seededRandom,
  seededInt,
  seededFloat,
  seededBool,
  seededPick,
  seededShuffle,
  seededUuid,
  seededHex,
  seededAlpha,
  seededAlphanumeric,
  seededWeighted,
  seededDate,
  seededPickMultiple,
  gaussian,
  gaussianArray,
  exponential,
  intArray,
  floatArray,
  boolArray,
  uniqueInts,
  randomColor,
  randomRgb,
  randomHsl,
  randomCoordinate,
  randomIP,
  randomDice,
  randomCoin,
  rollDice,
  rollDiceSum
} from '../src/index';

// ===== CREATE RNG =====

describe('createRNG', () => {
  it('produces deterministic output for same seed', () => {
    const a = createRNG(42);
    const b = createRNG(42);
    for (let i = 0; i < 100; i++) {
      expect(a.next()).toBe(b.next());
    }
  });

  it('produces different output for different seeds', () => {
    const a = createRNG(1);
    const b = createRNG(2);
    expect(a.next()).not.toBe(b.next());
  });

  it('accepts string seeds', () => {
    const a = createRNG('hello');
    const b = createRNG('hello');
    expect(a.next()).toBe(b.next());
  });

  it('different strings produce different sequences', () => {
    expect(createRNG('abc').next()).not.toBe(createRNG('xyz').next());
  });

  it('returns values between 0 and 1', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 1000; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('reset restores original sequence', () => {
    const rng = createRNG(42);
    const first = rng.next();
    rng.next();
    rng.next();
    rng.reset();
    expect(rng.next()).toBe(first);
  });

  it('getSeed returns the seed', () => {
    expect(createRNG(42).getSeed()).toBe(42);
  });
});

// ===== NEXT INT =====

describe('nextInt', () => {
  it('returns integers within range', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 1000; i++) {
      const v = rng.nextInt(10, 20);
      expect(v).toBeGreaterThanOrEqual(10);
      expect(v).toBeLessThanOrEqual(20);
      expect(Number.isInteger(v)).toBe(true);
    }
  });

  it('returns min when min === max', () => {
    expect(createRNG(42).nextInt(5, 5)).toBe(5);
  });
});

// ===== NEXT FLOAT =====

describe('nextFloat', () => {
  it('returns floats in default range [0, 1)', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 1000; i++) {
      const v = rng.nextFloat();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('returns floats in custom range', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 1000; i++) {
      const v = rng.nextFloat(100, 200);
      expect(v).toBeGreaterThanOrEqual(100);
      expect(v).toBeLessThanOrEqual(200);
    }
  });
});

// ===== NEXT BOOL =====

describe('nextBool', () => {
  it('returns boolean values', () => {
    const rng = createRNG(42);
    const results = new Set<boolean>();
    for (let i = 0; i < 100; i++) {
      results.add(rng.nextBool());
    }
    expect(results.has(true)).toBe(true);
    expect(results.has(false)).toBe(true);
  });

  it('always true with probability 1', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 100; i++) {
      expect(rng.nextBool(1)).toBe(true);
    }
  });

  it('always false with probability 0', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 100; i++) {
      expect(rng.nextBool(0)).toBe(false);
    }
  });
});

// ===== NEXT DATE =====

describe('nextDate', () => {
  it('returns date within range', () => {
    const rng = createRNG(42);
    const start = new Date('2024-01-01');
    const end = new Date('2024-12-31');
    for (let i = 0; i < 100; i++) {
      const d = rng.nextDate(start, end);
      expect(d.getTime()).toBeGreaterThanOrEqual(start.getTime());
      expect(d.getTime()).toBeLessThanOrEqual(end.getTime());
    }
  });
});

// ===== PICK =====

describe('pick', () => {
  it('picks an element from array', () => {
    const rng = createRNG(42);
    const arr = [1, 2, 3, 4, 5];
    for (let i = 0; i < 100; i++) {
      expect(arr).toContain(rng.pick(arr));
    }
  });
});

describe('pickMultiple', () => {
  it('picks multiple elements', () => {
    const rng = createRNG(42);
    const arr = ['a', 'b', 'c'];
    const picked = rng.pickMultiple(arr, 5);
    expect(picked).toHaveLength(5);
    for (const p of picked) {
      expect(arr).toContain(p);
    }
  });
});

// ===== SHUFFLE =====

describe('shuffle', () => {
  it('returns same elements in potentially different order', () => {
    const rng = createRNG(42);
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const shuffled = rng.shuffle(arr);
    expect(shuffled.sort((a, b) => a - b)).toEqual(arr);
  });

  it('does not mutate original array', () => {
    const rng = createRNG(42);
    const arr = [1, 2, 3];
    rng.shuffle(arr);
    expect(arr).toEqual([1, 2, 3]);
  });

  it('is deterministic for same seed', () => {
    expect(createRNG(42).shuffle([1, 2, 3, 4, 5])).toEqual(
      createRNG(42).shuffle([1, 2, 3, 4, 5])
    );
  });
});

// ===== WEIGHTED =====

describe('weighted', () => {
  it('picks from weighted items', () => {
    const rng = createRNG(42);
    const items = [
      { value: 'a', weight: 0 },
      { value: 'b', weight: 100 }
    ];
    for (let i = 0; i < 50; i++) {
      expect(rng.weighted(items)).toBe('b');
    }
  });

  it('distributes roughly according to weights', () => {
    const rng = createRNG(42);
    const items = [
      { value: 'a', weight: 1 },
      { value: 'b', weight: 3 }
    ];
    const counts = { a: 0, b: 0 };
    for (let i = 0; i < 4000; i++) {
      counts[rng.weighted(items)]++;
    }
    expect(counts.b).toBeGreaterThan(counts.a * 2);
  });
});

// ===== UUID =====

describe('uuid', () => {
  it('generates valid UUID format', () => {
    const rng = createRNG(42);
    const uuid = rng.uuid();
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('is deterministic', () => {
    expect(createRNG(42).uuid()).toBe(createRNG(42).uuid());
  });
});

// ===== HEX =====

describe('hex', () => {
  it('generates hex string of correct length', () => {
    const rng = createRNG(42);
    expect(rng.hex(4)).toHaveLength(8);
    expect(rng.hex(8)).toHaveLength(16);
    expect(rng.hex()).toHaveLength(16);
  });

  it('contains only hex characters', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 10; i++) {
      expect(rng.hex(8)).toMatch(/^[0-9a-f]+$/);
    }
  });
});

// ===== ALPHA =====

describe('alpha', () => {
  it('generates alphabetic string', () => {
    const rng = createRNG(42);
    const s = rng.alpha(20);
    expect(s).toHaveLength(20);
    expect(s).toMatch(/^[a-zA-Z]+$/);
  });
});

// ===== ALPHANUMERIC =====

describe('alphanumeric', () => {
  it('generates alphanumeric string', () => {
    const rng = createRNG(42);
    const s = rng.alphanumeric(20);
    expect(s).toHaveLength(20);
    expect(s).toMatch(/^[a-zA-Z0-9]+$/);
  });
});

// ===== QUICK HELPERS =====

describe('seeded helpers', () => {
  it('seededRandom is deterministic', () => {
    expect(seededRandom(42)).toBe(seededRandom(42));
  });

  it('seededInt is deterministic', () => {
    expect(seededInt(1, 100, 42)).toBe(seededInt(1, 100, 42));
  });

  it('seededFloat is deterministic', () => {
    expect(seededFloat(0, 10, 42)).toBe(seededFloat(0, 10, 42));
  });

  it('seededBool is deterministic', () => {
    expect(seededBool(0.5, 42)).toBe(seededBool(0.5, 42));
  });

  it('seededPick is deterministic', () => {
    expect(seededPick([1, 2, 3], 42)).toBe(seededPick([1, 2, 3], 42));
  });

  it('seededShuffle is deterministic', () => {
    expect(seededShuffle([1, 2, 3, 4, 5], 42)).toEqual(seededShuffle([1, 2, 3, 4, 5], 42));
  });

  it('seededUuid is deterministic', () => {
    expect(seededUuid(42)).toBe(seededUuid(42));
  });

  it('seededHex is deterministic', () => {
    expect(seededHex(4, 42)).toBe(seededHex(4, 42));
  });

  it('seededAlpha is deterministic', () => {
    expect(seededAlpha(10, 42)).toBe(seededAlpha(10, 42));
  });

  it('seededAlphanumeric is deterministic', () => {
    expect(seededAlphanumeric(10, 42)).toBe(seededAlphanumeric(10, 42));
  });

  it('seededWeighted is deterministic', () => {
    const items = [{ value: 'a', weight: 1 }, { value: 'b', weight: 2 }];
    expect(seededWeighted(items, 42)).toBe(seededWeighted(items, 42));
  });

  it('seededDate is deterministic', () => {
    const start = new Date('2024-01-01');
    const end = new Date('2024-12-31');
    expect(seededDate(start, end, 42)).toEqual(seededDate(start, end, 42));
  });

  it('seededPickMultiple is deterministic', () => {
    expect(seededPickMultiple([1, 2, 3], 3, 42)).toEqual(seededPickMultiple([1, 2, 3], 3, 42));
  });
});

// ===== DISTRIBUTION =====

describe('gaussian', () => {
  it('returns a number', () => {
    const rng = createRNG(42);
    const v = gaussian(0, 1, rng);
    expect(typeof v).toBe('number');
    expect(isFinite(v)).toBe(true);
  });

  it('gaussianArray returns correct count', () => {
    const rng = createRNG(42);
    const arr = gaussianArray(100, 50, 10, rng);
    expect(arr).toHaveLength(100);
  });

  it('gaussian distribution has reasonable mean', () => {
    const rng = createRNG(42);
    const arr = gaussianArray(10000, 100, 15, rng);
    const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
    expect(mean).toBeGreaterThan(95);
    expect(mean).toBeLessThan(105);
  });
});

describe('exponential', () => {
  it('returns positive numbers', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 100; i++) {
      expect(exponential(1, rng)).toBeGreaterThan(0);
    }
  });
});

// ===== ARRAY GENERATORS =====

describe('intArray', () => {
  it('generates array of correct length with values in range', () => {
    const rng = createRNG(42);
    const arr = intArray(10, 20, 50, rng);
    expect(arr).toHaveLength(50);
    for (const v of arr) {
      expect(v).toBeGreaterThanOrEqual(10);
      expect(v).toBeLessThanOrEqual(20);
    }
  });
});

describe('floatArray', () => {
  it('generates array of correct length with values in range', () => {
    const rng = createRNG(42);
    const arr = floatArray(0, 1, 50, rng);
    expect(arr).toHaveLength(50);
    for (const v of arr) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});

describe('boolArray', () => {
  it('generates array of booleans', () => {
    const rng = createRNG(42);
    const arr = boolArray(50, 0.5, rng);
    expect(arr).toHaveLength(50);
    for (const v of arr) {
      expect(typeof v).toBe('boolean');
    }
  });
});

describe('uniqueInts', () => {
  it('generates unique integers', () => {
    const rng = createRNG(42);
    const arr = uniqueInts(1, 100, 10, rng);
    expect(arr).toHaveLength(10);
    expect(new Set(arr).size).toBe(10);
  });

  it('respects available range', () => {
    const rng = createRNG(42);
    const arr = uniqueInts(1, 3, 10, rng);
    expect(arr).toHaveLength(3);
  });
});

// ===== COLOR =====

describe('randomColor', () => {
  it('generates hex color', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 10; i++) {
      expect(randomColor(rng)).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe('randomRgb', () => {
  it('generates rgb values', () => {
    const rng = createRNG(42);
    const { r, g, b } = randomRgb(rng);
    expect(r).toBeGreaterThanOrEqual(0);
    expect(r).toBeLessThanOrEqual(255);
    expect(g).toBeGreaterThanOrEqual(0);
    expect(g).toBeLessThanOrEqual(255);
    expect(b).toBeGreaterThanOrEqual(0);
    expect(b).toBeLessThanOrEqual(255);
  });
});

describe('randomHsl', () => {
  it('generates hsl values', () => {
    const rng = createRNG(42);
    const { h, s, l } = randomHsl(rng);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThanOrEqual(360);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
    expect(l).toBeGreaterThanOrEqual(0);
    expect(l).toBeLessThanOrEqual(100);
  });
});

// ===== COORDINATES =====

describe('randomCoordinate', () => {
  it('generates coordinates within bounds', () => {
    const rng = createRNG(42);
    const coord = randomCoordinate([40, 42], [-74, -72], rng);
    expect(coord.lat).toBeGreaterThanOrEqual(40);
    expect(coord.lat).toBeLessThanOrEqual(42);
    expect(coord.lng).toBeGreaterThanOrEqual(-74);
    expect(coord.lng).toBeLessThanOrEqual(-72);
  });
});

describe('randomIP', () => {
  it('generates valid IP format', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 10; i++) {
      expect(randomIP(rng)).toMatch(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/);
    }
  });
});

// ===== DICE =====

describe('randomDice', () => {
  it('rolls between 1 and sides', () => {
    const rng = createRNG(42);
    for (let i = 0; i < 100; i++) {
      const roll = randomDice(6, rng);
      expect(roll).toBeGreaterThanOrEqual(1);
      expect(roll).toBeLessThanOrEqual(6);
    }
  });
});

describe('randomCoin', () => {
  it('returns heads or tails', () => {
    const rng = createRNG(42);
    const results = new Set<string>();
    for (let i = 0; i < 100; i++) {
      results.add(randomCoin(rng));
    }
    expect(results.has('heads')).toBe(true);
    expect(results.has('tails')).toBe(true);
  });
});

describe('rollDice', () => {
  it('rolls correct number of dice', () => {
    const rng = createRNG(42);
    const rolls = rollDice(3, 6, rng);
    expect(rolls).toHaveLength(3);
    for (const r of rolls) {
      expect(r).toBeGreaterThanOrEqual(1);
      expect(r).toBeLessThanOrEqual(6);
    }
  });
});

describe('rollDiceSum', () => {
  it('returns sum of rolls', () => {
    const rng = createRNG(42);
    const sum = rollDiceSum(2, 6, rng);
    expect(sum).toBeGreaterThanOrEqual(2);
    expect(sum).toBeLessThanOrEqual(12);
  });

  it('sum matches individual rolls', () => {
    const rng = createRNG(42);
    const sum = rollDiceSum(3, 6, rng);
    rng.reset();
    const rolls = rollDice(3, 6, rng);
    expect(sum).toBe(rolls.reduce((a, b) => a + b, 0));
  });
});

// ===== DETERMINISM =====

describe('determinism across full session', () => {
  it('same seed produces identical session', () => {
    const a = createRNG(12345);
    const b = createRNG(12345);

    expect(a.nextInt(1, 100)).toBe(b.nextInt(1, 100));
    expect(a.nextFloat()).toBe(b.nextFloat());
    expect(a.nextBool()).toBe(b.nextBool());
    expect(a.pick(['x', 'y', 'z'])).toBe(b.pick(['x', 'y', 'z']));
    expect(a.uuid()).toBe(b.uuid());
    expect(a.shuffle([1, 2, 3, 4, 5])).toEqual(b.shuffle([1, 2, 3, 4, 5]));
    expect(a.hex(4)).toBe(b.hex(4));
    expect(a.alpha(10)).toBe(b.alpha(10));
    expect(a.alphanumeric(10)).toBe(b.alphanumeric(10));
  });
});
