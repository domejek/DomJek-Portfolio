import { describe, expect, it } from 'vitest';
import { brandIcons } from '../data/brandIcons';
import { fallbackTechStack } from './api';
import { groupByCategory, withKnownCategories } from './techStack';

describe('groupByCategory', () => {
  it('fasst Kategorien zusammen und behält die Reihenfolge', () => {
    const groups = groupByCategory([
      { name: 'PHP', category: 'Web' },
      { name: 'MySQL', category: 'Daten' },
      { name: 'React', category: 'Web' },
    ]);
    expect(groups.map(({ category, items }) => [category, items.map(({ name }) => name)])).toEqual([
      ['Web', ['PHP', 'React']],
      ['Daten', ['MySQL']],
    ]);
  });

  it('kommt mit einer leeren Liste zurecht', () => {
    expect(groupByCategory([])).toEqual([]);
  });
});

describe('withKnownCategories', () => {
  it.each([
    ['einer leeren Liste', []],
    ['alten Kategorien', [{ name: 'Grafana', category: 'Monitoring' }, { name: 'PHP', category: 'Sprachen' }]],
  ])('nimmt bei %s die Ersatzdaten', (_, items) => {
    expect(withKnownCategories(items, fallbackTechStack)).toBe(fallbackTechStack);
  });

  it('behält Einträge mit bekannten Kategorien', () => {
    const items = [{ name: 'Rust', category: 'Web' }];
    expect(withKnownCategories(items, fallbackTechStack)).toBe(items);
  });
});

describe('Tech-Stack der Startseite', () => {
  it('hat die vier Gruppen des Entwurfs', () => {
    expect(groupByCategory(fallbackTechStack).map(({ category }) => category)).toEqual([
      'Web',
      'Daten',
      'Monitoring',
      'Betrieb und Sprachen',
    ]);
  });

  it('hat zu jedem Eintrag ein eigenes Logo', () => {
    const paths = fallbackTechStack.map(({ name }) => brandIcons[name]?.d);
    expect(paths).not.toContain(undefined);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('nennt TypeScript, aber weder Laravel noch Prometheus oder Portainer', () => {
    const names = fallbackTechStack.map(({ name }) => name).join(' ');
    expect(names).toContain('TypeScript');
    expect(names).not.toMatch(/Laravel|Prometheus|Portainer/);
  });
});
