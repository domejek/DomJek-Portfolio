// Setzt den Farbmodus vor dem ersten Zeichnen, damit nichts aufblitzt.
// Eigene Datei, weil die CSP (script-src 'self') Inline-Skripte verbietet.
// Der Schlüssel muss zu THEME_STORAGE_KEY in src/lib/theme.ts passen.
(function () {
  var theme = null;
  try {
    theme = localStorage.getItem('theme');
  } catch {
    // Speicher gesperrt: helle Darstellung verwenden.
  }
  // Standard ist hell, unabhängig von der Systemeinstellung.
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
})();
