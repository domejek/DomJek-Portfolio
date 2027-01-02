import type { Project, ProjectsResponse, TechItem, TechStackResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

/**
 * Lädt eine Liste und prüft sie. Nur ein Fehler führt in den Komponenten zu den Fallback-Daten,
 * eine durchgereichte Antwort ohne Liste ließe die Seite beim Rendern abstürzen.
 */
async function fetchList<T>(path: string, key: keyof T & string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`API request failed: ${res.status} ${res.statusText}`);
  }
  const body = await res.json();
  if (body?.success !== true || !Array.isArray(body[key])) {
    throw new Error(`Unexpected API response: ${path}`);
  }
  return body as T;
}

// Die Version gehört zum Aufbau der Daten: Browser dürfen alte Antworten bis zu 24 Stunden
// weiterverwenden (stale-while-revalidate). Bei geändertem Aufbau erhöhen.

export async function fetchProjects(): Promise<ProjectsResponse> {
  return fetchList<ProjectsResponse>('/api/projects?v=2', 'projects');
}

export async function fetchTechStack(): Promise<TechStackResponse> {
  return fetchList<TechStackResponse>('/api/tech-stack?v=2', 'techStack');
}

// Fallback-Daten für den Ausfall der API. Sie müssen `backend/data/*.json`
// entsprechen, api.test.ts vergleicht beides.
export const fallbackProjects: Project[] = [
  {
    name: 'DomJek-Portfolio',
    slug: 'domjek-portfolio',
    description: 'Diese Website: ein vorgerendertes React-Frontend und eine API mit Hono, beides ausgeliefert über Cloudflare Workers.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Hono', 'Cloudflare Workers'],
    github: 'https://github.com/domejek/DomJek-Portfolio',
  },
  {
    name: 'Absences Grafana Kimai',
    slug: 'absences-grafana-kimai',
    title: 'Kimai in Grafana',
    summary: 'Zeigt Abwesenheiten aus der Zeiterfassung als Übersicht fürs Team.',
    description: 'Visualisierung der Abwesenheiten aller Benutzer mit Wochenenden, Krankheiten, Urlaub und Feiertagen aus dem Zeiterfassungstool Kimai.',
    technologies: ['PHP', 'Grafana', 'Kimai', 'API'],
    github: 'https://github.com/domejek/Absences_Grafana_Kimai',
    homeRank: 4,
  },
  {
    name: 'DomJek-LaravelREST',
    slug: 'domjek-laravelrest',
    title: 'Aufgaben-API',
    summary: 'Aufgabenverwaltung mit Rollen und einer Abfrage überfälliger Aufgaben, abgesichert mit über 100 automatisierten Tests.',
    description: 'REST-API mit Laravel, um Projekte und Aufgaben anzulegen, zu ändern und zu löschen. Nutzer sehen nur ihre eigenen Aufgaben, Administratoren alle. Die Anmeldung läuft über Laravel Sanctum.',
    technologies: ['PHP', 'Laravel', 'REST API', 'MySQL'],
    github: 'https://github.com/domejek/DomJek-LaravelREST',
    homeRank: 5,
  },
  {
    name: 'DomJek-Energiemarktdarstellung',
    slug: 'energiemarktdarstellung',
    title: 'Energiemarkt-Dashboard',
    summary: 'Zeigt, woher Strom in Deutschland kommt, wie viel verbraucht wird und was er kostet, aus vier öffentlichen Quellen.',
    description: 'Dashboard zum deutschen Strommarkt mit sechs Themen: Erzeugung, Verbrauch, Preise, Wetter, Anlagen und Regelleistung. Das Backend führt Daten von SMARD, dem Deutschen Wetterdienst, dem Marktstammdatenregister und regelleistung.net zusammen. So lässt sich zum Beispiel ablesen, wie stark der Wind die Stromerzeugung bestimmt.',
    technologies: ['React', 'TypeScript', 'FastAPI', 'Python', 'Plotly'],
    image: 'energie',
    homeRank: 1,
  },
  {
    name: 'Raumbuchung',
    description: 'Räume suchen, als Favorit merken und buchen, auch als Serie. Die Anmeldung läuft per PIN.',
    technologies: ['React', 'TypeScript', 'Laravel'],
    github: 'https://github.com/domejek/DomJek-Buchungssytem',
    image: 'buchung',
    homeRank: 2,
  },
  {
    name: 'Praxis-Auslastung',
    description: 'Programmierprojekt, nicht im Einsatz: Wochenübersicht für eine erfundene Arztpraxis mit Auslastung, versäumten Terminen und Behandlungen.',
    technologies: ['Angular', 'TypeScript'],
    image: 'praxis',
    homeRank: 3,
  },
  {
    name: 'Click & Collect',
    description: 'Shopware-Plugin, mit dem Kunden im Checkout ein Abholfenster wählen.',
    technologies: ['PHP', 'Shopware'],
    github: 'https://github.com/domejek/DomJek-ShopwarePluginLearn',
    homeRank: 6,
  },
  {
    name: 'Quarkus-Rechner',
    description: 'Java-Dienst, der alle zehn Sekunden Zufallswerte abruft, Mittelwert und Abweichungen berechnet und in InfluxDB speichert.',
    technologies: ['Java', 'Quarkus', 'InfluxDB', 'Docker'],
    github: 'https://github.com/domejek/DomJek-QuarkusCalculator',
    homeRank: 7,
  },
];

export const fallbackTechStack: TechItem[] = [
  { name: 'PHP', category: 'Web', description: 'Server-seitige Entwicklung mit PHP 8+, Laravel Framework, Datenschnittstellen und Steuerungsprogramme.' },
  { name: 'JavaScript', category: 'Web', description: 'Frontend-Entwicklung, REST APIs und serverseitige Anwendungen mit Node.js.' },
  { name: 'TypeScript', category: 'Web' },
  { name: 'React', category: 'Web', description: 'Moderne Webanwendungen mit React Framework und responsive Design.' },
  { name: 'Angular', category: 'Web' },
  { name: 'Tailwind CSS', category: 'Web' },
  { name: 'Kirby CMS', category: 'Web', description: 'Headless/dateibasiertes CMS über Kirby, responsive Websites und Template-Entwicklung mit HTML/CSS/JavaScript.' },
  { name: 'PostgreSQL', category: 'Daten', description: 'Betrieb und Optimierung mit Fokus auf Performance und Datenstabilität.' },
  { name: 'InfluxDB', category: 'Daten', description: 'Zeitreihen für Monitoring.' },
  { name: 'MySQL', category: 'Daten', description: 'Relationale Datenbanken für Web-Anwendungen.' },
  { name: 'Python', category: 'Daten', description: 'Scripting, Datenauswertung und Analysen für Monitoring-Workflows und Automatisierung.' },
  { name: 'Plotly', category: 'Daten' },
  { name: 'Grafana', category: 'Monitoring', description: 'Monitoring-Infrastruktur mit Dashboards, Telegraf, MQTT und Modbus-Integration.' },
  { name: 'Telegraf', category: 'Monitoring' },
  { name: 'MQTT', category: 'Monitoring' },
  { name: 'Modbus', category: 'Monitoring' },
  { name: 'Docker', category: 'Betrieb und Sprachen', description: 'Containerisierung und Management für konsistente Entwicklungs- und Produktionsumgebungen.' },
  { name: 'GitHub Actions', category: 'Betrieb und Sprachen' },
  { name: 'Ubuntu', category: 'Betrieb und Sprachen', description: 'Linux/Ubuntu-Server Administration und Webserver-Konfiguration.' },
  { name: 'Perl', category: 'Betrieb und Sprachen' },
];
