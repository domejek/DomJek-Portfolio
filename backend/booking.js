/**
 * Terminanfragen über Cal.com.
 *
 * Der Worker ist nur ein schmaler Proxy: Verfügbarkeit, Kalendereintrag,
 * E-Mails und Meeting-Link übernimmt Cal.com. So bleibt die CSP der Website
 * unverändert (kein fremdes Skript/iframe) und es wird nichts selbst gespeichert.
 *
 * Konfiguration (wrangler.jsonc `vars` bzw. lokal backend/.env):
 *   CALCOM_USERNAME   Benutzername aus cal.com/<username>
 *   CALCOM_EVENT_SLUG Slug des Termintyps
 *   CALCOM_API_KEY    optional, nur als Secret – eigenes Rate-Limit bei Cal.com
 *   CALCOM_API_BASE   optional, z. B. für einen lokalen Mock
 */
import { Hono } from 'hono';
import { env } from 'hono/adapter';
import { bodyLimit } from 'hono/body-limit';

const DEFAULT_API_BASE = 'https://api.cal.com';
// Cal.com versioniert jeden Endpunkt einzeln.
const SLOTS_API_VERSION = '2024-09-04';
const BOOKINGS_API_VERSION = '2026-02-25';

const DURATIONS = [15, 30, 60];
const TOPICS = {
    job: 'Stellenangebot',
    project: 'Projektanfrage',
    event: 'Event / Vortrag',
    other: 'Sonstiges'
};

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 45;
const EMAIL_PATTERN = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/;
const SLOT_TAKEN_PATTERN = /already has booking|not available|no_available_users|out of bounds|out_of_bounds|booking_conflict|minimum booking notice/i;

function getConfig(c) {
    const vars = env(c);
    if (!vars.CALCOM_USERNAME || !vars.CALCOM_EVENT_SLUG) return null;

    return {
        username: vars.CALCOM_USERNAME,
        eventSlug: vars.CALCOM_EVENT_SLUG,
        apiKey: vars.CALCOM_API_KEY,
        apiBase: vars.CALCOM_API_BASE || DEFAULT_API_BASE
    };
}

function fail(c, status, code, extra = {}) {
    return c.json({ success: false, error: code, ...extra }, status);
}

async function callCal(config, path, { version, timeout, ...init }) {
    const response = await fetch(`${config.apiBase}${path}`, {
        ...init,
        headers: {
            'cal-api-version': version,
            ...(init.body ? { 'Content-Type': 'application/json' } : {}),
            ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {})
        },
        signal: AbortSignal.timeout(timeout)
    });
    const body = await response.json().catch(() => null);
    return { ok: response.ok && body?.status === 'success', status: response.status, body };
}

function parseInstant(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(value)) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function isTimeZone(value) {
    if (typeof value !== 'string' || !value || value.length > 64) return false;
    try {
        new Intl.DateTimeFormat('de-DE', { timeZone: value });
        return true;
    } catch {
        return false;
    }
}

/** Einzeilige Felder: Steuerzeichen und Umbrüche würden in Mails/Betreff landen. */
function singleLine(value) {
    return typeof value === 'string' ? value.replace(/[\p{Cc}\s]+/gu, ' ').trim() : '';
}

