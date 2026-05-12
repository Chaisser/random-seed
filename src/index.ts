// ===== TYPES =====

export type SeededRNG = {
  next(): number;
  nextInt(min: number, max: number): number;
  nextFloat(min?: number, max?: number): number;
  nextBool(probability?: number): boolean;
  nextDate(start: Date, end: Date): Date;
  pick<T>(array: T[]): T;
  pickMultiple<T>(array: T[], count: number): T[];
  shuffle<T>(array: T[]): T[];
  weighted<T>(items: Array<{ value: T; weight: number }>): T;
  uuid(): string;
  hex(bytes?: number): string;
  alpha(length: number): string;
  alphanumeric(length: number): string;
  reset(): void;
  getSeed(): number;
  getState(): number;
  setState(state: number): void;
};

// ===== MULBERRY32 ENGINE =====

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ===== HASH SEED =====

function hashSeed(seed: string | number): number {
  if (typeof seed === 'number') return seed >>> 0;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

// ===== CREATE RNG =====

export function createRNG(seed: string | number = Date.now()): SeededRNG {
  let initialSeed = hashSeed(seed);
  let rng = mulberry32(initialSeed);

  const api: SeededRNG = {
    next(): number {
      return rng();
    },

    nextInt(min: number, max: number): number {
      return Math.floor(rng() * (max - min + 1)) + min;
    },

    nextFloat(min: number = 0, max: number = 1): number {
      return rng() * (max - min) + min;
    },

    nextBool(probability: number = 0.5): boolean {
      return rng() < probability;
    },

    nextDate(start: Date, end: Date): Date {
      const ms = api.nextFloat(start.getTime(), end.getTime());
      return new Date(ms);
    },

    pick<T>(array: T[]): T {
      return array[api.nextInt(0, array.length - 1)];
    },

    pickMultiple<T>(array: T[], count: number): T[] {
      const result: T[] = [];
      for (let i = 0; i < count; i++) {
        result.push(array[api.nextInt(0, array.length - 1)]);
      }
      return result;
    },

    shuffle<T>(array: T[]): T[] {
      const result = [...array];
      for (let i = result.length - 1; i > 0; i--) {
        const j = api.nextInt(0, i);
        [result[i], result[j]] = [result[j], result[i]];
      }
      return result;
    },

    weighted<T>(items: Array<{ value: T; weight: number }>): T {
      const total = items.reduce((sum, item) => sum + item.weight, 0);
      let roll = rng() * total;
      for (const item of items) {
        roll -= item.weight;
        if (roll <= 0) return item.value;
      }
      return items[items.length - 1].value;
    },

    uuid(): string {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = api.nextInt(0, 15);
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },

    hex(bytes: number = 8): string {
      const chars = '0123456789abcdef';
      let result = '';
      for (let i = 0; i < bytes * 2; i++) {
        result += chars[api.nextInt(0, 15)];
      }
      return result;
    },

    alpha(length: number): string {
      const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars[api.nextInt(0, chars.length - 1)];
      }
      return result;
    },

    alphanumeric(length: number): string {
      const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars[api.nextInt(0, chars.length - 1)];
      }
      return result;
    },

    reset(): void {
      rng = mulberry32(initialSeed);
    },

    getSeed(): number {
      return initialSeed;
    },

    getState(): number {
      throw new Error('State inspection not supported with this engine');
    },

    setState(_state: number): void {
      throw new Error('State restoration not supported with this engine');
    }
  };

  return api;
}

// ===== QUICK HELPERS =====

export function seededRandom(seed: string | number = Date.now()): number {
  return createRNG(seed).next();
}

export function seededInt(min: number, max: number, seed: string | number = Date.now()): number {
  return createRNG(seed).nextInt(min, max);
}

export function seededFloat(min: number = 0, max: number = 1, seed: string | number = Date.now()): number {
  return createRNG(seed).nextFloat(min, max);
}

export function seededBool(probability: number = 0.5, seed: string | number = Date.now()): boolean {
  return createRNG(seed).nextBool(probability);
}

export function seededPick<T>(array: T[], seed: string | number = Date.now()): T {
  return createRNG(seed).pick(array);
}

export function seededShuffle<T>(array: T[], seed: string | number = Date.now()): T[] {
  return createRNG(seed).shuffle(array);
}

export function seededUuid(seed: string | number = Date.now()): string {
  return createRNG(seed).uuid();
}

export function seededHex(bytes: number = 8, seed: string | number = Date.now()): string {
  return createRNG(seed).hex(bytes);
}

