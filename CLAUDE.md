# Sweatlist — Build Spec v0 (CLAUDE.md)

Start each session from the current milestone. Newest decisions first; they override the spec below.

## Decisions log

- **2026-12-11 · v0 prototype built (cloud session).** Expo SDK 58 + Expo Router + TypeScript strict, mirroring `bvdcorp/not-tonight`. Mock Miami data, no backend. `npm install`, `EXPO_OFFLINE=1 npx expo install --fix`, `npx tsc --noEmit` (0 errors) and `npx expo export --platform ios` (bundles) pass. Not yet opened on a phone.
- **Runs in Expo Go.** No native modules beyond what Expo Go ships (unlike Not Tonight's Screen Time library), so no dev build or Apple approval is needed to try it. Keep it that way until TestFlight.
- **Cloud sessions can't reach `api.expo.dev`** (network allowlist), so `expo install` needs `EXPO_OFFLINE=1` and `eas update` can't run from here yet. Open question: publish via an EAS workflow from expo.dev, or allow Expo's hosts for the session.
- **Fonts:** Nunito 600/700/800/900 imported per weight (`@expo-google-fonts/nunito/600SemiBold` etc.) so only four files ship. Icons: Ionicons from `@expo/vector-icons`.
- **Bundle ID:** `com.brettvandam.sweatlist` (permanent once uploaded to App Store Connect).
- **Separate product from Not Tonight**, same owner and same build approach.

## Product summary

Sweatlist is Beli for workout classes. You rank every class and instructor you take against each other, scores are out of 10, and your friends' rankings tell you what to book next.

- **Who it's for:** mostly women 22–39 who take boutique fitness classes 2–4 times a week. Miami first.
- **Look:** pink and white, friendly, rounded. Score bubbles like Beli.
- **Model:** ranking is always free and unlimited. Sweatlist Plus (Annual $34.99, Monthly $4.99 — to test; 3-day trial) sells instructor alerts, taste match, travel mode, advanced filters and deep stats. Later: studio and instructor plans (claimed profiles, analytics), booking referrals. Money never changes a score.
- **Growth:** shareable recap card for creator/UGC content.
- **Design reference:** the Sweatlist app mockup canvas (8 screens) and the "Sweatlist — App Concept" doc, both in Brett's Claude artifacts.

## Design tokens (`src/theme.ts`)

| Token | Value | Use |
|---|---|---|
| primary | #C2255C | buttons, high scores, active tab |
| deep | #A51D4E | pink text on blush |
| blush | #FFF1F6 | soft cards, chips |
| border | #F6D9E4 | dividers, outlines |
| soft | #F7A8C4 | mid scores, avatars |
| ink / mute | #2B1A22 / #7A5C68 | text |

Score bubble: primary for 8.5+, soft for 6–8.4, grey below 6. Touch targets 44px+.

## Ranking (`src/logic/ranking.ts`)

- Each list (per category, separately for classes and instructors) is ordered best-first and split into buckets: Loved it (7.0–10.0), It was fine (4.0–6.9), Not for me (0.0–3.9).
- A new item is placed by binary search inside its bucket using "which did you like more?" answers (at most ⌈log2(n+1)⌉ questions). "Too close to call" and "Skip" place it at the current midpoint.
- Score = band min + (band range × (n − index) / n), one decimal. Top of a bucket = band max.
- Classes are only compared within the same category.

## Code map

| Path | What |
|---|---|
| `app/(tabs)/` | Home (`index`), Discover, Want to try (`saved`), You; custom tab bar with the center + button |
| `app/rank.tsx` | Rank flow: pick → bucket → compare → `/score`. `?kind=class|instructor&id=` skips the pick step |
| `app/score.tsx` | Score out of 10, position, neighbors, tags, "Now rank [instructor]" |
| `app/class/[id].tsx`, `app/instructor/[id].tsx` | Detail pages |
| `app/recap.tsx`, `app/plus.tsx` | Share card; Plus paywall (UI only) |
| `src/data.ts` | Mock studios, instructors, classes, friends, feed (all invented) |
| `src/state/store.ts` | One state object in AsyncStorage, seeded with sample rankings; `resetDemo()` |
| `src/logic/selectors.ts` | Scores, positions, stats, recap helpers |
| `src/copy.ts` | All user-facing copy |
| `src/ui.tsx`, `src/theme.ts` | Shared components and tokens |

## Milestones

- [x] **M1 · Clickable prototype.** All 8 mockup screens, real ranking that updates lists, Home stats, recap and You. Mock data, local storage.
- [ ] **M1 check:** open in Expo Go on Brett's iPhone, rank a class, see it on You and Home.
- [ ] **M2 · Accounts and shared data.** Supabase auth + tables (users, studios, instructors, classes, rankings, follows); friends' and community scores computed from real rankings.
- [ ] **M3 · Real Miami data.** Studio and class entry by users and claimed studio profiles; check-in verification before ranking.
- [ ] **M4 · Plus.** RevenueCat paywall (3-day trial), instructor alerts (push), taste match.
- [ ] **M5 · TestFlight.** EAS build once Apple enrollment is done.

## Open questions

- Solo or partnership with the friend who started the idea? Entity (Van Dam Companies or new LLC)?
- Which two categories launch first in Miami?
- Instructor visibility policy: what's public vs private (no public low rankings of named people).
- Trademark/domain/handles for "Sweatlist".

## How to work with Brett

- Not a professional developer; Windows PC + iPhone; no Mac, no Node or Git installed locally. Work in cloud sessions; never suggest Xcode.
- One milestone at a time, each ending with something he can open on his iPhone and a short test checklist.
- Explain anything he must do himself (expo.dev, Apple, Supabase dashboards) as numbered clicks.
- Ask before adding a paid service or a dependency outside this spec.
- Commit after each working step.

## Conventions

- TypeScript strict; Expo Router; functional components.
- All user-facing copy in `src/copy.ts`.
- Secrets in EAS environment variables, never in the repo.
- No real studio, instructor or person names in mock data.
