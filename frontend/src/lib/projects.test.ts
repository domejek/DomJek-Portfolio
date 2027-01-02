import { describe, expect, it } from 'vitest';
import type { Project } from '../types';
import { fallbackProjects } from './api';
import { projectImages } from '../data/projectImages';
import {
  findProject,
  findProjectArticle,
  projectHref,
  projectTitle,
  selectHomeProjects,
  withRankedProjects,
} from './projects';

const project = (name: string, extra: Partial<Project> = {}): Project => ({
  name,
  description: '',
  technologies: [],
  ...extra,
});

const byName = (name: string) => fallbackProjects.find((entry) => entry.name === name)!;

describe('selectHomeProjects', () => {
  it('sortiert nach Rang, trennt nach Bild und lässt Projekte ohne Rang weg', () => {
    const { cards, compact } = selectHomeProjects([
      project('klein', { homeRank: 3 }),
      project('zweite Karte', { homeRank: 2, image: 'praxis' }),
      project('ohne Rang', { image: 'energie' }),
      project('erste Karte', { homeRank: 1, image: 'energie' }),
    ]);
    expect(cards.map(({ name }) => name)).toEqual(['erste Karte', 'zweite Karte']);
    expect(compact.map(({ name }) => name)).toEqual(['klein']);
  });

  it('verändert die übergebene Liste nicht', () => {
    const list = [project('b', { homeRank: 2 }), project('a', { homeRank: 1 })];
    selectHomeProjects(list);
    expect(list.map(({ name }) => name)).toEqual(['b', 'a']);
  });

  it('zeigt die Projekte des Entwurfs in dessen Reihenfolge', () => {
    const { cards, compact } = selectHomeProjects(fallbackProjects);
    expect(cards.map(projectTitle)).toEqual(['Energiemarkt-Dashboard', 'Raumbuchung', 'Praxis-Auslastung']);
    expect(compact.map(projectTitle)).toEqual([
      'Kimai in Grafana',
      'Aufgaben-API',
      'Click & Collect',
      'Quarkus-Rechner',
    ]);
  });

  it('kommt mit einer leeren Liste zurecht', () => {
    expect(selectHomeProjects([])).toEqual({ cards: [], compact: [] });
  });

  it('hat zu jeder Karte ein Bild mit Alternativtext', () => {
    for (const { image } of selectHomeProjects(fallbackProjects).cards) {
      expect(projectImages[image!]?.src).toBeTruthy();
      expect(projectImages[image!]?.alt).toBeTruthy();
    }
  });

  it('kennzeichnet die Praxis-Auslastung als nicht eingesetztes Programmierprojekt', () => {
    expect(byName('Praxis-Auslastung').description).toMatch(/^Programmierprojekt, nicht im Einsatz:/);
  });
});

describe('withRankedProjects', () => {
  it.each([
    ['einer leeren Liste', []],
    ['einer alten Antwort ohne homeRank', [project('alt', { slug: 'alt' })]],
  ])('nimmt bei %s die Ersatzdaten', (_, projects) => {
    expect(withRankedProjects(projects, fallbackProjects)).toBe(fallbackProjects);
  });

  it('behält die Projekte der API, sobald eines einen Rang hat', () => {
    const projects = [project('a'), project('b', { homeRank: 1 })];
    expect(withRankedProjects(projects, fallbackProjects)).toBe(projects);
  });
});

describe('projectHref', () => {
  it('bevorzugt die eigene Unterseite vor dem Repository', () => {
    expect(projectHref(project('a', { slug: 'a', github: 'https://github.com/a' }))).toBe('/projekte/a');
    expect(projectHref(project('b', { github: 'https://github.com/b' }))).toBe('https://github.com/b');
  });

  // Das Repository ist privat, der Link führte Besucher auf eine 404-Seite
  it('verlinkt das Energiemarkt-Dashboard nur auf die eigene Unterseite', () => {
    const energie = byName('DomJek-Energiemarktdarstellung');
    expect(projectHref(energie)).toBe('/projekte/energiemarktdarstellung');
    expect(energie.github).toBeUndefined();
  });

  it('liefert für die Praxis-Auslastung keinen Link', () => {
    expect(projectHref(byName('Praxis-Auslastung'))).toBeUndefined();
  });

  it.each([
    ['Raumbuchung', 'https://github.com/domejek/DomJek-Buchungssytem'],
    ['Click & Collect', 'https://github.com/domejek/DomJek-ShopwarePluginLearn'],
    ['Quarkus-Rechner', 'https://github.com/domejek/DomJek-QuarkusCalculator'],
  ])('verlinkt %s auf GitHub', (name, url) => {
    expect(projectHref(byName(name))).toBe(url);
  });
});

describe('findProjectArticle', () => {
  it.each([
    ['energiemarktdarstellung', 'energiemarkt-visualisierung-python-plotly'],
    ['absences-grafana-kimai', 'kimai-abwesenheiten-grafana-visualisieren'],
  ])('verbindet %s mit dem Artikel', (project, article) => {
    expect(findProject(fallbackProjects, project)).toBeDefined();
    expect(findProjectArticle(project)?.slug).toBe(article);
  });

  it('liefert sonst nichts', () => {
    expect(findProjectArticle('domjek-portfolio')).toBeUndefined();
    expect(findProjectArticle(undefined)).toBeUndefined();
  });
});

describe('findProject', () => {
  it('findet die bisherigen Projektseiten', () => {
    for (const slug of ['domjek-portfolio', 'absences-grafana-kimai', 'domjek-laravelrest', 'energiemarktdarstellung']) {
      expect(findProject(fallbackProjects, slug)?.slug).toBe(slug);
    }
  });

  it('findet keine Projekte ohne Unterseite', () => {
    expect(findProject(fallbackProjects, 'Raumbuchung')).toBeUndefined();
    expect(findProject(fallbackProjects, 'Quarkus-Rechner')).toBeUndefined();
    expect(findProject(fallbackProjects, undefined)).toBeUndefined();
  });
});
