import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepHashTargetAligned } from './hashTarget';

const scrollIntoView = vi.fn();
let fonts: EventTarget & { ready: Promise<void> };

function stubPage(navigationType: string) {
  fonts = Object.assign(new EventTarget(), { ready: Promise.resolve() });
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => callback());
  vi.stubGlobal('document', {
    fonts,
    getElementById: (id: string) => (id === 'about' ? { scrollIntoView } : null),
  });
  vi.stubGlobal('performance', { getEntriesByType: () => [{ type: navigationType }] });
}

beforeEach(() => {
  scrollIntoView.mockClear();
  stubPage('navigate');
});
afterEach(() => vi.unstubAllGlobals());

describe('keepHashTargetAligned', () => {
  it('richtet das Ziel aus, sobald Schriften geladen sind', async () => {
    keepHashTargetAligned('#about');
    await fonts.ready;
    fonts.dispatchEvent(new Event('loadingdone'));
    expect(scrollIntoView).toHaveBeenCalledTimes(4);
  });

  it('greift nach einer Eingabe nicht mehr ein', async () => {
    keepHashTargetAligned('#about');
    window.dispatchEvent(new Event('wheel'));
    await fonts.ready;
    fonts.dispatchEvent(new Event('loadingdone'));
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it.each(['reload', 'back_forward'])('lässt bei %s die gemerkte Position stehen', async (type) => {
    stubPage(type);
    keepHashTargetAligned('#about');
    await fonts.ready;
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('kommt ohne oder mit unbekannter Sprungmarke zurecht', async () => {
    keepHashTargetAligned('');
    keepHashTargetAligned('#gibt-es-nicht');
    await fonts.ready;
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
