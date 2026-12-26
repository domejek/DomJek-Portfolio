import { describe, expect, it } from 'vitest';
import { scrollKey } from './scrollKey';

const location = (pathname: string, hash = '', key = 'default') => ({
  pathname,
  hash,
  key,
  search: '',
  state: null,
});

describe('scrollKey', () => {
  it('trennt direkt aufgerufene Seiten und Sprungmarken', () => {
    const keys = [location('/blog'), location('/'), location('/', '#about')].map(scrollKey);
    expect(new Set(keys).size).toBe(3);
  });

  it('behält innerhalb der Anwendung den Schlüssel des Verlaufseintrags', () => {
    expect(scrollKey(location('/', '#about', 'x1y2'))).toBe('x1y2');
  });
});
