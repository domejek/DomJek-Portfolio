export interface PersonalInfo {
  name: string;
  /** Anzeige-Rolle im Einstieg. */
  role: string;
  /** Jobtitel für strukturierte Daten (schema.org `jobTitle`). */
  jobTitle: string;
  /** Zeile unter der Rolle im Einstieg. */
  subtitle: string;
  email: string;
  phone: string;
  phoneHref: string;
  /** Fachliche Schwerpunkte für schema.org `knowsAbout`. */
  knowsAbout: string[];
  githubUrl: string;
  linkedinUrl: string;
  resumePdf: string;
  profileImage: string;
  description: string;
}

export interface TimelineEntry {
  title: string;
  /** Unternehmen oder Schule mit Ort. */
  place: string;
  period: string;
}

export interface ExperienceEntry {
  company: string;
  period: string;
  topics: { title: string; description: string }[];
}

export interface TechItem {
  name: string;
  category: string;
  description?: string;
}

export type ProjectImageKey = 'energie' | 'buchung' | 'praxis';

export interface Project {
  /** Name des Repositorys oder Projekts. */
  name: string;
  /** Anzeigename, falls er vom Namen abweicht. */
  title?: string;
  description: string;
  /** Kurztext für die Startseite, sonst gilt `description`. */
  summary?: string;
  technologies: string[];
  github?: string;
  /** Nur Projekte mit Slug haben eine eigene Seite unter `/projekte/<slug>`. */
  slug?: string;
  image?: ProjectImageKey;
  /** Platz auf der Startseite. Ohne Angabe erscheint das Projekt dort nicht. */
  homeRank?: number;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  date: string;
  /** Optionales ISO-Datum (YYYY-MM-DD) für schema.org, überschreibt `date`. */
  datePublished?: string;
  /** Optionales Beitragsbild für Social Cards und JSON-LD. */
  image?: string;
  readTime: string;
  tags: string[];
}

export interface TechStackResponse {
  success: boolean;
  techStack: TechItem[];
  count: number;
}

export interface ProjectsResponse {
  success: boolean;
  projects: Project[];
  count: number;
}

/** Freie Startzeiten (UTC-ISO) je Kalendertag (`YYYY-MM-DD`) in der Zeitzone des Besuchers. */
export type SlotsByDate = Record<string, string[]>;

export interface BookingRequest {
  /** Frei formulierter Anlass. */
  topic: string;
  duration: number;
  start: string;
  timeZone: string;
  name: string;
  email: string;
  company: string;
  message: string;
  /** Honeypot – bleibt bei echten Besuchern leer. */
  website: string;
}

export interface BookingResult {
  /** `pending`: wartet auf Bestätigung, `accepted`: direkt gebucht. */
  status: string;
  start: string;
  end: string;
}
