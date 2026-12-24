import { BookingForm } from '../components/booking/BookingForm';
import { personal } from '../data/personal';
import { usePageMeta } from '../hooks/usePageMeta';

export function Termin() {
  usePageMeta({
    title: 'Termin anfragen – Dominik Jeksties',
    description:
      'Online-Termin mit Dominik Jeksties anfragen: Stellenangebot, Projekt oder Event. Tag und Uhrzeit wählen, der Meeting-Link kommt per E-Mail.',
    path: '/termin',
  });

  return (
    <div className="bg-light py-12 md:py-16">
      <div className="container">
        <div className="mx-auto max-w-[880px]">
          <h1 className="mb-4 font-display text-3xl font-semibold leading-tight text-navy md:text-4xl">
            Termin anfragen
          </h1>
          <p className="mb-8 max-w-[620px] text-lg leading-relaxed text-gray">
            Sie haben eine spannende Stelle, ein Projekt oder ein Event? Wählen Sie Tag und Uhrzeit für
            ein Online-Gespräch. Nach meiner Bestätigung erhalten Sie den Meeting-Link per E-Mail.
          </p>
          {/* Inhalt hängt vom aktuellen Datum ab und wird beim Prerendern ausgelassen. */}
          <div data-prerender-skip className="min-h-[600px]">
            <BookingForm />
          </div>
          <p className="mt-8 text-gray">
            Kein passender Termin dabei? Schreiben Sie mir an{' '}
            <a
              href={`mailto:${personal.email}`}
              className="text-primary underline underline-offset-2 hover:text-primary-dark"
            >
              {personal.email}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
