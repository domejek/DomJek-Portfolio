/**
 * Simulierter Tag eines Batterie-Containers für den Abschnitt „Vom Messwert zum
 * Dashboard“. Alle Werte sind berechnet, es sind keine Daten echter Anlagen.
 */

export interface Measurement {
  /** Ladezustand in Prozent. */
  soc: number;
  /** Leistung in kW, positiv beim Laden, negativ beim Entladen. */
  power: number;
  /** Temperatur in °C. */
  temperature: number;
  /** Netzfrequenz in Hz. */
  frequency: number;
}

/** Ein Wert alle 5 Minuten. */
export const SAMPLE_COUNT = 288;
export const SAMPLES_PER_HOUR = 12;
/** Ausgangszustand des Reglers: 13:00 Uhr. */
export const INITIAL_INDEX = 156;

const SAMPLE_INTERVAL_MS = 5 * 60 * 1000;
/** 12.05.2026, 00:00 Uhr in Deutschland (UTC+2). */
const DAY_START = Date.UTC(2026, 4, 12, -2);
const CAPACITY_KWH = 2000;
/** Bis zu dieser Leistung gilt der Container als in Ruhe. */
const IDLE_POWER_KW = 8;

const step = (hour: number, center: number) => 1 / (1 + Math.exp(-(hour - center) / 0.12));
const block = (hour: number, from: number, to: number) => step(hour, from) - step(hour, to);
const noise = (index: number, seed: number) =>
  Math.sin(index * 0.31 + seed) * 0.5 +
  Math.sin(index * 0.127 + seed * 2.3) * 0.7 +
  Math.sin(index * 0.71 + seed * 1.7) * 0.3;

const round = (value: number, digits: number) => Number(value.toFixed(digits));

export function simulateDay(): Measurement[] {
  let soc = 35;
  let temperature = 22;

  return Array.from({ length: SAMPLE_COUNT }, (_, index) => {
    const hour = index / SAMPLES_PER_HOUR;
    const plan =
      150 * block(hour, 1, 5) -
      255 * block(hour, 6.5, 9) +
      285 * block(hour, 11, 15) -
      330 * block(hour, 17.5, 21);
    // `|| 0` macht aus -0 eine normale Null, sonst erschiene „−0 kW“.
    const power = Math.round(plan * (1 + 0.05 * noise(index, 1)) + 4 * noise(index, 4)) || 0;

    soc += (power / SAMPLES_PER_HOUR / CAPACITY_KWH) * 100;
    temperature += (22 + Math.abs(power) / 42 - temperature) * 0.035;

    return {
      soc: round(soc, 1),
      power,
      temperature: round(temperature, 1),
      frequency: round(50 + 0.013 * noise(index, 2.2), 3),
    };
  });
}

export function clampIndex(index: number): number {
  return Math.max(0, Math.min(SAMPLE_COUNT - 1, Math.round(index)));
}

export function formatTime(index: number): string {
  const hours = Math.floor(index / SAMPLES_PER_HOUR);
  const minutes = (index % SAMPLES_PER_HOUR) * 5;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Zeitstempel in Millisekunden, wie ihn Telegraf im MQTT-Payload erwartet. */
export function timestampAt(index: number): number {
  return DAY_START + index * SAMPLE_INTERVAL_MS;
}

/** Deutsche Schreibweise mit fester Stellenzahl und echtem Minuszeichen. */
export function formatNumber(value: number, digits: number): string {
  return value
    .toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    .replace('-', '−');
}

/** Ganzzahl als vorzeichenloses 16-Bit-Register (Zweierkomplement). */
export function toRegister(value: number): number {
  return value & 0xffff;
}

export function chargeState(power: number): 'lädt' | 'entlädt' | 'in Ruhe' {
  if (power > IDLE_POWER_KW) return 'lädt';
  if (power < -IDLE_POWER_KW) return 'entlädt';
  return 'in Ruhe';
}

/** Zustand samt Leistung, z. B. „entlädt mit 330 kW“. */
export function describeState(power: number): string {
  const state = chargeState(power);
  return state === 'in Ruhe' ? state : `${state} mit ${formatNumber(Math.abs(power), 0)} kW`;
}

/** Zeichenfläche der Diagramme in SVG-Einheiten. */
export const CHART = { width: 460, height: 170, left: 54, right: 8, top: 12, bottom: 26 };

const PLOT_WIDTH = CHART.width - CHART.left - CHART.right;
const PLOT_HEIGHT = CHART.height - CHART.top - CHART.bottom;

export function chartX(index: number): number {
  return CHART.left + (PLOT_WIDTH * index) / (SAMPLE_COUNT - 1);
}

export function chartY(value: number, min: number, max: number): number {
  return CHART.top + PLOT_HEIGHT * (1 - (value - min) / (max - min));
}

/** Messpunkt unter dem Zeiger; `fraction` ist die Position von 0 (links) bis 1 im Diagramm. */
/** Fingerbewegung in px, ab der ein waagerechtes Ziehen vom Scrollen unterschieden wird. */
const DRAG_THRESHOLD = 8;

export function isHorizontalDrag(deltaX: number, deltaY: number): boolean {
  return Math.abs(deltaX) >= DRAG_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY);
}

export function indexAtFraction(fraction: number): number {
  return clampIndex(((fraction * CHART.width - CHART.left) / PLOT_WIDTH) * (SAMPLE_COUNT - 1));
}
