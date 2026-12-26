import portrait200 from '../assets/portrait-200.webp';
import portrait400 from '../assets/portrait-400.webp';
import portrait600 from '../assets/portrait-600.webp';

/** Freigestelltes Porträt für die 200 px breite Darstellung im Einstieg (1x/2x/3x). */
export const portraitSrcSet = `${portrait200} 200w, ${portrait400} 400w, ${portrait600} 600w`;

/** Fallback für Browser ohne srcSet-Unterstützung. */
export const portraitFallback = portrait400;

/** Größte Variante für strukturierte Daten. */
export const portraitLarge = portrait600;
