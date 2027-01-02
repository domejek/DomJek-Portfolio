import buchung from '../assets/projekt-buchung.webp';
import energieAnlagen from '../assets/projekt-energie-anlagen.webp';
import energieWetter from '../assets/projekt-energie-wetter.webp';
import energie from '../assets/projekt-energie.webp';
import praxis from '../assets/projekt-praxis.webp';
import type { ProjectImageKey } from '../types';

export interface ProjectImage {
  src: string;
  alt: string;
  /** Bildunterschrift auf der Projektseite, samt Datenquelle. */
  caption?: string;
  /** Die gezeigten Daten stehen unter CC BY 4.0, die Lizenz wird dann verlinkt. */
  isCcBy?: boolean;
}

/** Alle Bilder sind 1200 × 750 px groß. */
export const projectImages: Record<ProjectImageKey, ProjectImage> = {
  energie: {
    src: energie,
    alt: 'Diagramm der Stromerzeugung je Energieträger in einer Dezemberwoche',
    caption:
      'Stromerzeugung in Deutschland vom 20. bis 26. Dezember 2026. Daten: Bundesnetzagentur | SMARD.de',
    isCcBy: true,
  },
  buchung: { src: buchung, alt: 'Raumübersicht mit Beispieldaten' },
  praxis: { src: praxis, alt: 'Dashboard mit erfundenen Praxisdaten' },
};

/** Weitere Ansichten, nur auf der Projektseite. */
export const projectGallery: Partial<Record<ProjectImageKey, ProjectImage[]>> = {
  energie: [
    {
      src: energieWetter,
      alt: 'Zwei Diagramme übereinander: Windgeschwindigkeit und Strom aus Wind steigen und fallen gemeinsam',
      caption:
        'Wetter: Weht mehr Wind, steigt der Windstrom. Daten: Deutscher Wetterdienst, Einzelwerte gemittelt, und Bundesnetzagentur | SMARD.de, auf Stunden summiert',
      isCcBy: true,
    },
    {
      src: energieAnlagen,
      alt: 'Balkendiagramm der Leistung von Wind- und Solaranlagen je Bundesland mit Demo-Daten',
      caption:
        'Anlagen: Leistung von Wind und Photovoltaik je Bundesland, hier mit generierten Demo-Daten, keine echten Werte',
    },
  ],
};
