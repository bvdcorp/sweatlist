// Mock Miami data for the v0 prototype. Every studio, instructor and friend
// here is invented. Replace with Supabase tables once there is a backend.

export type CategoryId = 'pilates' | 'strength' | 'cycling' | 'yoga' | 'barre' | 'boxing';

export interface Category {
  id: CategoryId;
  label: string;
}

export interface Studio {
  id: string;
  name: string;
  neighborhood: string;
}

export interface Instructor {
  id: string;
  name: string;
  initials: string;
  categories: CategoryId[];
  specialty: string;
  /** Average score from everyone, out of 10. */
  community: number;
  followers: number;
  rankings: number;
}

export interface SweatClass {
  id: string;
  name: string;
  studioId: string;
  category: CategoryId;
  minutes: number;
  instructorIds: string[];
  community: { score: number; count: number };
  /** Tag label -> how many people used it. */
  tags: Record<string, number>;
}

export interface Friend {
  id: string;
  name: string;
  initials: string;
}

export interface FeedItem {
  id: string;
  friendId: string;
  kind: 'ranked' | 'want';
  classId: string;
  instructorId?: string;
  score?: number;
  tags?: string[];
  hoursAgo: number;
}

export const CATEGORIES: Category[] = [
  { id: 'pilates', label: 'Pilates' },
  { id: 'strength', label: 'Strength' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'yoga', label: 'Yoga' },
  { id: 'barre', label: 'Barre' },
  { id: 'boxing', label: 'Boxing' },
];

export const TAGS = ['High burn', 'Great playlist', 'Beginner-friendly', 'Worth the price', 'Small class', 'Tough', 'Good vibes'];

export const STUDIOS: Studio[] = [
  { id: 'pulse', name: 'Pulse Pilates', neighborhood: 'Brickell' },
  { id: 'corehouse', name: 'Core House', neighborhood: 'Edgewater' },
  { id: 'sol', name: 'Studio Sol', neighborhood: 'Wynwood' },
  { id: 'baypilates', name: 'Bay Pilates Co.', neighborhood: 'Brickell' },
  { id: 'ironrose', name: 'Iron & Rose', neighborhood: 'Brickell' },
  { id: 'liftlab', name: 'Lift Lab', neighborhood: 'Midtown' },
  { id: 'ridesociety', name: 'Ride Society', neighborhood: 'Coconut Grove' },
  { id: 'spinbar', name: 'Spin Bar', neighborhood: 'Brickell' },
  { id: 'ember', name: 'Ember Yoga', neighborhood: 'Wynwood' },
  { id: 'mango', name: 'Mango Yoga', neighborhood: 'Coral Gables' },
  { id: 'bloom', name: 'Barre & Bloom', neighborhood: 'Brickell' },
  { id: 'knockout', name: 'Knockout Club', neighborhood: 'Wynwood' },
];

