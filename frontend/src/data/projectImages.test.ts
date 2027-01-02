import { describe, expect, it } from 'vitest';
import { projectGallery, projectImages } from './projectImages';

const energie = [projectImages.energie, ...(projectGallery.energie ?? [])];

describe('Bilder des Energiemarkt-Dashboards', () => {
  it('haben alle ein eigenes Bild, einen Alternativtext und eine Bildunterschrift', () => {
    expect(new Set(energie.map(({ src }) => src)).size).toBe(3);
    for (const { alt, caption } of energie) {
      expect(alt).toBeTruthy();
      expect(caption).toBeTruthy();
    }
  });

  it('nennen Quelle und Lizenz oder sind als Demo-Daten gekennzeichnet', () => {
    for (const { caption, isCcBy } of energie) {
      expect(caption).toMatch(isCcBy ? /Daten: .*(SMARD\.de)/ : /generierten Demo-Daten/);
    }
  });
});
