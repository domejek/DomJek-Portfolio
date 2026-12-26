import { experience } from '../../data/experience';

export function Experience() {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <h2 className="section-title text-center">Erfahrung</h2>
        <div className="mx-auto mt-11 max-w-[900px]">
          {experience.map(({ company, period, topics }) => (
            <div
              key={company}
              className="grid gap-5 border-t border-line py-[26px] md:grid-cols-[220px_1fr] md:gap-9"
            >
              <p className="text-muted">
                <b className="block">{company}</b>
                {period}
              </p>
              <div className="space-y-[22px]">
                {topics.map(({ title, description }) => (
                  <div key={title}>
                    <h3 className="mb-1.5 text-[21px]">{title}</h3>
                    <p>{description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
