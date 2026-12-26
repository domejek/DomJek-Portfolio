export type Theme = 'light' | 'dark';

/** Muss zum Schlüssel in public/theme.js passen, das den Startwert setzt. */
export const THEME_STORAGE_KEY = 'theme';

/** Wechselt den Farbmodus der Seite und merkt sich die Wahl. */
export function toggleTheme(): Theme {
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark';

  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Speicher gesperrt oder voll: Die Wahl gilt dann nur bis zum Neuladen.
  }
  return next;
}
