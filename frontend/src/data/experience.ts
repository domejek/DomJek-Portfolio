import type { ExperienceEntry } from '../types';

export const experience: ExperienceEntry[] = [
  {
    company: 'Centeo',
    period: 'seit 2026',
    topics: [
      {
        title: 'Neuer Besucherbereich',
        description:
          'Seit dem Umbau geht die Nachbearbeitung von Kundenbesuchen 30\u00a0% schneller. Außerdem setze ich die Website responsiv um.',
      },
      {
        title: 'Projektplanung',
        description:
          'Ich übernehme Kommunikation und Planung zwischen dem Unternehmen und einem externen Dienstleister.',
      },
    ],
  },
  {
    company: 'Upside Consulting',
    period: '2024 bis 2026',
    topics: [
      {
        title: 'Monitoring für Batterie-Container',
        description:
          'Über 30 Standorte lieferten Messwerte per MQTT und Modbus. Telegraf sammelte sie ein, InfluxDB speicherte sie, Grafana zeigte sie.',
      },
      {
        title: 'Schnittstellen und Datenbanken',
        description:
          'PHP-Schnittstellen und Steuerungsprogramme mit automatisierten Tests entwickelt, PostgreSQL-Datenbanken betrieben und optimiert, Daten mit Python ausgewertet.',
      },
    ],
  },
  {
    company: 'ISL Internet Sicherheitslösungen',
    period: '2021 bis 2024',
    topics: [
      {
        title: 'Netzwerkzugangskontrolle ARP-GUARD',
        description:
          'In der Ausbildung habe ich an der Engine mitentwickelt, in Perl und JavaScript, und Third-Level-Support geleistet.',
      },
      {
        title: 'Abschlussprojekt: automatischer Netzwerkreport',
        description:
          'Das System erstellt Reports mit Diagrammen als PDF und verschickt sie nach Zeitplan per E-Mail. Die Daten liegen in PostgreSQL.',
      },
    ],
  },
];
