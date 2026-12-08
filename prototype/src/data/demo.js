// Guided demo timeline (45 s). Each scene routes to a page and has cursor steps.
// `at` is absolute demo time in seconds; `sel` is a [data-demo] target.
export const DEMO_LENGTH = 45;

export const scenes = [
  {
    path: '/', start: 0, end: 7, caption: null,
    steps: [{ at: 1.5, sel: 'watch' }, { at: 5.2, sel: 'nav-circles', click: true }],
  },
  {
    path: '/circles/graphs', start: 7, end: 15,
    caption: 'The creator decides who joins. No strangers.',
    steps: [
      { at: 8.6, sel: 'approve' },
      { at: 10.2, sel: 'approve', click: true },
      { at: 12.8, sel: 'start-session' },
    ],
  },
  {
    path: '/room/live', start: 15, end: 23,
    caption: 'Each person has their own audio track, so the AI knows who spoke.',
    steps: [
      { at: 16.8, sel: 'mute' },
      { at: 17.8, sel: 'mute', click: true },
      { at: 19.2, sel: 'mute', click: true },
      { at: 20.4, sel: 'raise-hand', click: true },
      { at: 22, sel: 'end-session' },
    ],
  },
  {
    path: '/reports/course-schedule', start: 23, end: 38,
    caption: 'Code checkers test the answer. This checks the explanation.',
    steps: [{ at: 28.5, sel: 'gap-0' }, { at: 31.5, sel: 'gap-1' }, { at: 34.5, sel: 'next-up' }],
  },
  {
    path: '/impact', start: 38, end: 45, caption: null,
    steps: [{ at: 40, sel: 'stat-1' }, { at: 42.5, sel: 'stat-2' }],
  },
];
