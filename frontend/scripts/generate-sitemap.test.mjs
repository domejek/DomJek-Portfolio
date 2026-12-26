import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { blogMeta } from '../src/data/blogMeta';
import { collectSitemapEntries } from './generate-sitemap.mjs';

const projects = JSON.parse(
  await readFile(new URL('../../backend/data/projects.json', import.meta.url), 'utf8'),
);
const routes = (await collectSitemapEntries()).map(({ path }) => path);

describe('collectSitemapEntries', () => {
  it('enthält genau die Projektseiten mit Slug', () => {
    // Ohne solche Einträge würde der Vergleich nichts absichern.
    expect(projects.some(({ slug }) => !slug)).toBe(true);
    expect(routes.filter((route) => route.startsWith('/projekte/')).sort()).toEqual([
      '/projekte/absences-grafana-kimai',
      '/projekte/domjek-laravelrest',
      '/projekte/domjek-portfolio',
      '/projekte/energiemarktdarstellung',
    ]);
  });

  it('enthält alle festen Seiten und Blogartikel, jede Adresse einmal', () => {
    expect(routes).toEqual(
      expect.arrayContaining([
        '/',
        '/blog',
        '/termin',
        '/impressum',
        '/datenschutz',
        ...blogMeta.map(({ slug }) => `/blog/${slug}`),
      ]),
    );
    expect(new Set(routes).size).toBe(routes.length);
  });
});
