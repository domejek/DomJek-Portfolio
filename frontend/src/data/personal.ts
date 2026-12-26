import type { PersonalInfo } from '../types';
import { portraitLarge } from './portraitImages';

export const personal: PersonalInfo = {
  name: 'Dominik Jeksties',
  role: 'Full-Stack-Entwickler für Web, Daten und Monitoring',
  jobTitle: 'Softwareentwickler',
  subtitle: 'PHP, TypeScript, JavaScript, Python und Grafana. Aus Hagen, gern auch remote.',
  email: 'dominik@jeksties.de',
  phone: '+49 175 9310672',
  phoneHref: 'tel:+491759310672',
  knowsAbout: [
    'PHP',
    'Laravel',
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Python',
    'PostgreSQL',
    'InfluxDB',
    'Grafana',
    'Monitoring',
    'Docker',
    'REST APIs',
    'Kirby CMS',
  ],
  githubUrl: 'https://github.com/domejek',
  linkedinUrl: 'https://www.linkedin.com/in/dominik-jeksties-0162a7216/',
  resumePdf: '/lebenslauf.pdf',
  profileImage: portraitLarge,
  description:
    'Full-Stack-Entwickler für Web, Daten und Monitoring mit Erfahrung in PHP-Schnittstellen, PostgreSQL, InfluxDB und Grafana.',
};
