import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { THEME_STORAGE_KEY, toggleTheme } from './theme';

const [themeScript] = Object.values(
  import.meta.glob<string>('../../public/theme.js', { eager: true, query: '?raw', import: 'default' }),
);
const [indexHtml] = Object.values(
  import.meta.glob<string>('../../index.html', { eager: true, query: '?raw', import: 'default' }),
);

let root: { dataset: Record<string, string> };
let store: Map<string, string>;

function stubSystem(prefersDark: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));
}

function blockStorage() {
  const fail = () => {
    throw new Error('SecurityError');
  };
  vi.stubGlobal('localStorage', { getItem: fail, setItem: fail });
}

/** Führt public/theme.js so aus, wie es der Browser im Head tut. */
function runThemeScript() {
  new Function(themeScript)();
}

beforeEach(() => {
  root = { dataset: {} };
  store = new Map();
  vi.stubGlobal('document', { documentElement: root });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  });
  stubSystem(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Startwert (public/theme.js)', () => {
  it('startet ohne gespeicherte Wahl hell, auch wenn das System dunkel eingestellt ist', () => {
    runThemeScript();
    expect(root.dataset.theme).toBe('light');

    stubSystem(true);
    runThemeScript();
    expect(root.dataset.theme).toBe('light');
  });

  it.each(['light', 'dark'])('übernimmt die gespeicherte Wahl "%s"', (value) => {
    stubSystem(value === 'light');
    store.set(THEME_STORAGE_KEY, value);
    runThemeScript();
    expect(root.dataset.theme).toBe(value);
  });

  it.each(['blau', '', 'DARK', 'null'])('ignoriert den ungültigen gespeicherten Wert "%s"', (value) => {
    store.set(THEME_STORAGE_KEY, value);
    stubSystem(true);
    runThemeScript();
    expect(root.dataset.theme).toBe('light');
  });

  it('läuft blockierend im Head, bevor die Seite gezeichnet wird', () => {
    const head = indexHtml.slice(0, indexHtml.indexOf('</head>'));
    // Mit async, defer oder type="module" würde der falsche Modus aufblitzen.
    expect(head).toContain('<script src="/theme.js"></script>');
    expect(indexHtml).not.toMatch(/<html[^>]*data-theme/);
  });

  it('funktioniert mit gesperrtem Speicher', () => {
    blockStorage();
    stubSystem(true);
    runThemeScript();
    expect(root.dataset.theme).toBe('light');
  });
});

describe('toggleTheme', () => {
  it('wechselt hin und her und merkt sich die Wahl', () => {
    root.dataset.theme = 'light';
    expect(toggleTheme()).toBe('dark');
    expect(root.dataset.theme).toBe('dark');
    expect(store.get(THEME_STORAGE_KEY)).toBe('dark');

    expect(toggleTheme()).toBe('light');
    expect(store.get(THEME_STORAGE_KEY)).toBe('light');
  });

  it('hinterlässt einen Wert, den der nächste Seitenaufruf übernimmt', () => {
    root.dataset.theme = 'light';
    toggleTheme();
    root.dataset = {};
    runThemeScript();
    expect(root.dataset.theme).toBe('dark');
  });

  it('geht ohne Startwert von der hellen Darstellung aus', () => {
    expect(toggleTheme()).toBe('dark');
  });

  it('wechselt auch mit gesperrtem Speicher', () => {
    blockStorage();
    root.dataset.theme = 'dark';
    expect(toggleTheme()).toBe('light');
    expect(root.dataset.theme).toBe('light');
  });
});
