#!/usr/bin/env node
/**
 * Legt den Termintyp für /termin einmalig in Cal.com an.
 *
 *   CALCOM_API_KEY=cal_live_… npm run setup:calcom
 *
 * Voraussetzung: Google Kalender ist in Cal.com verbunden (Google Meet hängt
 * daran). Der API-Key wird nur hier gebraucht und kann danach gelöscht werden.
 */
const API = 'https://api.cal.com/v2';
const SLUG = process.env.CALCOM_EVENT_SLUG || 'terminanfrage';
const EVENT_TYPES_VERSION = '2026-06-12';
const key = process.env.CALCOM_API_KEY;

if (!key) {
    console.error('CALCOM_API_KEY fehlt (Cal.com → Settings → Security → API Keys).');
    process.exit(1);
}

async function cal(path, { version, body, method = body ? 'POST' : 'GET' } = {}) {
    const response = await fetch(`${API}${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${key}`,
            ...(version ? { 'cal-api-version': version } : {}),
            ...(body ? { 'Content-Type': 'application/json' } : {})
        },
        body: body && JSON.stringify(body)
    });
    const json = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(json?.error?.message ?? `HTTP ${response.status}`);
    }
    return json.data;
}

try {
    const me = await cal('/me');

    try {
        await cal('/conferencing/google-meet/connect', { method: 'POST' });
        console.log('✓ Google Meet verbunden');
    } catch (error) {
        if (!/already connected/i.test(error.message)) {
            throw new Error(`Google Meet: ${error.message} → https://app.cal.com/apps/google-calendar`, { cause: error });
        }
        console.log('✓ Google Meet war bereits verbunden');
    }

    const query = new URLSearchParams({ username: me.username, eventSlug: SLUG });
    const existing = await cal(`/event-types?${query}`, { version: EVENT_TYPES_VERSION });

    if (existing.length > 0) {
        console.log(`✓ Termintyp „${SLUG}“ existiert bereits – unverändert gelassen`);
    } else {
        await cal('/event-types', {
            version: EVENT_TYPES_VERSION,
            body: {
                title: 'Terminanfrage',
                slug: SLUG,
                description: 'Kennenlernen, Stellenangebot, Projekt oder Event.',
                lengthInMinutes: 30,
                lengthInMinutesOptions: [15, 30, 60],
                slotInterval: 30,
                minimumBookingNotice: 24 * 60,
                afterEventBuffer: 15,
                bookingWindow: { type: 'calendarDays', value: 60, rolling: false },
                locations: [{ type: 'integration', integration: 'google-meet' }],
                // Erst nach Bestätigung entstehen Kalendereintrag und Meeting-Link.
                confirmationPolicy: { type: 'always', blockUnconfirmedBookingsInBooker: true }
            }
        });
        console.log(`✓ Termintyp „${SLUG}“ angelegt`);
    }

    console.log(`\nIn backend/wrangler.jsonc eintragen:\n  "CALCOM_USERNAME": "${me.username}"`);
} catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
}
