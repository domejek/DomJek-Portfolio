import { memo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  CHART,
  chargeState,
  chartX,
  chartY,
  describeState,
  formatNumber,
  formatTime,
  indexAtFraction,
  INITIAL_INDEX,
  isHorizontalDrag,
  SAMPLE_COUNT,
  SAMPLES_PER_HOUR,
  simulateDay,
  timestampAt,
  toRegister,
  type Measurement,
} from '../../lib/messwerte';

const day = simulateDay();

interface Series {
  key: keyof Measurement;
  label: string;
  unit: string;
  /** Nachkommastellen der Werte. */
  digits: number;
  min: number;
  max: number;
  ticks: number[];
  tickDigits: number;
}

const seriesList: Series[] = [
  { key: 'soc', label: 'Ladezustand', unit: '%', digits: 1, min: 0, max: 100, ticks: [0, 50, 100], tickDigits: 0 },
  { key: 'power', label: 'Leistung', unit: 'kW', digits: 0, min: -400, max: 400, ticks: [-400, 0, 400], tickDigits: 0 },
  { key: 'temperature', label: 'Temperatur', unit: '°C', digits: 1, min: 20, max: 32, ticks: [20, 26, 32], tickDigits: 0 },
  { key: 'frequency', label: 'Netzfrequenz', unit: 'Hz', digits: 3, min: 49.96, max: 50.04, ticks: [49.96, 50, 50.04], tickDigits: 2 },
];

const PLOT_RIGHT = CHART.width - CHART.right;
const PLOT_BOTTOM = CHART.height - CHART.bottom;

/** Achsen und Verlauf ändern sich beim Ziehen nicht und werden nur einmal gerendert. */
const ChartBackground = memo(function ChartBackground({ series }: { series: Series }) {
  const y = (value: number) => chartY(value, series.min, series.max);
  const line = day
    .map((measurement, index) => `${chartX(index).toFixed(1)} ${y(measurement[series.key]).toFixed(1)}`)
    .join('L');
  const isPower = series.key === 'power';
  const base = isPower ? y(0) : PLOT_BOTTOM;

  return (
    <>
      {series.ticks.map((tick) => (
        <g key={tick}>
          <line className="stroke-grid" x1={CHART.left} x2={PLOT_RIGHT} y1={y(tick)} y2={y(tick)} />
          <text x={CHART.left - 8} y={y(tick) + 4} textAnchor="end">
            {formatNumber(tick, series.tickDigits)}
          </text>
        </g>
      ))}
      {[0, 6, 12, 18, 24].map((hour) => (
        <text
          key={hour}
          x={CHART.left + ((PLOT_RIGHT - CHART.left) * hour) / 24}
          y={CHART.height - 6}
          textAnchor={hour === 0 ? 'start' : hour === 24 ? 'end' : 'middle'}
        >
          {hour === 24 ? '24 Uhr' : hour}
        </text>
      ))}
      {/* Die Achse der Netzfrequenz beginnt nicht bei null, eine Fläche wäre dort irreführend. */}
      {series.key !== 'frequency' && (
        <path
          className="fill-primary opacity-[.12]"
          d={`M${chartX(0)} ${base}L${line}L${chartX(SAMPLE_COUNT - 1)} ${base}Z`}
        />
      )}
      <path className="fill-none stroke-primary stroke-2" strokeLinejoin="round" d={`M${line}`} />
      {isPower && (
        <>
          <text x={CHART.left + 6} y={CHART.top + 12}>
            lädt
          </text>
          <text x={CHART.left + 6} y={PLOT_BOTTOM - 6}>
            entlädt
          </text>
        </>
      )}
    </>
  );
});

interface ChartProps {
  series: Series;
  index: number;
  onSelect: (index: number) => void;
}

function Chart({ series, index, onSelect }: ChartProps) {
  const value = day[index][series.key];
  const x = chartX(index);

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const isDragging = useRef(false);

  const selectAt = (event: MouseEvent<SVGSVGElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    onSelect(indexAtFraction((event.clientX - left) / width));
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    touchStart.current = { x: event.clientX, y: event.clientY };
    isDragging.current = event.pointerType === 'mouse';
  };

  // Die Maus wählt schon beim Überfahren. Mit dem Finger zählt nur waagerechtes Ziehen,
  // senkrechtes Wischen scrollt die Seite. Ein Tippen kommt als Klick an.
  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const start = touchStart.current;
    if (event.pointerType !== 'mouse' && !isDragging.current) {
      if (!start || !isHorizontalDrag(event.clientX - start.x, event.clientY - start.y)) return;
      isDragging.current = true;
    }
    selectAt(event);
  };

  return (
    <figure className="min-w-0">
      <figcaption className="flex items-baseline justify-between text-base">
        <span>{series.label}</span>
        <b className="text-[22px] tabular-nums">
          {formatNumber(value, series.digits)} {series.unit}
        </b>
      </figcaption>
      <svg
        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
        role="img"
        aria-label={`${series.label} über einen simulierten Tag`}
        className="chart h-auto w-full cursor-crosshair touch-pan-y"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onClick={selectAt}
      >
        <ChartBackground series={series} />
        <line className="stroke-muted" x1={x} x2={x} y1={CHART.top} y2={PLOT_BOTTOM} />
        <circle
          className="fill-primary stroke-panel stroke-2"
          r={5}
          cx={x}
          cy={chartY(value, series.min, series.max)}
        />
      </svg>
    </figure>
  );
}

