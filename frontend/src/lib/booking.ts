import type { BookingRequest, BookingResult, SlotsByDate } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

/** Fehler der Buchungs-API mit maschinenlesbarem Code (siehe backend/booking.js). */
export class BookingError extends Error {
  readonly code: string;
  readonly fields: string[];

  constructor(code: string, fields: string[] = []) {
    super(code);
    this.name = 'BookingError';
    this.code = code;
    this.fields = fields;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api/booking${path}`, init);
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new BookingError(body?.error ?? 'upstream_error', body?.fields);
  }
  return body as T;
}

interface SlotsQuery {
  start: Date;
  end: Date;
  timeZone: string;
  duration: number;
}

export async function fetchSlots(query: SlotsQuery, signal: AbortSignal): Promise<SlotsByDate> {
  const params = new URLSearchParams({
    start: query.start.toISOString(),
    end: query.end.toISOString(),
    timeZone: query.timeZone,
    duration: String(query.duration),
  });
  const { slots } = await request<{ slots: SlotsByDate }>(`/slots?${params}`, { signal });
  return slots;
}

export async function createBooking(data: BookingRequest): Promise<BookingResult> {
  return request<BookingResult>('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
