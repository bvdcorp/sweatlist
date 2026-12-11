// Read-only helpers that combine the user's saved lists with the mock data.
import { CATEGORIES, CLASSES, getClass, getInstructor, type CategoryId } from '../data';
import type { AppState, Kind } from '../state/store';
import { flatten, scoreOf } from './ranking';

export function categoryOf(kind: Kind, id: string): CategoryId | null {
  if (kind === 'class') return getClass(id)?.category ?? null;
  return getInstructor(id)?.categories[0] ?? null;
}

/** The user's score for an item, searching every category it could be in. */
export function myScore(s: AppState, kind: Kind, id: string): number | null {
  const lists = kind === 'class' ? s.classRanks : s.instructorRanks;
  for (const c of CATEGORIES) {
    const sc = scoreOf(lists[c.id], id);
    if (sc !== null) return sc;
  }
  return null;
}

/** Position (1-based) and total in the user's list for that category. */
export function myPosition(s: AppState, kind: Kind, category: CategoryId, id: string) {
  const lists = kind === 'class' ? s.classRanks : s.instructorRanks;
  const flat = flatten(lists[category]);
  return { pos: flat.findIndex((x) => x.id === id) + 1, total: flat.length, flat };
}

/** Every class the user has ranked, best score first. */
export function allRankedClasses(s: AppState) {
  return CATEGORIES.flatMap((c) => flatten(s.classRanks[c.id]).map((x) => ({ ...x, category: c.id }))).sort(
    (a, b) => b.score - a.score,
  );
}

export function homeStats(s: AppState) {
  const ranked = allRankedClasses(s);
  const studios = new Set(ranked.map((r) => getClass(r.id)?.studioId).filter(Boolean));
  return { classes: ranked.length, studios: studios.size, top: ranked[0]?.score ?? null };
}

/** Favorite instructor = the top of whichever instructor list scores highest. */
export function favoriteInstructor(s: AppState) {
  const all = CATEGORIES.flatMap((c) => flatten(s.instructorRanks[c.id]));
  all.sort((a, b) => b.score - a.score);
  const top = all[0];
  return top ? { instructor: getInstructor(top.id), score: top.score } : null;
}

/** Category the user has ranked the most classes in. */
export function topCategory(s: AppState): CategoryId | null {
  let best: CategoryId | null = null;
  let bestN = 0;
  for (const c of CATEGORIES) {
    const l = s.classRanks[c.id];
    const n = l.loved.length + l.fine.length + l.nope.length;
    if (n > bestN) {
      best = c.id;
      bestN = n;
    }
  }
  return best;
}

export const RECAP_TITLES: Record<CategoryId, string> = {
  pilates: 'Certified reformer girlie',
  strength: 'Lift heavy, look cute',
  cycling: 'Rhythm ride royalty',
  yoga: 'Hot yoga main character',
  barre: 'Barre bestie',
  boxing: 'Knockout energy',
};

/** Classes in a category, by community score. */
export function topClasses(category: CategoryId) {
  return CLASSES.filter((c) => c.category === category).sort((a, b) => b.community.score - a.community.score);
}
