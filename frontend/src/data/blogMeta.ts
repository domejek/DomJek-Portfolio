import type { BlogPostMeta } from '../types';

/**
 * Nur die Metadaten der Artikel. Durch `?meta` entsteht ein eigenes Modul, aus
 * dem der Build die Artikeltexte entfernt. So landen sie nicht im Startbündel.
 */
const modules = import.meta.glob<BlogPostMeta>('../content/blog/*.mdx', {
  eager: true,
  query: '?meta',
  import: 'meta',
});

/** Datum und Lesezeit in Listen, z. B. „Mai 2026, 5 Min.“ */
export function dateLine({ date, readTime }: BlogPostMeta): string {
  return `${date}, ${readTime.replace(' Lesezeit', '')}`;
}

export const blogMeta: BlogPostMeta[] = Object.values(modules).sort((a, b) =>
  a.title.localeCompare(b.title),
);
