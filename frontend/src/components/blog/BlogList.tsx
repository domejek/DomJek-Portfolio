import { Link } from 'react-router-dom';
import { blogMeta, dateLine } from '../../data/blogMeta';
import { usePageMeta } from '../../hooks/usePageMeta';

export function BlogList() {
  usePageMeta({
    title: 'Blog – Dominik Jeksties',
    description:
      'Artikel von Dominik Jeksties über Monitoring mit Grafana und InfluxDB, Energiemarkt-Daten mit Python und Kimai-Abwesenheiten mit PHP.',
    path: '/blog',
  });

  return (
    <>
      <header className="bg-tint py-12 text-center md:py-16">
        <div className="wrap">
          <h1 className="section-title">Blog</h1>
          <p className="section-intro mb-0">
            Wie ich Messwerte, Marktdaten und Abwesenheiten in Dashboards bringe.
          </p>
        </div>
      </header>

      <div className="wrap pt-8 pb-16 md:pt-11 md:pb-20">
        <div className="mx-auto max-w-[900px]">
          {blogMeta.map((meta) => (
            <article key={meta.slug} className="border-line py-7 not-first:border-t">
              <h2 className="mb-2 text-[23px] leading-snug">
                <Link to={`/blog/${meta.slug}`} className="title-link">
                  {meta.title}
                </Link>
              </h2>
              <p className="mb-3 max-w-[640px]">{meta.excerpt}</p>
              <p className="text-[15px] text-muted">{dateLine(meta)}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