function isHttpUrl(value) {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

export function validateBooking(input) {
    const data = input && typeof input === 'object' ? input : {};
    const booking = {
        topic: data.topic,
        duration: data.duration,
        start: parseInstant(data.start),
        timeZone: data.timeZone,
        name: singleLine(data.name),
        email: singleLine(data.email),
        company: singleLine(data.company),
        link: singleLine(data.link),
        message: typeof data.message === 'string' ? data.message.trim() : ''
    };

    const invalid = [];
    if (!Object.hasOwn(TOPICS, String(booking.topic))) invalid.push('topic');
    if (!DURATIONS.includes(booking.duration)) invalid.push('duration');
    if (!booking.start || booking.start.getTime() <= Date.now()) invalid.push('start');
    if (!isTimeZone(booking.timeZone)) invalid.push('timeZone');
    if (booking.name.length < 2 || booking.name.length > 100) invalid.push('name');
    if (booking.email.length > 254 || !EMAIL_PATTERN.test(booking.email)) invalid.push('email');
    if (booking.company.length > 120) invalid.push('company');
    if (booking.link && (booking.link.length > 500 || !isHttpUrl(booking.link))) invalid.push('link');
    if (booking.message.length < 10 || booking.message.length > 2000) invalid.push('message');

    return { booking, invalid };
}

/** Alles in das Standardfeld „notes": erscheint in Mail und Kalendereintrag. */
function buildNotes({ topic, company, link, message }) {
    const facts = [`Anlass: ${TOPICS[topic]}`];
    if (company) facts.push(`Unternehmen / Organisation: ${company}`);
    if (link) facts.push(`Link: ${link}`);
    return `${facts.join('\n')}\n\n${message}`;
}

export const booking = new Hono();

booking.use('*', async (c, next) => {
    await next();
    c.header('Cache-Control', 'no-store');
});

booking.get('/slots', async (c) => {
    const config = getConfig(c);
    if (!config) return fail(c, 503, 'not_configured');

    const start = parseInstant(c.req.query('start'));
    const end = parseInstant(c.req.query('end'));
    const timeZone = c.req.query('timeZone');
    const duration = Number(c.req.query('duration'));
    const range = start && end ? end.getTime() - start.getTime() : 0;

    if (range <= 0 || range > MAX_RANGE_DAYS * DAY_MS || !isTimeZone(timeZone) || !DURATIONS.includes(duration)) {
        return fail(c, 400, 'invalid_request');
    }

    const query = new URLSearchParams({
        username: config.username,
        eventTypeSlug: config.eventSlug,
        start: start.toISOString(),
        end: end.toISOString(),
        timeZone,
        duration: String(duration)
    });

    try {
        const result = await callCal(config, `/v2/slots?${query}`, {
            version: SLOTS_API_VERSION,
            timeout: 10_000
        });
        if (!result.ok) {
            console.error('[booking] slots', result.status, result.body?.error?.message);
            return fail(c, 502, 'upstream_error');
        }

        const slots = {};
        for (const [date, entries] of Object.entries(result.body.data ?? {})) {
            const starts = entries.map((entry) => new Date(entry.start).toISOString());
            if (starts.length > 0) slots[date] = starts;
        }
        return c.json({ success: true, slots });
    } catch (error) {
        console.error('[booking] slots', error.name);
        return fail(c, 502, 'upstream_error');
    }
});

booking.post(
    '/',
    bodyLimit({ maxSize: 16 * 1024, onError: (c) => fail(c, 413, 'too_large') }),
    async (c) => {
        // Die API ist per CORS offen; Buchungen sollen nur von der eigenen Seite kommen.
        if (c.req.header('sec-fetch-site') === 'cross-site') return fail(c, 403, 'forbidden');

        const config = getConfig(c);
        if (!config) return fail(c, 503, 'not_configured');

        // Jede Buchung löst Mails an eine frei wählbare Adresse aus, daher begrenzen.
        // Das Binding gibt es nur auf Cloudflare.
        const limiter = c.env?.BOOKING_RATE_LIMITER;
        if (limiter) {
            const { success } = await limiter.limit({ key: c.req.header('cf-connecting-ip') ?? 'unknown' });
            if (!success) return fail(c, 429, 'rate_limited');
        }

        const input = await c.req.json().catch(() => null);
        // Honeypot: das Feld ist für Menschen unsichtbar.
        if (input?.website) return fail(c, 400, 'invalid_request');

        const { booking: data, invalid } = validateBooking(input);
        if (invalid.length > 0) return fail(c, 400, 'invalid_fields', { fields: invalid });

        try {
            const result = await callCal(config, '/v2/bookings', {
                method: 'POST',
                version: BOOKINGS_API_VERSION,
                timeout: 25_000,
                body: JSON.stringify({
                    username: config.username,
                    eventTypeSlug: config.eventSlug,
                    start: data.start.toISOString(),
                    lengthInMinutes: data.duration,
                    attendee: {
                        name: data.name,
                        email: data.email,
                        timeZone: data.timeZone,
                        language: 'de'
                    },
                    bookingFieldsResponses: { notes: buildNotes(data) }
                })
            });

            if (!result.ok) {
                const message = String(result.body?.error?.message ?? '');
                console.error('[booking] create', result.status, message.slice(0, 200));
                return result.status === 409 || SLOT_TAKEN_PATTERN.test(message)
                    ? fail(c, 409, 'slot_taken')
                    : fail(c, 502, 'upstream_error');
            }

            // `pending`, solange der Termintyp eine Bestätigung verlangt, sonst `accepted`.
            const { status, start, end } = result.body.data;
            return c.json({ success: true, status, start, end }, 201);
        } catch (error) {
            console.error('[booking] create', error.name);
            // Bei einem Timeout ist offen, ob Cal.com die Anfrage noch angelegt hat.
            return error.name === 'TimeoutError'
                ? fail(c, 504, 'outcome_unknown')
                : fail(c, 502, 'upstream_error');
        }
    }
);
