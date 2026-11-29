

export const PURPLE_ROUNDS = [
  {
    round: 1,
    mode: 'tanpa-aturan',
    title: 'TANPA ATURAN',
    subtitle: 'RACE CONDITION! Dua petinju masuk bersamaan.',
    badge: 'Ronde 1/3',
    duration: 20,
    locks: 0,
    nextLabel: 'MUTEX',
    rule: {
      cardTitle: 'Ronde 1: TANPA ATURAN',
      bullets: (duration) => [
        'Dua petinju masuk bareng → RING MELEDAK. Itu race condition.',
        'Tekan PUKUL! untuk maju ke piala di tengah.',
        'Ambil piala = +1 poin, lalu kembali ke pojok.',
        `Waktu ${duration} detik.`,
      ],
    },
  },
  {
    round: 2,
    mode: 'mutex',
    title: 'MUTEX',
    subtitle: 'Satu kunci, satu petinju di dalam ring.',
    badge: 'Ronde 2/3',
    duration: 20,
    locks: 1,
    nextLabel: 'SEMAPHORE',
    rule: {
      cardTitle: 'Ronde 2: MUTEX',
      bullets: (duration) => [
        'Cuma 1 kunci → satu petinju di dalam ring.',
        'Petinju lain menunggu di luar sampai kunci dilepas.',
        'Tekan PUKUL! untuk maju saat kunci kosong.',
        `Waktu ${duration} detik.`,
      ],
    },
  },
  {
    round: 3,
    mode: 'semaphore',
    title: 'SEMAPHORE',
    subtitle: 'Dua kunci, dua petinju boleh di dalam ring.',
    badge: 'Ronde 3/3',
    duration: 20,
    locks: 2,
    nextLabel: null,
    rule: {
      cardTitle: 'Ronde 3: SEMAPHORE',
      bullets: (duration) => [
        'Ada 2 kunci → dua petinju boleh masuk bareng.',
        'Kalau kunci penuh, petinju berikutnya menunggu.',
        'Tekan PUKUL! untuk rebut piala.',
        `Waktu ${duration} detik.`,
      ],
    },
  },
];

import { PLAYERS } from '../../config/playerColors';

export { PLAYERS };

export const initialScores = () =>
  PLAYERS.reduce((acc, p) => ({ ...acc, [p.key]: 0 }), {});

export const initialRoundMetrics = () =>
  PLAYERS.reduce((acc, p) => ({ ...acc, [p.key]: [0, 0, 0] }), {});
