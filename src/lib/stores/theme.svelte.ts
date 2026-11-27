import { browser } from '$app/env';

export const THEMES = ['sunset', 'minimal', 'nationalist'] as const;
export type Theme = (typeof THEMES)[number];

const STORAGE_KEY = 'cs-theme';
const MODE_KEY     = 'cs-mode';
const DEFAULT_THEME: Theme = 'sunset';

function isTheme(v: unknown): v is Theme {
  return typeof v === 'string' && (THEMES as readonly string[]).includes(v);
}

function readThemeFromDom(): Theme {
  if (!browser) return DEFAULT_THEME;
  const v = document.documentElement.dataset.theme;
  return isTheme(v) ? v : DEFAULT_THEME;
}

/* -------------------------------------------------------------------------- */
/*  State                                                                      */
/* -------------------------------------------------------------------------- */

let currentTheme = $state<Theme>(readThemeFromDom());
let currentMode  = $state<'light' | 'dark'>(
  browser && document.documentElement.classList.contains('dark') ? 'dark' : 'light'
);

/* -------------------------------------------------------------------------- */
/*  Low-level DOM writes (no animation)                                        */
/* -------------------------------------------------------------------------- */

function applyThemeDom(next: Theme) {
  currentTheme = next;
  if (!browser) return;
  document.documentElement.dataset.theme = next;
  localStorage.setItem(STORAGE_KEY, next);
}

function applyModeDom(next: 'light' | 'dark') {
  currentMode = next;
  if (!browser) return;
  document.documentElement.classList.toggle('dark', next === 'dark');
  localStorage.setItem(MODE_KEY, next);
}

/* -------------------------------------------------------------------------- */
/*  Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const theme = {
  /* ---- reactive getters ---- */
  get value(): Theme { return currentTheme; },
  get mode(): 'light' | 'dark' { return currentMode; },

  /* ---- instant set (used by pre-paint sync, cross-tab, etc.) ---- */
  set(next: Theme) {
    if (!isTheme(next)) return;
    applyThemeDom(next);
  },

  /* ---- animated theme switch (diagonal wipe) ---- */
  async setWithWipe(next: Theme) {
    if (!isTheme(next) || next === currentTheme) return;

    if (!browser || !document.startViewTransition) {
      applyThemeDom(next);
      return;
    }

    const transition = document.startViewTransition(() => applyThemeDom(next));
    await transition.ready;

    document.documentElement.animate(
      [
        { clipPath: diagonalWipeClip(0),   offset: 0,    easing: 'cubic-bezier(.2, .6, .3, 1)' },
        { clipPath: diagonalWipeClip(0.2), offset: 0.2,  easing: 'cubic-bezier(.4, 0, .6, 1)' },
        { clipPath: diagonalWipeClip(0.7), offset: 0.7,  easing: 'cubic-bezier(.4, 0, .3, 1)' },
        { clipPath: diagonalWipeClip(1),   offset: 1 }
      ],
      {
        duration: 3200,
        // easing: 'cubic-bezier(.4, 0, .2, 1)',
        pseudoElement: '::view-transition-new(root)'
      }
    );
  },

  /* ---- animated mode toggle (circular reveal from click point) ---- */
  async toggleMode(e: MouseEvent) {
    const next = currentMode === 'dark' ? 'light' : 'dark';

    if (!browser || !document.startViewTransition) {
      applyModeDom(next);
      return;
    }

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      applyModeDom(next);
      return;
    }

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width  / 2;
    const y = rect.top  + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, innerWidth  - x),
      Math.max(y, innerHeight - y)
    );

    const transition = document.startViewTransition(() => applyModeDom(next));
    await transition.ready;

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`
        ]
      },
      {
        duration: 450,
        easing: 'cubic-bezier(.2, .7, .3, 1)',
        pseudoElement: '::view-transition-new(root)'
      }
    );
  },

  /* ---- sync from localStorage/DOM after hydration (belt & suspenders) ---- */
  syncFromStorage() {
    if (!browser) return;
    const stored = localStorage.getItem(STORAGE_KEY);
    const next = isTheme(stored) ? stored : readThemeFromDom();
    if (next !== currentTheme) applyThemeDom(next);

    const storedMode = localStorage.getItem(MODE_KEY);
    const mode = storedMode === 'dark' || storedMode === 'light'
      ? storedMode
      : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (mode !== currentMode) applyModeDom(mode);
  }
};

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function diagonalWipeClip(progress: number, slopePct = 25, marginPct = 100) {
  const xTop    = -marginPct + progress * (100 + 2 * marginPct);
  const xBottom = xTop + slopePct;
  return `polygon(${xTop}% 0%, ${xBottom}% 100%, -${marginPct + 100}% 100%, -${marginPct + 100}% 0%)`;
}

/* -------------------------------------------------------------------------- */
/*  Cross-tab sync                                                             */
/* -------------------------------------------------------------------------- */

if (browser) {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && isTheme(e.newValue)) applyThemeDom(e.newValue);
    if (e.key === MODE_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
      applyModeDom(e.newValue);
    }
  });
}
