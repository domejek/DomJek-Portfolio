import { describe, expect, it } from 'vitest';
import {
  CHART,
  chargeState,
  chartX,
  chartY,
  clampIndex,
  describeState,
  formatNumber,
  formatTime,
  indexAtFraction,
  INITIAL_INDEX,
  isHorizontalDrag,
  SAMPLE_COUNT,
  simulateDay,
  timestampAt,
  toRegister,
} from './messwerte';

const day = simulateDay();

describe('simulateDay', () => {
  it('liefert 288 Werte und bei jedem Aufruf dieselben', () => {
    expect(day).toHaveLength(SAMPLE_COUNT);
    expect(simulateDay()).toEqual(day);
  });

  it('zeigt um 13:00 Uhr die Werte aus dem Entwurf', () => {
    expect(formatTime(INITIAL_INDEX)).toBe('13:00');
    expect(day[INITIAL_INDEX]).toEqual({ soc: 62, power: 274, temperature: 26.8, frequency: 50.003 });
  });

  it('zeigt um 19:15 Uhr die Werte aus dem Entwurf', () => {
    expect(formatTime(231)).toBe('19:15');
    expect(day[231]).toEqual({ soc: 60.2, power: -330, temperature: 27.1, frequency: 49.991 });
  });

  it('hat am ersten und letzten Reglerwert vollständige Messwerte in Ruhe', () => {
    for (const index of [0, SAMPLE_COUNT - 1]) {
      expect(Object.values(day[index]).every(Number.isFinite)).toBe(true);
      expect(describeState(day[index].power)).toBe('in Ruhe');
    }
    expect(day[0].soc).toBe(35);
  });

  it('bleibt in den Grenzen der Diagramme und kennt keine negative Null', () => {
    for (const { soc, power, temperature, frequency } of day) {
      expect(soc).toBeGreaterThanOrEqual(0);
      expect(soc).toBeLessThanOrEqual(100);
      expect(Math.abs(power)).toBeLessThanOrEqual(400);
      expect(temperature).toBeGreaterThanOrEqual(20);
      expect(temperature).toBeLessThanOrEqual(32);
      expect(frequency).toBeGreaterThanOrEqual(49.96);
      expect(frequency).toBeLessThanOrEqual(50.04);
      expect(Object.is(power, -0)).toBe(false);
    }
  });
});

describe('Formatierung', () => {
  it('rechnet Messpunkte in Uhrzeiten um', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(1)).toBe('00:05');
    expect(formatTime(287)).toBe('23:55');
  });

  it('schreibt Zahlen deutsch und mit echtem Minuszeichen', () => {
    expect(formatNumber(62, 1)).toBe('62,0');
    expect(formatNumber(-330, 0)).toBe('−330');
    expect(formatNumber(50.003, 3)).toBe('50,003');
  });

  it('zählt den Zeitstempel ab Mitternacht deutscher Zeit in 5-Minuten-Schritten', () => {
    expect(new Date(timestampAt(0)).toISOString()).toBe('2026-05-11T22:00:00.000Z');
    expect(timestampAt(1) - timestampAt(0)).toBe(300_000);
  });
});

describe('toRegister', () => {
  it('lässt positive Werte unverändert', () => {
    expect(toRegister(0)).toBe(0);
    expect(toRegister(274)).toBe(274);
  });

  it('bildet negative Werte als 16-Bit-Zweierkomplement ab', () => {
    expect(toRegister(-1)).toBe(65535);
    expect(toRegister(-330)).toBe(65206);
    expect(toRegister(-32768)).toBe(32768);
  });

  it('lässt sich für jeden Messpunkt verlustfrei zurücklesen', () => {
    for (const { power, frequency } of day) {
      const powerRegister = toRegister(power);
      expect(new Int16Array([powerRegister])[0]).toBe(power);
      expect(powerRegister).toBeGreaterThanOrEqual(0);
      expect(toRegister(Math.round(frequency * 1000)) / 1000).toBe(frequency);
    }
  });
});

describe('Ladezustand', () => {
  it('unterscheidet Laden, Entladen und Ruhe', () => {
    expect(chargeState(9)).toBe('lädt');
    expect(chargeState(-9)).toBe('entlädt');
    expect(chargeState(8)).toBe('in Ruhe');
    expect(chargeState(-8)).toBe('in Ruhe');
  });

  it('nennt die Leistung nur außerhalb der Ruhe', () => {
    expect(describeState(274)).toBe('lädt mit 274 kW');
    expect(describeState(-330)).toBe('entlädt mit 330 kW');
    expect(describeState(3)).toBe('in Ruhe');
  });
});

describe('Zeigerposition', () => {
  it('begrenzt den Messpunkt auf den Tag', () => {
    expect(clampIndex(-5)).toBe(0);
    expect(clampIndex(999)).toBe(SAMPLE_COUNT - 1);
    expect(clampIndex(12.4)).toBe(12);
  });

  it('findet zu jeder x-Position den gezeichneten Messpunkt', () => {
    for (const index of [0, 1, INITIAL_INDEX, 287]) {
      expect(indexAtFraction(chartX(index) / CHART.width)).toBe(index);
    }
    expect(indexAtFraction(0)).toBe(0);
    expect(indexAtFraction(1)).toBe(SAMPLE_COUNT - 1);
    // Zeiger außerhalb des Diagramms, z. B. beim Ziehen per Touch.
    expect(indexAtFraction(-0.5)).toBe(0);
    expect(indexAtFraction(1.5)).toBe(SAMPLE_COUNT - 1);
  });

  it('legt Minimum und Maximum an den Rand der Zeichenfläche', () => {
    expect(chartY(0, 0, 100)).toBe(CHART.height - CHART.bottom);
    expect(chartY(100, 0, 100)).toBe(CHART.top);
  });
});

describe('isHorizontalDrag', () => {
  it.each([
    ['waagerechtes Ziehen', -20, 5, true],
    ['senkrechtes Wischen', 6, 60, false],
    ['schräges Wischen nach unten', 12, 20, false],
    ['Zittern beim Tippen', 3, 1, false],
  ])('%s', (_, deltaX, deltaY, expected) => {
    expect(isHorizontalDrag(deltaX, deltaY)).toBe(expected);
  });
});
