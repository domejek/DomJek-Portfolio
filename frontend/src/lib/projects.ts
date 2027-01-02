import { blogMeta } from '../data/blogMeta';
import type { BlogPostMeta, Project } from '../types';

/** Anzeigename, z. B. „Energiemarkt-Dashboard“ statt des Repository-Namens. */
export function projectTitle(project: Project): string {
  return project.title ?? project.name;
}

/** Eigene Unterseite, sonst das Repository, sonst kein Link. */
export function projectHref(project: Project): string | undefined {
  return project.slug ? `/projekte/${project.slug}` : project.github;
}

/**
 * Projekte der Startseite nach `homeRank`. Projekte ohne Rang erscheinen dort
 * nicht. Einträge mit Bild werden Karten, die übrigen stehen klein darunter.
 */
export function selectHomeProjects(projects: Project[]): { cards: Project[]; compact: Project[] } {
  const ranked = projects
    .filter((project) => project.homeRank !== undefined)
    .sort((a, b) => a.homeRank! - b.homeRank!);

  return {
    cards: ranked.filter((project) => project.image),
    compact: ranked.filter((project) => !project.image),
  };
}

/**
 * Ohne einen einzigen Rang bliebe der Projektbereich leer, etwa bei einer leeren Liste oder einer
 * alten Antwort aus dem Browser-Cache. Dann gelten die Ersatzdaten.
 */
export function withRankedProjects(projects: Project[], fallback: Project[]): Project[] {
  return projects.some((project) => project.homeRank !== undefined) ? projects : fallback;
}

/** Blogartikel zu einem Projekt, jeweils als Slug. */
const projectArticles: Record<string, string> = {
  energiemarktdarstellung: 'energiemarkt-visualisierung-python-plotly',
  'absences-grafana-kimai': 'kimai-abwesenheiten-grafana-visualisieren',
};

export function findProjectArticle(slug: string | undefined): BlogPostMeta | undefined {
  const article = slug ? projectArticles[slug] : undefined;
  return article ? blogMeta.find((meta) => meta.slug === article) : undefined;
}

export function findProject(projects: Project[], slug: string | undefined): Project | undefined {
  return slug ? projects.find((project) => project.slug === slug) : undefined;
}