export const INSTRUCTORS: Instructor[] = [
  { id: 'jess', name: 'Jess M.', initials: 'JM', categories: ['pilates'], specialty: 'Reformer and Lagree', community: 9.6, followers: 1240, rankings: 412 },
  { id: 'sam', name: 'Sam T.', initials: 'ST', categories: ['pilates', 'barre'], specialty: 'Reformer and barre', community: 9.1, followers: 860, rankings: 301 },
  { id: 'lea', name: 'Lea K.', initials: 'LK', categories: ['pilates'], specialty: 'Mat and tower', community: 8.4, followers: 390, rankings: 144 },
  { id: 'dani', name: 'Dani R.', initials: 'DR', categories: ['cycling'], specialty: 'Rhythm rides', community: 9.0, followers: 1510, rankings: 520 },
  { id: 'marco', name: 'Marco V.', initials: 'MV', categories: ['cycling', 'strength'], specialty: 'Climbs and intervals', community: 8.2, followers: 610, rankings: 233 },
  { id: 'tasha', name: 'Tasha B.', initials: 'TB', categories: ['strength'], specialty: 'Lifting and HIIT', community: 9.3, followers: 980, rankings: 356 },
  { id: 'kim', name: 'Kim L.', initials: 'KL', categories: ['strength'], specialty: 'Glutes and core', community: 8.7, followers: 540, rankings: 198 },
  { id: 'priya', name: 'Priya S.', initials: 'PS', categories: ['yoga'], specialty: 'Hot and power yoga', community: 9.4, followers: 1120, rankings: 401 },
  { id: 'noah', name: 'Noah G.', initials: 'NG', categories: ['yoga'], specialty: 'Slow flow and yin', community: 8.6, followers: 450, rankings: 167 },
  { id: 'gabi', name: 'Gabi F.', initials: 'GF', categories: ['barre'], specialty: 'Cardio barre', community: 9.0, followers: 700, rankings: 260 },
  { id: 'rico', name: 'Rico D.', initials: 'RD', categories: ['boxing'], specialty: 'Boxing and bag work', community: 9.2, followers: 830, rankings: 289 },
  { id: 'ally', name: 'Ally C.', initials: 'AC', categories: ['boxing', 'strength'], specialty: 'Kickboxing cardio', community: 8.5, followers: 420, rankings: 150 },
];

