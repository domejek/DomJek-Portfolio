import { timeline } from '../../data/timeline';
import { ResumeLink } from '../ui/ResumeLink';

export function About() {
  return (
    <section id="about" className="section">
      <div className="wrap grid gap-5 md:grid-cols-2 md:gap-[72px]">
        <div>
          <h2 className="section-title">Über mich</h2>
          <p className="mt-4">
            Ich bin gelernter Fachinformatiker für Anwendungsentwicklung und lebe in Hagen.
          </p>
          <p id="volunteering" className="anchor-inset mt-4">
            Ehrenamtlich zeige ich älteren Menschen, wie sie sicher mit dem Computer umgehen: erste Schritte
            am PC, E-Mail, Word und Excel, inzwischen auch KI-Werkzeuge.
          </p>
        </div>
        <div id="timeline" className="anchor-inset">
          <h2 className="section-title">Werdegang</h2>
          <ol className="mt-5 space-y-4">
            {timeline.map((entry) => (
              <li key={entry.period}>
                <b className="block">{entry.title}</b>
                <span className="block text-[15px] text-muted">{entry.place}</span>
                <span className="block text-[15px] text-muted">{entry.period}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 font-semibold">
            <ResumeLink className="link flex w-fit items-center gap-[9px]">Lebenslauf als PDF</ResumeLink>
          </p>
        </div>
      </div>
    </section>
  );
}
