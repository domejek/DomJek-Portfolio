import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { app } from './server.js';

const realFetch = globalThis.fetch;
let calls;

function mockCal(status, body) {
    globalThis.fetch = async (url, init) => {
        calls.push({ url: new URL(url), init });
        return Response.json(body, { status });
    };
}

beforeEach(() => {
    calls = [];
    process.env.CALCOM_USERNAME = 'tester';
    process.env.CALCOM_EVENT_SLUG = 'terminanfrage';
    delete process.env.CALCOM_API_KEY;
});

afterEach(() => {
    globalThis.fetch = realFetch;
});

const start = new Date(Date.now() + 7 * 86_400_000).toISOString();
const valid = {
    topic: 'Technischer Austausch',
    duration: 30,
    start,
    timeZone: 'Europe/Berlin',
    name: 'Erika\nMuster',
    email: 'erika@example.com',
    company: 'Muster GmbH',
    message: 'Mich interessiert Ihr Grafana-Setup.'
};

const post = (body, headers = {}, env = undefined) =>
    app.request('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body)
    }, env);

const slotsUrl = (overrides = {}) =>
    `/api/booking/slots?${new URLSearchParams({
        start: '2027-01-01T00:00:00.000Z',
        end: '2027-01-31T23:59:59.000Z',
        timeZone: 'Europe/Berlin',
        duration: '30',
        ...overrides
    })}`;

test('slots: normalisiert Zeiten nach UTC und lässt leere Tage weg', async () => {
    mockCal(200, {
        status: 'success',
        data: { '2027-01-05': [{ start: '2027-01-05T09:00:00.000+01:00' }], '2027-01-06': [] }
    });
    const response = await app.request(slotsUrl());
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual((await response.json()).slots, { '2027-01-05': ['2027-01-05T08:00:00.000Z'] });
    assert.equal(calls[0].url.searchParams.get('username'), 'tester');
});

test('slots: ungültige Parameter erreichen Cal.com nicht', async () => {
    mockCal(200, {});
    for (const bad of [{ duration: '45' }, { timeZone: 'Mars/Base' }, { end: '2027-12-31T00:00:00.000Z' }, { start: 'x' }]) {
        assert.equal((await app.request(slotsUrl(bad))).status, 400);
    }
    assert.equal(calls.length, 0);
});

test('ohne Konfiguration: 503', async () => {
    process.env.CALCOM_USERNAME = '';
    assert.equal((await app.request(slotsUrl())).status, 503);
    assert.equal((await post(valid)).status, 503);
});

test('Buchung: überträgt Angaben an Cal.com und meldet den Status', async () => {
    mockCal(201, { status: 'success', data: { uid: 'geheim', status: 'pending', start, end: start } });
    const response = await post(valid);
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { success: true, status: 'pending', start, end: start });

    const sent = JSON.parse(calls[0].init.body);
    assert.equal(sent.attendee.name, 'Erika Muster');
    assert.equal(sent.attendee.language, 'de');
    assert.equal(sent.lengthInMinutes, 30);
    assert.equal(
        sent.bookingFieldsResponses.notes,
        'Anlass: Technischer Austausch\nUnternehmen / Organisation: Muster GmbH\n\nMich interessiert Ihr Grafana-Setup.'
    );
    assert.equal(calls[0].init.headers.Authorization, undefined);

    await post({ ...valid, company: '', message: '' });
    assert.equal(JSON.parse(calls[1].init.body).bookingFieldsResponses.notes, 'Anlass: Technischer Austausch');
});

test('Buchung: meldet ungültige Felder', async () => {
    mockCal(201, {});
    const response = await post({
        ...valid,
        topic: ' x ',
        email: 'nope',
        start: '2020-01-01T00:00:00.000Z',
        message: 'x'.repeat(2001)
    });
    assert.equal(response.status, 400);
    assert.deepEqual((await response.json()).fields, ['topic', 'start', 'email', 'message']);
    assert.equal((await post(null)).status, 400);
    assert.equal(calls.length, 0);
});

test('Buchung: Honeypot, fremde Herkunft, Größe und Rate-Limit werden abgewiesen', async () => {
    mockCal(201, {});
    assert.equal((await post({ ...valid, website: 'spam' })).status, 400);
    assert.equal((await post(valid, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
    // Browser senden Content-Length immer mit, `app.request` nicht.
    const large = { ...valid, message: 'x'.repeat(20_000) };
    assert.equal((await post(large, { 'Content-Length': String(JSON.stringify(large).length) })).status, 413);
    const env = { BOOKING_RATE_LIMITER: { limit: async () => ({ success: false }) } };
    assert.equal((await post(valid, {}, env)).status, 429);
    assert.equal(calls.length, 0);
});

test('Buchung: unterscheidet vergebene Zeiten, Fehler und Timeout', async () => {
    mockCal(400, { status: 'error', error: { message: 'User either already has booking at this time or is not available' } });
    assert.equal((await post(valid)).status, 409);

    mockCal(400, { status: 'error', error: { message: 'This email address cannot receive mail. Please use a valid email.' } });
    const rejected = await post(valid);
    assert.equal(rejected.status, 400);
    assert.deepEqual(await rejected.json(), { success: false, error: 'email_undeliverable', fields: ['email'] });

    mockCal(500, { status: 'error', error: { message: 'boom' } });
    assert.equal((await post(valid)).status, 502);

    globalThis.fetch = async () => {
        throw new DOMException('timeout', 'TimeoutError');
    };
    assert.equal((await post(valid)).status, 504);
});
