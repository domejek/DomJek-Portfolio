const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/**
 * Hält nach einem Direktaufruf wie /#about das Ziel unter der Kopfzeile. Die nachgeladene Schrift
 * ändert Zeilenumbrüche und damit die Höhe darüber, der Browser scrollt dann an die alte Stelle.
 * Endet mit der ersten Eingabe. Nach Neuladen und Zurück gilt die gemerkte Scrollposition.
 */
export function keepHashTargetAligned(hash: string): () => void {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (!hash || entry?.type !== 'navigate') return () => {};

  let isActive = true;
  const scrollToTarget = () => {
    if (isActive) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  };
  // Der erste Sprung beendet ein laufendes weiches Scrollen. Der zweite gleicht aus, dass der
  // Browser die Position beim Umbruch zusätzlich selbst verschiebt (Scroll Anchoring).
  const align = () => {
    scrollToTarget();
    requestAnimationFrame(() => requestAnimationFrame(scrollToTarget));
  };
  const stop = () => {
    isActive = false;
    document.fonts.removeEventListener('loadingdone', align);
    USER_EVENTS.forEach((name) => window.removeEventListener(name, stop));
  };

  document.fonts.addEventListener('loadingdone', align);
  void document.fonts.ready.then(align);
  USER_EVENTS.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  return stop;
}
