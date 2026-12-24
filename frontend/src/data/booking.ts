/** Vorschläge für den Anlass – das Feld bleibt frei beschreibbar. */
export const bookingTopicSuggestions = [
  'Kennenlernen',
  'Technischer Austausch',
  'Zusammenarbeit',
  'Event / Vortrag',
];

/** Muss zu `DURATIONS` in backend/booking.js und zum Termintyp in Cal.com passen. */
export const bookingDurations = [15, 30, 60];

export const bookingErrorMessages: Record<string, string> = {
  slot_taken: 'Dieser Termin wurde gerade vergeben. Bitte wählen Sie eine andere Uhrzeit.',
  rate_limited: 'Das waren zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es in einer Minute erneut.',
  invalid_fields: 'Bitte prüfen Sie die markierten Angaben.',
  email_undeliverable:
    'An diese E-Mail-Adresse können keine Nachrichten zugestellt werden. Bitte prüfen Sie die Schreibweise.',
  outcome_unknown:
    'Die Antwort hat zu lange gedauert. Möglicherweise ist die Anfrage trotzdem angekommen – bitte prüfen Sie zuerst Ihr E-Mail-Postfach, bevor Sie es erneut versuchen.',
};

export const bookingFallbackError =
  'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es später erneut oder schreiben Sie mir eine E-Mail.';
