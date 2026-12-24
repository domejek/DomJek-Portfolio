import { useEffect, useRef, useState } from 'react';
import { personal } from '../../data/personal';
import { fetchSlots } from '../../lib/booking';
import type { SlotsByDate } from '../../types';
import { Icon } from '../ui/Icons';

/** So viele Monate ab heute lassen sich durchblättern (Buchungsfenster: 60 Tage). */
const MAX_MONTH_OFFSET = 2;
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

const monthFormat = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' });
const dayFormat = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const timeFormat = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

interface SlotPickerProps {
  duration: number;
  timeZone: string;
  selected: string | null;
  onSelect: (start: string | null) => void;
  /** Erhöhen, um die freien Zeiten neu zu laden (z. B. nach einem Konflikt). */
  reloadKey: number;
}

interface LoadResult {
  key: string;
  /** `null`, wenn das Laden fehlgeschlagen ist. */
  slots: SlotsByDate | null;
}

function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function SlotPicker({ duration, timeZone, selected, onSelect, reloadKey }: SlotPickerProps) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [result, setResult] = useState<LoadResult | null>(null);
  const isFirstLoad = useRef(true);

  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const daysInMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  const leadingBlanks = (monthStart.getDay() + 6) % 7;

  const key = `${monthOffset}|${duration}|${timeZone}|${reloadKey}`;
  const isLoading = result?.key !== key;
  const slots = isLoading ? {} : (result.slots ?? {});
  const hasFailed = !isLoading && result.slots === null;
  const isEmpty = !isLoading && !hasFailed && Object.keys(slots).length === 0;
  const times = (selectedDate && slots[selectedDate]) || [];

  useEffect(() => {
    const controller = new AbortController();
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + monthOffset + 1, 1);

    fetchSlots(
      {
        start: monthOffset === 0 ? now : firstDay,
        end: new Date(nextMonth.getTime() - 1000),
        timeZone,
        duration,
      },
      controller.signal,
    )
      .then((loaded) => {
        // Am Monatsende ist der aktuelle Monat oft leer: einmalig weiterblättern.
        const skipMonth = isFirstLoad.current && Object.keys(loaded).length === 0;
        isFirstLoad.current = false;
        if (skipMonth) setMonthOffset(1);
        else setResult({ key, slots: loaded });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key, slots: null });
      });

    return () => controller.abort();
  }, [key, monthOffset, duration, timeZone]);

  const changeMonth = (step: number) => {
    setMonthOffset((offset) => offset + step);
    setSelectedDate(null);
    onSelect(null);
  };

  const navButtonClass =
    'flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-navy transition-colors hover:border-primary hover:text-primary disabled:cursor-default disabled:opacity-35 disabled:hover:border-slate-200 disabled:hover:text-navy';

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_240px]" aria-busy={isLoading}>
      <div>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            aria-label="Vorheriger Monat"
            disabled={monthOffset === 0}
            onClick={() => changeMonth(-1)}
            className={navButtonClass}
          >
            <Icon name="chevron-right" width={16} height={16} className="rotate-180" />
          </button>
          <p className="font-display text-lg font-semibold text-navy" aria-live="polite">
            {monthFormat.format(monthStart)}
          </p>
          <button
            type="button"
            aria-label="Nächster Monat"
            disabled={monthOffset === MAX_MONTH_OFFSET}
            onClick={() => changeMonth(1)}
            className={navButtonClass}
          >
            <Icon name="chevron-right" width={16} height={16} />
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray" aria-hidden="true">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="py-1">
              {weekday}
            </span>
          ))}
        </div>

        <div className={`grid grid-cols-7 gap-1 transition-opacity ${isLoading ? 'opacity-50' : ''}`}>
          {Array.from({ length: daysInMonth }, (_, index) => {
            const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), index + 1);
            const dateKey = toDateKey(date);
            const isAvailable = Boolean(slots[dateKey]);
            const isSelected = dateKey === selectedDate;
            return (
              <button
                key={dateKey}
                type="button"
                disabled={!isAvailable}
                aria-pressed={isSelected}
                aria-label={dayFormat.format(date)}
                style={index === 0 ? { gridColumnStart: leadingBlanks + 1 } : undefined}
                onClick={() => {
                  setSelectedDate(dateKey);
                  onSelect(null);
                }}
                className={`h-11 rounded-md text-sm transition-colors ${
                  isSelected
                    ? 'bg-primary font-semibold text-white'
                    : isAvailable
                      ? 'cursor-pointer bg-light font-semibold text-primary hover:bg-primary hover:text-white'
                      : 'text-gray-light'
                }`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[160px]">
        <p className="mb-1 font-semibold text-navy">
          {selectedDate ? dayFormat.format(new Date(`${selectedDate}T12:00:00`)) : 'Uhrzeit'}
        </p>
        <p className="mb-4 text-xs text-gray">Zeitzone: {timeZone.replace(/_/g, ' ')}</p>

        <div role="status" className="text-sm leading-relaxed text-gray">
          {isLoading && 'Freie Termine werden geladen …'}
          {hasFailed && (
            <>
              Die freien Termine sind gerade nicht abrufbar. Schreiben Sie mir gerne an{' '}
              <a href={`mailto:${personal.email}`} className="text-primary underline underline-offset-2">
                {personal.email}
              </a>
              .
            </>
          )}
          {isEmpty && 'In diesem Monat sind keine Termine frei.'}
          {!isLoading && !hasFailed && !isEmpty && times.length === 0 && 'Bitte wählen Sie zuerst einen Tag.'}
        </div>

        {times.length > 0 && (
          <div className="grid max-h-[290px] grid-cols-3 gap-2 overflow-y-auto pr-1 md:grid-cols-2">
            {times.map((start) => (
              <button
                key={start}
                type="button"
                aria-pressed={start === selected}
                onClick={() => onSelect(start)}
                className={`h-11 cursor-pointer rounded-md border text-sm font-semibold transition-colors ${
                  start === selected
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-200 bg-white text-navy hover:border-primary hover:text-primary'
                }`}
              >
                {timeFormat.format(new Date(start))}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
