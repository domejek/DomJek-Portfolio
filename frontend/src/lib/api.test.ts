import { afterEach, describe, expect, it, vi } from 'vitest';
import { fallbackProjects, fallbackTechStack, fetchProjects, fetchTechStack } from './api';

// Glob statt Import: So bleibt der Typecheck auch ohne `backend/` möglich (frontend/Dockerfile).
const backendData = import.meta.glob<unknown>('../../../backend/data/*.json', {
  eager: true,
  import: 'default',
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Fallback-Daten', () => {
  it('gleichen den Projekten der API', () => {
    expect(fallbackProjects).toEqual(backendData['../../../backend/data/projects.json']);
  });

  it('gleichen dem Tech-Stack der API', () => {
    expect(fallbackTechStack).toEqual(backendData['../../../backend/data/tech-stack.json']);
  });

  it('enthalten keine Kompetenzpunkte und kein agentic-working', () => {
    const json = JSON.stringify([fallbackProjects, fallbackTechStack]);
    expect(json).not.toContain('"level"');
    expect(json).not.toMatch(/agentic/i);
    expect(json).not.toContain('aFFR');
  });
});

describe.each([
  { name: 'fetchProjects', load: fetchProjects, path: '/api/projects?v=2', key: 'projects' },
  { name: 'fetchTechStack', load: fetchTechStack, path: '/api/tech-stack?v=2', key: 'techStack' },
])('$name', ({ load, path, key }) => {
  const respondWith = (body: unknown) => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => body });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };

  it('gibt die Antwort der API weiter', async () => {
    const body = { success: true, [key]: [], count: 0 };
    const fetchMock = respondWith(body);
    await expect(load()).resolves.toEqual(body);
    expect(fetchMock).toHaveBeenCalledWith(path);
  });

  it('meldet einen Fehlerstatus als Fehler', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 503, statusText: 'Service Unavailable' }),
    );
    await expect(load()).rejects.toThrow('503');
  });

  it('meldet einen Netzwerkfehler als Fehler', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(load()).rejects.toThrow('Failed to fetch');
  });

  // Nur ein Fehler führt in den Komponenten zu den Fallback-Daten. Eine durchgereichte Antwort ohne
  // Liste lässt die ganze Seite beim Rendern abstürzen.
  it.each([
    ['ohne Liste', { success: true }],
    ['mit success: false', { success: false, error: 'kaputt' }],
    ['mit Liste, aber success: false', { success: false, [key]: [] }],
    ['mit Objekt statt Liste', { success: true, [key]: {} }],
    ['mit null', null],
  ])('meldet eine Antwort %s als Fehler', async (_, body) => {
    respondWith(body);
    await expect(load()).rejects.toThrow();
  });
});