function Station({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-panel px-6 py-[22px]">
      <h3 className="mb-1 text-[21px]">{title}</h3>
      <p className="mb-3.5 text-base leading-normal">{text}</p>
      {children}
    </div>
  );
}

const sourceClass = 'block font-mono text-[13.5px] leading-normal font-semibold text-primary';
const codeClass =
  'mt-1.5 font-mono text-[13.5px] leading-[1.65] wrap-anywhere whitespace-pre-wrap [&_b]:text-primary';

const HourlyTable = memo(function HourlyTable() {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th scope="col">Uhrzeit</th>
          {seriesList.map(({ key, label, unit }) => (
            <th key={key} scope="col">
              {label} ({unit})
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: 24 }, (_, hour) => {
          const index = hour * SAMPLES_PER_HOUR;
          return (
            <tr key={hour}>
              <td>{formatTime(index)}</td>
              {seriesList.map(({ key, digits }) => (
                <td key={key}>{formatNumber(day[index][key], digits)}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
});

export function Messwerte() {
  const [index, setIndex] = useState(INITIAL_INDEX);
  const { soc, power, temperature, frequency } = day[index];
  const time = formatTime(index);
  const timestamp = timestampAt(index);

  return (
    <section id="messwerte" className="section bg-tint">
      <div className="wrap">
        <h2 className="section-title text-center">Vom Messwert zum Dashboard</h2>
        <p className="section-intro">
          Ladezustand, Temperatur, Leistung und Netzfrequenz: Bei Upside Consulting habe ich solche Messwerte
          von Batterie-Containern an über 30 Standorten ins Dashboard gebracht. Ziehen Sie den Regler durch
          den Tag und sehen Sie zu, was dabei passiert.
        </p>

        <div className="mb-[26px] grid gap-2">
          <p className="text-[21px]">
            <span className="font-[750] tabular-nums">{time} Uhr</span> {describeState(power)}
          </p>
          <input
            type="range"
            min={0}
            max={SAMPLE_COUNT - 1}
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
            aria-label="Uhrzeit im simulierten Tag"
            aria-valuetext={`${time} Uhr, ${chargeState(power)}, Ladezustand ${formatNumber(soc, 1)} Prozent`}
            className="h-7 w-full cursor-pointer accent-primary"
          />
        </div>

        <div className="grid gap-[22px] lg:grid-cols-[1fr_1fr_1.35fr]">
          <Station title="MQTT" text="Das Batteriemanagement meldet Ladezustand und Temperatur.">
            <code className={sourceClass}>battery/beispiel-01/metrics</code>
            <pre className={codeClass}>
              {`{\n  "timestamp": ${timestamp},\n  "soc": `}
              <b>{soc.toFixed(1)}</b>
              {`,\n  "temperature": `}
              <b>{temperature.toFixed(1)}</b>
              {'\n}'}
            </pre>
          </Station>

          <Station title="Modbus" text="Telegraf liest die Register des Wechselrichters direkt aus.">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Messwert</th>
                  <th scope="col">Register</th>
                  <th scope="col">Ergebnis</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Leistung</td>
                  <td>{toRegister(power)}</td>
                  <td>
                    <b>{formatNumber(power, 0)} kW</b>
                  </td>
                </tr>
                <tr>
                  <td>Frequenz</td>
                  <td>{toRegister(Math.round(frequency * 1000))}</td>
                  <td>
                    <b>{formatNumber(frequency, 3)} Hz</b>
                  </td>
                </tr>
              </tbody>
            </table>
          </Station>

          <Station title="InfluxDB" text="Telegraf schreibt beides als Zeitreihe in die Datenbank.">
            <code className={sourceClass}>bucket: battery_monitoring</code>
            <pre className={codeClass}>
              {'mqtt_consumer,topic=battery/beispiel-01/metrics\n  soc='}
              <b>{soc.toFixed(1)}</b>
              {',temperature='}
              <b>{temperature.toFixed(1)}</b>
              {` ${timestamp}\n\nmodbus,name=wechselrichter\n  power=`}
              <b>{power}</b>
              {',frequency='}
              <b>{frequency.toFixed(3)}</b>
              {` ${timestamp}`}
            </pre>
          </Station>
        </div>

        <div className="mt-[22px] rounded-lg border border-line bg-panel px-7 py-[26px]">
          <h3 className="mb-[18px] text-[21px]">Grafana zeigt den Verlauf</h3>
          <div className="grid gap-x-[34px] gap-y-[26px] sm:grid-cols-2">
            {seriesList.map((series) => (
              <Chart key={series.key} series={series} index={index} onSelect={setIndex} />
            ))}
          </div>
        </div>

        <p className="mt-[22px] text-[15px] text-muted">
          Simulierte Beispielwerte, keine Daten echter Anlagen.{' '}
          <Link to="/blog/batterie-container-monitoring-grafana-influxdb" className="link">
            Den Aufbau im Blog nachlesen
          </Link>
        </p>
        <details className="mt-2 text-[15px]">
          <summary className="cursor-pointer">Werte als Tabelle</summary>
          <div
            role="region"
            aria-label="Simulierte Werte je Stunde"
            tabIndex={0}
            className="mt-2.5 max-h-80 overflow-auto"
          >
            <HourlyTable />
          </div>
        </details>
      </div>
    </section>
  );
}
