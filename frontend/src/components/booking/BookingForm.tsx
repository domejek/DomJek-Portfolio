import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  bookingDurations,
  bookingErrorMessages,
  bookingFallbackError,
  bookingTopicSuggestions,
} from '../../data/booking';
import { BookingError, createBooking } from '../../lib/booking';
import type { BookingResult } from '../../types';
import { Icon } from '../ui/Icons';
import { SlotPicker } from './SlotPicker';

const dateTimeFormat = new Intl.DateTimeFormat('de-DE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const formatStart = (start: string) => `${dateTimeFormat.format(new Date(start))} Uhr`;

const legendClass = 'mb-3 text-[21px] font-bold text-heading';
const labelClass = 'mb-1.5 block text-[15px] font-semibold text-heading';
const chipClass =
  'flex cursor-pointer items-center justify-center rounded-md border border-field bg-page px-2 py-2 text-[15px] font-semibold text-heading hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary';

export function BookingForm() {
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState(30);
  const [start, setStart] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<{ message: string; fields: string[] } | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    if (result) successRef.current?.focus();
  }, [result]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    if (!start) {
      setError({ message: 'Bitte wählen Sie zuerst Tag und Uhrzeit aus.', fields: [] });
      return;
    }

    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();

    setIsSending(true);
    setError(null);
    try {
      setResult(
        await createBooking({
          topic,
          duration,
          start,
          timeZone,
          name: text('name'),
          email: text('email'),
          company: text('company'),
          message: text('message'),
          website: text('website'),
        }),
      );
    } catch (cause) {
      const code = cause instanceof BookingError ? cause.code : '';
      setError({
        message: bookingErrorMessages[code] ?? bookingFallbackError,
        fields: cause instanceof BookingError ? cause.fields : [],
      });
      if (code === 'slot_taken') {
        setStart(null);
        setReloadKey((value) => value + 1);
      }
    } finally {
      setIsSending(false);
    }
  };

  if (result) {
    const isPending = result.status !== 'accepted';
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        className="rounded-lg border border-line bg-card p-6 outline-none md:p-10"
      >
        <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary">
          <Icon name="check" width={24} height={24} />
        </span>
        <h2 className="mb-3 text-[26px] leading-snug">
          {isPending ? 'Ihre Anfrage ist angekommen' : 'Ihr Termin ist gebucht'}
        </h2>
        <p className="mb-3 font-semibold text-heading">{formatStart(result.start)}</p>
        <p className="max-w-[560px]">
          {isPending
            ? 'Sie erhalten gleich eine Eingangsbestätigung per E-Mail. Sobald ich den Termin bestätigt habe, bekommen Sie die Kalendereinladung mit dem Meeting-Link.'
            : 'Die Kalendereinladung mit dem Meeting-Link ist per E-Mail unterwegs.'}
        </p>
      </div>
    );
  }

  const invalid = (name: string) => error?.fields.includes(name) || undefined;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-10 rounded-lg border border-line bg-card p-5 md:p-10"
    >
      <div className="grid gap-8 md:grid-cols-[1fr_240px]">
        <fieldset>
          <legend className={legendClass}>Worum geht es?</legend>
          <input
            name="topic"
            aria-label="Anlass"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Anlass frei eingeben oder auswählen"
            required
            minLength={3}
            maxLength={100}
            aria-invalid={invalid('topic')}
            className="input"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {bookingTopicSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setTopic(suggestion)}
                className="cursor-pointer rounded-md border border-line px-3 py-1.5 text-[15px] font-medium text-primary hover:border-primary"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={legendClass}>Dauer</legend>
          <div className="grid grid-cols-3 gap-2">
            {bookingDurations.map((minutes) => (
              <label key={minutes} className={chipClass}>
                <input
                  type="radio"
                  name="duration"
                  value={minutes}
                  checked={duration === minutes}
                  onChange={() => {
                    setDuration(minutes);
                    setStart(null);
                  }}
                  className="sr-only"
                />
                {minutes}
                <span className="ml-1">Min.</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset>
        <legend className={legendClass}>Wann passt es Ihnen?</legend>
        <SlotPicker
          duration={duration}
          timeZone={timeZone}
          selected={start}
          onSelect={(value) => {
            setStart(value);
            setError(null);
          }}
          reloadKey={reloadKey}
        />
      </fieldset>

      <fieldset>
        <legend className={legendClass}>Ihre Angaben</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="booking-name" className={labelClass}>
              Name
            </label>
            <input
              id="booking-name"
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              aria-invalid={invalid('name')}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="booking-email" className={labelClass}>
              E-Mail
            </label>
            <input
              id="booking-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              aria-invalid={invalid('email')}
              className="input"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="booking-company" className={labelClass}>
              Unternehmen <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="booking-company"
              name="company"
              autoComplete="organization"
              maxLength={120}
              aria-invalid={invalid('company')}
              className="input"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="booking-message" className={labelClass}>
              Nachricht <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={5}
              maxLength={2000}
              placeholder="Was sollte ich vorab wissen?"
              aria-invalid={invalid('message')}
              className="input"
            />
          </div>
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label htmlFor="booking-website">Website (bitte leer lassen)</label>
            <input id="booking-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </div>
      </fieldset>

      <div>
        <p className="mb-4 font-semibold text-heading" aria-live="polite">
          {start ? `${formatStart(start)} · ${duration} Minuten` : 'Noch kein Termin ausgewählt'}
        </p>
        {error && (
          <p role="alert" className="mb-4 rounded-md border border-danger bg-danger-soft px-4 py-3 text-[15px] text-danger">
            {error.message}
          </p>
        )}
        <button
          type="submit"
          disabled={isSending}
          className="btn"
        >
          <Icon name="send" width={18} height={18} />
          {isSending ? 'Wird gesendet …' : 'Termin anfragen'}
        </button>
        <p className="mt-4 max-w-[620px] text-[15px] text-muted">
          Ihre Angaben werden zur Terminabwicklung an Cal.com übermittelt. Details stehen in der{' '}
          <Link to="/datenschutz" className="link">
            Datenschutzerklärung
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
