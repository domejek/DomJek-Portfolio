import type { BookingTopic } from '../types';

interface BookingTopicOption {
  value: BookingTopic;
  label: string;
  /** Beschriftung des optionalen Link-Felds. */
  linkLabel: string;
  placeholder: string;
}

export const bookingTopics: BookingTopicOption[] = [
  {
    value: 'job',
    label: 'Stellenangebot',
    linkLabel: 'Link zur Stellenanzeige',
    placeholder: 'Um welche Position geht es und warum könnte sie zu mir passen?',
  },
  {
    value: 'project',
    label: 'Projektanfrage',
    linkLabel: 'Link zum Projekt',
    placeholder: 'Worum geht es in dem Projekt und wobei kann ich unterstützen?',
  },
  {
    value: 'event',
    label: 'Event / Vortrag',
    linkLabel: 'Link zum Event',
    placeholder: 'Um welches Event geht es, wann und wo findet es statt?',
  },
  {
    value: 'other',
    label: 'Sonstiges',
    linkLabel: 'Link mit weiteren Infos',
    placeholder: 'Worüber möchten Sie sprechen?',
  },
];

/** Muss zu `DURATIONS` in backend/booking.js und zum Termintyp in Cal.com passen. */
export const bookingDurations = [15, 30, 60];

export const bookingErrorMessages: Record<string, string> = {
  slot_taken: 'Dieser Termin wurde gerade vergeben. Bitte wählen Sie eine andere Uhrzeit.',
  rate_limited: 'Das waren zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es in einer Minute erneut.',
  invalid_fields: 'Bitte prüfen Sie die markierten Angaben.',
  outcome_unknown:
    'Die Antwort hat zu lange gedauert. Möglicherweise ist die Anfrage trotzdem angekommen – bitte prüfen Sie zuerst Ihr E-Mail-Postfach, bevor Sie es erneut versuchen.',
};

export const bookingFallbackError =
  'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es später erneut oder schreiben Sie mir eine E-Mail.';
