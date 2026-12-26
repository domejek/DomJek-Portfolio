import buchung from '../assets/projekt-buchung.webp';
import energie from '../assets/projekt-energie.webp';
import praxis from '../assets/projekt-praxis.webp';
import type { ProjectImageKey } from '../types';

/** Alle Bilder sind 1200 × 750 px groß. */
export const projectImages: Record<ProjectImageKey, { src: string; alt: string }> = {
  energie: { src: energie, alt: 'Dashboard mit Regelenergie einer Woche' },
  buchung: { src: buchung, alt: 'Raumübersicht mit Beispieldaten' },
  praxis: { src: praxis, alt: 'Dashboard mit erfundenen Praxisdaten' },
};
