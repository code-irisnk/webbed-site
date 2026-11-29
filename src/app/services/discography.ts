export interface Release {
  slug: string;
  title: string;
  date: string;
  tracks: number;
}

export const BANDCAMP_URL = 'https://nkrichronos.bandcamp.com';

// Hand-picked
export const ALBUMS: Release[] = [
  { slug: 'iris-nkrichronos-scoteca-6', title: 'Iris Nkrichronos @ SCOTECA 6', date: '2026-09-07', tracks: 8 },
  { slug: 'i-deserve-that', title: '(i deserve that)', date: '2026-08-01', tracks: 7 },
  { slug: 'burning-rome', title: 'Burning Rome', date: '2026-05-31', tracks: 24 },
  { slug: 'evilart-ep2', title: 'evilart *ep2', date: '2025-08-24', tracks: 3 },
  { slug: 'interim', title: 'interim', date: '2025-03-28', tracks: 16 },
  { slug: 'a-night-out-on-sympan', title: 'A night out on SYMPAN', date: '2023-08-29', tracks: 12 },
  { slug: '10k-cats', title: '10k cats', date: '2023-08-12', tracks: 10 },
];

export const TRACKS: Release[] = [
  { slug: 'they-just-stare', title: 'they just stare', date: '2025-12-01', tracks: 1 },
  { slug: 'pray', title: 'PRAY!', date: '2025-11-17', tracks: 1 },
  { slug: 'zoloft-and-wine', title: 'zoloft and wine', date: '2025-05-13', tracks: 1 },
  { slug: 'unmastered-angel-2', title: 'Unmastered Angel', date: '2023-09-19', tracks: 1 },
];