export const CLASSES: SweatClass[] = [
  // Pilates
  { id: 'pulse-reformer-flow', name: 'Reformer Flow', studioId: 'pulse', category: 'pilates', minutes: 50, instructorIds: ['jess', 'sam'], community: { score: 9.0, count: 318 }, tags: { 'High burn': 84, 'Great playlist': 61, 'Beginner-friendly': 40 } },
  { id: 'pulse-sculpt-50', name: 'Sculpt Pilates 50', studioId: 'pulse', category: 'pilates', minutes: 50, instructorIds: ['jess', 'lea'], community: { score: 8.8, count: 241 }, tags: { 'High burn': 70, 'Tough': 52, 'Great playlist': 33 } },
  { id: 'corehouse-lagree', name: 'Lagree Burn', studioId: 'corehouse', category: 'pilates', minutes: 45, instructorIds: ['jess'], community: { score: 9.2, count: 205 }, tags: { 'Tough': 90, 'High burn': 88, 'Small class': 31 } },
  { id: 'sol-tower-mat', name: 'Tower and Mat', studioId: 'sol', category: 'pilates', minutes: 55, instructorIds: ['lea', 'jess'], community: { score: 8.3, count: 120 }, tags: { 'Beginner-friendly': 44, 'Small class': 39 } },
  { id: 'bay-intro-reformer', name: 'Intro Reformer', studioId: 'baypilates', category: 'pilates', minutes: 50, instructorIds: ['sam'], community: { score: 7.6, count: 96 }, tags: { 'Beginner-friendly': 70 } },
  { id: 'bay-mat-burn', name: 'Mat Burn 45', studioId: 'baypilates', category: 'pilates', minutes: 45, instructorIds: ['lea'], community: { score: 8.0, count: 88 }, tags: { 'Worth the price': 30, 'High burn': 22 } },
  // Strength
  { id: 'ironrose-full-body', name: 'Full Body Burn', studioId: 'ironrose', category: 'strength', minutes: 50, instructorIds: ['tasha'], community: { score: 9.3, count: 276 }, tags: { 'High burn': 120, 'Good vibes': 64 } },
  { id: 'liftlab-tread-floor', name: 'Tread + Floor', studioId: 'liftlab', category: 'strength', minutes: 50, instructorIds: ['marco', 'tasha'], community: { score: 9.0, count: 230 }, tags: { 'Tough': 98, 'Great playlist': 57 } },
  { id: 'ironrose-glute', name: 'Glute Sculpt', studioId: 'ironrose', category: 'strength', minutes: 45, instructorIds: ['kim'], community: { score: 8.6, count: 164 }, tags: { 'High burn': 60, 'Beginner-friendly': 21 } },
  { id: 'liftlab-power-hour', name: 'Power Hour', studioId: 'liftlab', category: 'strength', minutes: 60, instructorIds: ['marco', 'ally'], community: { score: 7.4, count: 79 }, tags: { 'Tough': 40 } },
  // Cycling
  { id: 'ride-rhythm-45', name: 'Rhythm Ride 45', studioId: 'ridesociety', category: 'cycling', minutes: 45, instructorIds: ['dani'], community: { score: 9.1, count: 402 }, tags: { 'Great playlist': 190, 'Good vibes': 150 } },
  { id: 'spinbar-throwback', name: 'Throwback Ride', studioId: 'spinbar', category: 'cycling', minutes: 45, instructorIds: ['dani', 'marco'], community: { score: 8.8, count: 210 }, tags: { 'Great playlist': 120 } },
  { id: 'ride-climb-sprint', name: 'Climb and Sprint', studioId: 'ridesociety', category: 'cycling', minutes: 50, instructorIds: ['marco'], community: { score: 8.4, count: 140 }, tags: { 'Tough': 80 } },
  { id: 'spinbar-express', name: 'Express 30', studioId: 'spinbar', category: 'cycling', minutes: 30, instructorIds: ['dani'], community: { score: 7.1, count: 66 }, tags: { 'Worth the price': 18 } },
  // Yoga
  { id: 'ember-hot-sculpt', name: 'Hot Sculpt', studioId: 'ember', category: 'yoga', minutes: 60, instructorIds: ['priya'], community: { score: 9.2, count: 330 }, tags: { 'High burn': 140, 'Good vibes': 90 } },
  { id: 'mango-power-vinyasa', name: 'Power Vinyasa', studioId: 'mango', category: 'yoga', minutes: 60, instructorIds: ['priya', 'noah'], community: { score: 8.9, count: 190 }, tags: { 'Good vibes': 70 } },
  { id: 'ember-slow-flow', name: 'Slow Flow', studioId: 'ember', category: 'yoga', minutes: 60, instructorIds: ['noah'], community: { score: 8.5, count: 110 }, tags: { 'Beginner-friendly': 66 } },
  { id: 'sol-yin-sound', name: 'Yin + Sound', studioId: 'sol', category: 'yoga', minutes: 75, instructorIds: ['noah'], community: { score: 8.0, count: 84 }, tags: { 'Good vibes': 41, 'Small class': 20 } },
  // Barre
  { id: 'bloom-cardio-barre', name: 'Cardio Barre', studioId: 'bloom', category: 'barre', minutes: 50, instructorIds: ['gabi'], community: { score: 9.0, count: 220 }, tags: { 'High burn': 90, 'Great playlist': 50 } },
  { id: 'bloom-barre-sculpt', name: 'Barre Sculpt', studioId: 'bloom', category: 'barre', minutes: 50, instructorIds: ['gabi', 'sam'], community: { score: 8.2, count: 130 }, tags: { 'Beginner-friendly': 40 } },
  { id: 'corehouse-barre-express', name: 'Barre Express', studioId: 'corehouse', category: 'barre', minutes: 30, instructorIds: ['sam'], community: { score: 7.0, count: 52 }, tags: { 'Worth the price': 12 } },
  // Boxing
  { id: 'knockout-box-burn', name: 'Box and Burn', studioId: 'knockout', category: 'boxing', minutes: 50, instructorIds: ['rico'], community: { score: 9.1, count: 260 }, tags: { 'High burn': 110, 'Tough': 95 } },
  { id: 'knockout-bag-work', name: 'Bag Work 45', studioId: 'knockout', category: 'boxing', minutes: 45, instructorIds: ['rico', 'ally'], community: { score: 8.3, count: 120 }, tags: { 'Tough': 60 } },
  { id: 'knockout-kickbox', name: 'Kickbox Cardio', studioId: 'knockout', category: 'boxing', minutes: 45, instructorIds: ['ally'], community: { score: 7.8, count: 70 }, tags: { 'Good vibes': 30 } },
];

