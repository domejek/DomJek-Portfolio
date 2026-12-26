import type { ComponentType } from 'react';
import type { BlogPostMeta } from '../types';

/** `components` ersetzt die HTML-Elemente der MDX-Artikel durch gestaltete Varianten. */
type BlogContent = ComponentType<{ components?: object }>;

interface BlogModule {
  default: BlogContent;
  meta: BlogPostMeta;
}

const modules = import.meta.glob<BlogModule>('../content/blog/*.mdx', { eager: true });

export interface BlogPost {
  meta: BlogPostMeta;
  Content: BlogContent;
}

/** Artikel samt Text. Für Listen und Verweise genügt `blogMeta`. */
export function getBlogPost(slug: string): BlogPost | undefined {
  const mod = Object.values(modules).find(({ meta }) => meta.slug === slug);
  return mod && { meta: mod.meta, Content: mod.default };
}
