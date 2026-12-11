// The app's saved state: one object in memory, saved to the phone with
// AsyncStorage. Screens read it with useAppState() and change it with the
// actions below. Same pattern as Not Tonight.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { CategoryId } from '../data';
import { emptyList, insertAt, removeFrom, type Bucket, type RankedList } from '../logic/ranking';

export type Kind = 'class' | 'instructor';

export interface AppState {
  version: 1;
  name: string;
  /** Per category, the user's class list best → worst. */
  classRanks: Record<CategoryId, RankedList>;
  /** Per category, the user's instructor list best → worst. */
  instructorRanks: Record<CategoryId, RankedList>;
  /** Tags the user put on a class. */
  tags: Record<string, string[]>;
  /** When each item was last ranked (ms). */
  rankedAt: Record<string, number>;
  wantToTry: string[];
  following: string[];
  /** Has the user been through the welcome page? */
  welcomed: boolean;
}

const KEY = 'sweatlist/state/v1';

const blank = (): Record<CategoryId, RankedList> => ({
  pilates: emptyList(),
  strength: emptyList(),
  cycling: emptyList(),
  yoga: emptyList(),
  barre: emptyList(),
  boxing: emptyList(),
});

/** Starting sample so comparisons have something to compare against. */
export function seedState(): AppState {
  const classRanks = blank();
  classRanks.pilates = { loved: ['corehouse-lagree', 'pulse-reformer-flow', 'sol-tower-mat'], fine: ['bay-intro-reformer'], nope: [] };
  classRanks.yoga = { loved: ['ember-hot-sculpt'], fine: [], nope: [] };
  classRanks.cycling = { loved: ['ride-rhythm-45'], fine: ['spinbar-express'], nope: [] };
  classRanks.strength = { loved: [], fine: ['liftlab-power-hour'], nope: [] };

  const instructorRanks = blank();
  instructorRanks.pilates = { loved: ['sam', 'lea'], fine: [], nope: [] };
  instructorRanks.cycling = { loved: ['dani'], fine: [], nope: [] };
  instructorRanks.yoga = { loved: ['priya'], fine: [], nope: [] };

  const now = Date.now();
  const day = 86_400_000;
  const rankedAt: Record<string, number> = {};
  ['corehouse-lagree', 'pulse-reformer-flow', 'sol-tower-mat', 'bay-intro-reformer', 'ember-hot-sculpt', 'ride-rhythm-45', 'spinbar-express', 'liftlab-power-hour'].forEach(
    (id, i) => (rankedAt[id] = now - (i + 1) * 2 * day),
  );

  return {
    version: 1,
    name: 'Maya',
    classRanks,
    instructorRanks,
    tags: { 'pulse-reformer-flow': ['High burn', 'Great playlist'] },
    rankedAt,
    wantToTry: ['knockout-box-burn'],
    following: ['dani'],
    welcomed: false,
  };
}

let state: AppState = seedState();
let hydrated = false;
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function emit() {
  listeners.forEach((l) => l());
}

function save() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, 150);
}

function set(next: AppState) {
  state = next;
  emit();
  save();
}

export async function hydrate() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 1) state = { ...seedState(), ...parsed };
    }
  } catch {
    // Bad or missing data: keep the sample.
  }
  hydrated = true;
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state);
}

export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => hydrated);
}

export function getState(): AppState {
  return state;
}

// ---- Actions ----

export function listFor(s: AppState, kind: Kind, category: CategoryId): RankedList {
  return kind === 'class' ? s.classRanks[category] : s.instructorRanks[category];
}

/** Put an item into the user's list at a position inside a bucket. */
export function place(kind: Kind, category: CategoryId, bucket: Bucket, index: number, id: string) {
  const key = kind === 'class' ? 'classRanks' : 'instructorRanks';
  const lists = state[key];
  set({
    ...state,
    [key]: { ...lists, [category]: insertAt(lists[category], bucket, index, id) },
    rankedAt: { ...state.rankedAt, [id]: Date.now() },
    // Ranking a class you wanted to try takes it off that list.
    wantToTry: kind === 'class' ? state.wantToTry.filter((x) => x !== id) : state.wantToTry,
  });
}

/** Take an item out of a list (used before re-ranking it). */
export function unrank(kind: Kind, category: CategoryId, id: string) {
  const key = kind === 'class' ? 'classRanks' : 'instructorRanks';
  const lists = state[key];
  set({ ...state, [key]: { ...lists, [category]: removeFrom(lists[category], id) } });
}

export function toggleTag(classId: string, tag: string) {
  const current = state.tags[classId] ?? [];
  const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
  set({ ...state, tags: { ...state.tags, [classId]: next } });
}

export function toggleWant(classId: string) {
  const has = state.wantToTry.includes(classId);
  set({ ...state, wantToTry: has ? state.wantToTry.filter((x) => x !== classId) : [classId, ...state.wantToTry] });
}

export function toggleFollow(instructorId: string) {
  const has = state.following.includes(instructorId);
  set({ ...state, following: has ? state.following.filter((x) => x !== instructorId) : [...state.following, instructorId] });
}

/** Finish the welcome page: save the name and show the app. */
export function finishWelcome(name: string) {
  const trimmed = name.trim();
  set({ ...state, name: trimmed || state.name, welcomed: true });
}

/** Back to the sample rankings. Keeps the user's name and skips the welcome page. */
export function resetDemo() {
  set({ ...seedState(), name: state.name, welcomed: true });
}
