import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  bookingDurations,
  bookingErrorMessages,
  bookingFallbackError,
  bookingTopics,
} from '../../data/booking';
import { BookingError, createBooking } from '../../lib/booking';
import type { BookingResult, BookingTopic } from '../../types';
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

const legendClass = 'mb-4 font-display text-xl font-semibold text-navy';
const labelClass = 'mb-1.5 block text-sm font-semibold text-navy';
const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-base text-navy placeholder:text-gray-light focus:border-primary focus:outline focus:outline-2 focus:outline-primary-light aria-invalid:border-red-600';
const chipClass =
  'inline-flex cursor-pointer items-center rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary';

export function BookingForm() {
  const [topic, setTopic] = useState<BookingTopic>('job');
  const [duration, setDuration] = useState(30);
  const [start, setStart] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<{ message: string; fields: string[] } | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const topicOption = bookingTopics.find((option) => option.value === topic) ?? bookingTopics[0];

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
          link: text('link'),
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
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-md-custom outline-none md:p-10"
      >
        <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-success text-white">
          <Icon name="check" width={24} height={24} />
        </span>
        <h2 className="mb-3 font-display text-2xl font-semibold text-navy">
          {isPending ? 'Ihre Anfrage ist angekommen' : 'Ihr Termin ist gebucht'}
        </h2>
        <p className="mb-3 font-semibold text-navy">{formatStart(result.start)}</p>
        <p className="max-w-[560px] leading-relaxed">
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
      className="space-y-10 rounded-xl border border-slate-200 bg-white p-5 shadow-md-custom md:p-10"
    >
      <div className="grid gap-8 md:grid-cols-[1fr_240px]">
        <fieldset>
          <legend className={legendClass}>Worum geht es?</legend>
          <div className="flex flex-wrap gap-2">
            {bookingTopics.map((option) => (
              <label key={option.value} className={chipClass}>
                <input
                  type="radio"
                  name="topic"
                  value={option.value}
                  checked={topic === option.value}
                  onChange={() => setTopic(option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={legendClass}>Dauer</legend>
          <div className="flex flex-wrap gap-2">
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
              className={inputClass}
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
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="booking-company" className={labelClass}>
              Unternehmen <span className="font-normal text-gray">(optional)</span>
            </label>
            <input
              id="booking-company"
              name="company"
              autoComplete="organization"
              maxLength={120}
              aria-invalid={invalid('company')}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="booking-link" className={labelClass}>
              {topicOption.linkLabel} <span className="font-normal text-gray">(optional)</span>
            </label>
            <input
              id="booking-link"
              name="link"
              type="url"
              placeholder="https://"
              maxLength={500}
              aria-invalid={invalid('link')}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="booking-message" className={labelClass}>
              Nachricht
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={5}
              required
              minLength={10}
              maxLength={2000}
              placeholder={topicOption.placeholder}
              aria-invalid={invalid('message')}
              className={inputClass}
            />
          </div>
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label htmlFor="booking-website">Website (bitte leer lassen)</label>
            <input id="booking-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </div>
      </fieldset>

      <div>
        <p className="mb-4 font-semibold text-navy" aria-live="polite">
          {start ? `${formatStart(start)} · ${duration} Minuten` : 'Noch kein Termin ausgewählt'}
        </p>
        {error && (
          <p role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error.message}
          </p>
        )}
        <button
          type="submit"
          disabled={isSending}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm-custom transition-colors hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-60"
        >
          <Icon name="send" width={18} height={18} />
          {isSending ? 'Wird gesendet …' : 'Termin anfragen'}
        </button>
        <p className="mt-4 max-w-[620px] text-sm leading-relaxed text-gray">
          Ihre Angaben werden zur Terminabwicklung an Cal.com übermittelt. Details stehen in der{' '}
          <Link to="/datenschutz" className="text-primary underline underline-offset-2 hover:text-primary-dark">
            Datenschutzerklärung
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
