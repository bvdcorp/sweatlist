// Beli-style ranking. Each list is ordered best-first and split into three
// buckets. A new item is placed with a binary search driven by "which did you
// like more?" answers, then its score comes from its position in its bucket.

export type Bucket = 'loved' | 'fine' | 'nope';
export const BUCKETS: Bucket[] = ['loved', 'fine', 'nope'];

/** Ordered best → worst inside each bucket. */
export type RankedList = Record<Bucket, string[]>;

export const emptyList = (): RankedList => ({ loved: [], fine: [], nope: [] });

/** Score band for each bucket, out of 10. */
const BANDS: Record<Bucket, { min: number; max: number }> = {
  loved: { min: 7.0, max: 10.0 },
  fine: { min: 4.0, max: 6.9 },
  nope: { min: 0.0, max: 3.9 },
};

/** Score for the item at `index` in a bucket of `size` items. Top item = band max. */
export function scoreAt(bucket: Bucket, index: number, size: number): number {
  const { min, max } = BANDS[bucket];
  if (size <= 0) return max;
  const raw = min + ((max - min) * (size - index)) / size;
  return Math.round(raw * 10) / 10;
}

export function scoreOf(list: RankedList, id: string): number | null {
  for (const b of BUCKETS) {
    const i = list[b].indexOf(id);
    if (i >= 0) return scoreAt(b, i, list[b].length);
  }
  return null;
}

export function bucketOf(list: RankedList, id: string): Bucket | null {
  for (const b of BUCKETS) if (list[b].includes(id)) return b;
  return null;
}

/** Whole list best → worst, with scores. */
export function flatten(list: RankedList): { id: string; score: number }[] {
  return BUCKETS.flatMap((b) => list[b].map((id, i) => ({ id, score: scoreAt(b, i, list[b].length) })));
}

export function removeFrom(list: RankedList, id: string): RankedList {
  return { loved: list.loved.filter((x) => x !== id), fine: list.fine.filter((x) => x !== id), nope: list.nope.filter((x) => x !== id) };
}

/** Binary-search state while comparing a new item against one bucket. */
export interface Placement {
  lo: number;
  hi: number;
  done: boolean;
}

export function startPlacement(bucketSize: number): Placement {
  return { lo: 0, hi: bucketSize, done: bucketSize === 0 };
}

/** Index of the item to compare against next. */
export function nextIndex(p: Placement): number {
  return Math.floor((p.lo + p.hi) / 2);
}

/**
 * Apply one answer. better = new item beat the one shown; tie = too close to
 * call (place right next to it); skip = stop asking and place it in the middle
 * of what's left.
 */
export function answer(p: Placement, result: 'better' | 'worse' | 'tie' | 'skip'): Placement {
  const mid = nextIndex(p);
  if (result === 'tie' || result === 'skip') {
    return { lo: mid, hi: mid, done: true };
  }
  const next = result === 'better' ? { lo: p.lo, hi: mid } : { lo: mid + 1, hi: p.hi };
  return { ...next, done: next.lo >= next.hi };
}

/** Most comparisons a bucket of this size can need. */
export function maxSteps(bucketSize: number): number {
  return bucketSize === 0 ? 0 : Math.ceil(Math.log2(bucketSize + 1));
}

export function insertAt(list: RankedList, bucket: Bucket, index: number, id: string): RankedList {
  const clean = removeFrom(list, id);
  const items = [...clean[bucket]];
  items.splice(Math.min(index, items.length), 0, id);
  return { ...clean, [bucket]: items };
}