export function seededAlpha(length: number, seed: string | number = Date.now()): string {
  return createRNG(seed).alpha(length);
}

export function seededAlphanumeric(length: number, seed: string | number = Date.now()): string {
  return createRNG(seed).alphanumeric(length);
}

export function seededWeighted<T>(items: Array<{ value: T; weight: number }>, seed: string | number = Date.now()): T {
  return createRNG(seed).weighted(items);
}

export function seededDate(start: Date, end: Date, seed: string | number = Date.now()): Date {
  return createRNG(seed).nextDate(start, end);
}

export function seededPickMultiple<T>(array: T[], count: number, seed: string | number = Date.now()): T[] {
  return createRNG(seed).pickMultiple(array, count);
}

// ===== DISTRIBUTION =====

export function gaussian(mean: number = 0, stdDev: number = 1, rng: SeededRNG = createRNG()): number {
  const u1 = rng.next();
  const u2 = rng.next();
  const z = Math.sqrt(-2 * Math.log(u1 || 1e-10)) * Math.cos(2 * Math.PI * u2);
  return z * stdDev + mean;
}

export function gaussianArray(count: number, mean: number = 0, stdDev: number = 1, rng: SeededRNG = createRNG()): number[] {
  const result: number[] = [];
  for (let i = 0; i < count; i++) {
    result.push(gaussian(mean, stdDev, rng));
  }
  return result;
}

export function exponential(lambda: number = 1, rng: SeededRNG = createRNG()): number {
  return -Math.log(rng.next() || 1e-10) / lambda;
}

// ===== RANGE GENERATORS =====

export function intArray(min: number, max: number, count: number, rng: SeededRNG = createRNG()): number[] {
  const result: number[] = [];
  for (let i = 0; i < count; i++) {
    result.push(rng.nextInt(min, max));
  }
  return result;
}

export function floatArray(min: number, max: number, count: number, rng: SeededRNG = createRNG()): number[] {
  const result: number[] = [];
  for (let i = 0; i < count; i++) {
    result.push(rng.nextFloat(min, max));
  }
  return result;
}

export function boolArray(count: number, probability: number = 0.5, rng: SeededRNG = createRNG()): boolean[] {
  const result: boolean[] = [];
  for (let i = 0; i < count; i++) {
    result.push(rng.nextBool(probability));
  }
  return result;
}

export function uniqueInts(min: number, max: number, count: number, rng: SeededRNG = createRNG()): number[] {
  const available = [];
  for (let i = min; i <= max; i++) available.push(i);
  const shuffled = rng.shuffle(available);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// ===== COLOR =====

export function randomColor(rng: SeededRNG = createRNG()): string {
  const r = rng.nextInt(0, 255);
  const g = rng.nextInt(0, 255);
  const b = rng.nextInt(0, 255);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function randomRgb(rng: SeededRNG = createRNG()): { r: number; g: number; b: number } {
  return { r: rng.nextInt(0, 255), g: rng.nextInt(0, 255), b: rng.nextInt(0, 255) };
}

export function randomHsl(rng: SeededRNG = createRNG()): { h: number; s: number; l: number } {
  return { h: rng.nextInt(0, 360), s: rng.nextInt(0, 100), l: rng.nextInt(0, 100) };
}

// ===== COORDINATES =====

export function randomCoordinate(lat: [number, number], lng: [number, number], rng: SeededRNG = createRNG()): { lat: number; lng: number } {
  return { lat: rng.nextFloat(lat[0], lat[1]), lng: rng.nextFloat(lng[0], lng[1]) };
}

export function randomIP(rng: SeededRNG = createRNG()): string {
  return `${rng.nextInt(1, 255)}.${rng.nextInt(0, 255)}.${rng.nextInt(0, 255)}.${rng.nextInt(1, 254)}`;
}

// ===== NO-ARG FACTORIES =====

export function randomDice(sides: number = 6, rng: SeededRNG = createRNG()): number {
  return rng.nextInt(1, sides);
}

export function randomCoin(rng: SeededRNG = createRNG()): 'heads' | 'tails' {
  return rng.nextBool() ? 'heads' : 'tails';
}

export function rollDice(count: number, sides: number, rng: SeededRNG = createRNG()): number[] {
  const result: number[] = [];
  for (let i = 0; i < count; i++) {
    result.push(rng.nextInt(1, sides));
  }
  return result;
}

export function rollDiceSum(count: number, sides: number, rng: SeededRNG = createRNG()): number {
  return rollDice(count, sides, rng).reduce((sum, v) => sum + v, 0);
}
