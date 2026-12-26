import { describe, expect, it } from 'vitest';
import { getBlogPost } from './blog';
import { blogMeta, dateLine } from './blogMeta';

describe('blogMeta', () => {
  it('enthält die drei Artikel in der Reihenfolge des Entwurfs', () => {
    expect(blogMeta.map(({ slug }) => slug)).toEqual([
      'batterie-container-monitoring-grafana-influxdb',
      'energiemarkt-visualisierung-python-plotly',
      'kimai-abwesenheiten-grafana-visualisieren',
    ]);
  });

  it('passt zu den vollständigen Artikeln', () => {
    for (const meta of blogMeta) {
      expect(getBlogPost(meta.slug)?.meta).toEqual(meta);
    }
  });
});

describe('dateLine', () => {
  it('kürzt die Lesezeit für Listen', () => {
    expect(dateLine(blogMeta[1])).toBe('Mai 2026, 5 Min.');
  });
});

describe('getBlogPost', () => {
  it('liefert für unbekannte Artikel nichts', () => {
    expect(getBlogPost('gibt-es-nicht')).toBeUndefined();
  });
});
