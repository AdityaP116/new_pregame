export const SCENE_COUNT = 6;

export const STORY_SCENES = [
  { id: 'scene-01', startProgress: 0 / 15, endProgress: 1 / 15, aliases: ['hero', 'enter'] },
  { id: 'scene-02', startProgress: 1 / 15, endProgress: 2 / 15, aliases: ['prize', 'grand-prize'] },
  { id: 'scene-03', startProgress: 2 / 15, endProgress: 6 / 15, aliases: ['manifesto', 'what-is-pregame', 'the-world'] },
  { id: 'scene-04', startProgress: 6 / 15, endProgress: 9 / 15, aliases: ['how-it-works', 'mechanics'] },
  { id: 'scene-05', startProgress: 9 / 15, endProgress: 13 / 15, aliases: ['dares', 'challenges'] },
  { id: 'scene-06', startProgress: 13 / 15, endProgress: 15 / 15, aliases: ['apply', 'enter-pregame'] },
] as const;

export const MOBILE_TARGETS = [
  0 / 15,
  1 / 15,
  2 / 15,
  3 / 15,
  4 / 15,
  5 / 15,
  6 / 15,
  9 / 15 + 0.18 * (4 / 15),
  13 / 15,
] as const;

export const DESKTOP_TARGETS = [
  0 / 15,
  1 / 15 + 0.88 * (1 / 15),
  2 / 15 + 0.31 * (4 / 15),
  2 / 15 + 0.405 * (4 / 15),
  2 / 15 + 0.505 * (4 / 15),
  2 / 15 + 0.605 * (4 / 15),
  2 / 15 + 0.705 * (4 / 15),
  2 / 15 + 0.805 * (4 / 15),
  2 / 15 + 0.905 * (4 / 15),
  6 / 15,
  6 / 15 + 0.85 * (3 / 15),
  6 / 15 + 0.48 * (3 / 15),
  6 / 15 + 0.12 * (3 / 15),
  9 / 15,
  9 / 15 + 0.18 * (4 / 15),
  9 / 15 + 0.55 * (4 / 15),
  9 / 15 + 0.92 * (4 / 15),
  13 / 15,
  14 / 15,
] as const;