export const FRIENDS: Friend[] = [
  { id: 'sofia', name: 'Sofia', initials: 'SR' },
  { id: 'ava', name: 'Ava', initials: 'AL' },
  { id: 'nina', name: 'Nina', initials: 'NK' },
  { id: 'leah', name: 'Leah', initials: 'LP' },
  { id: 'cami', name: 'Camila', initials: 'CM' },
];

/** Friends' scores by class (friendId -> score). Drives the friends score. */
export const FRIEND_SCORES: Record<string, Record<string, number>> = {
  'pulse-reformer-flow': { sofia: 9.4, ava: 9.6, leah: 9.1, cami: 9.5 },
  'pulse-sculpt-50': { sofia: 8.9, nina: 8.6 },
  'corehouse-lagree': { ava: 9.3, cami: 9.0 },
  'sol-tower-mat': { leah: 8.1 },
  'ride-rhythm-45': { ava: 7.8, sofia: 9.2, nina: 8.8 },
  'ember-hot-sculpt': { nina: 9.4, cami: 9.0 },
  'ironrose-full-body': { leah: 9.5, sofia: 9.0 },
  'bloom-cardio-barre': { cami: 8.8 },
  'knockout-box-burn': { ava: 9.1 },
  'mango-power-vinyasa': { leah: 8.7 },
};

export const FEED: FeedItem[] = [
  { id: 'f1', friendId: 'sofia', kind: 'ranked', classId: 'pulse-reformer-flow', instructorId: 'jess', score: 9.4, tags: ['High burn', 'Great playlist', 'Beginner-friendly'], hoursAgo: 2 },
  { id: 'f2', friendId: 'ava', kind: 'ranked', classId: 'ride-rhythm-45', instructorId: 'dani', score: 7.8, tags: ['Good vibes'], hoursAgo: 5 },
  { id: 'f3', friendId: 'nina', kind: 'want', classId: 'ember-hot-sculpt', hoursAgo: 8 },
  { id: 'f4', friendId: 'leah', kind: 'ranked', classId: 'ironrose-full-body', instructorId: 'tasha', score: 9.5, tags: ['High burn'], hoursAgo: 20 },
  { id: 'f5', friendId: 'cami', kind: 'ranked', classId: 'bloom-cardio-barre', instructorId: 'gabi', score: 8.8, tags: ['Great playlist'], hoursAgo: 26 },
];

// ---- Lookups ----

export const byId = <T extends { id: string }>(list: T[], id: string): T | undefined => list.find((x) => x.id === id);
export const getClass = (id: string) => byId(CLASSES, id);
export const getStudio = (id: string) => byId(STUDIOS, id);
export const getInstructor = (id: string) => byId(INSTRUCTORS, id);
export const getFriend = (id: string) => byId(FRIENDS, id);
export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export function friendScoreFor(classId: string): { avg: number; count: number; names: string[] } | null {
  const scores = FRIEND_SCORES[classId];
  if (!scores) return null;
  const entries = Object.entries(scores);
  if (entries.length === 0) return null;
  const avg = entries.reduce((sum, [, s]) => sum + s, 0) / entries.length;
  const names = entries.map(([fid]) => getFriend(fid)?.name ?? fid);
  return { avg: Math.round(avg * 10) / 10, count: entries.length, names };
}

/** Classes an instructor teaches, with their studios. */
export function classesForInstructor(instructorId: string): SweatClass[] {
  return CLASSES.filter((c) => c.instructorIds.includes(instructorId));
}

/** City rank of an instructor within their first category, by community score. */
export function instructorCityRank(instructorId: string): { pos: number; category: CategoryId } | null {
  const ins = getInstructor(instructorId);
  const cat = ins?.categories[0];
  if (!ins || !cat) return null;
  const peers = INSTRUCTORS.filter((i) => i.categories.includes(cat)).sort((a, b) => b.community - a.community);
  return { pos: peers.findIndex((p) => p.id === ins.id) + 1, category: cat };
}
