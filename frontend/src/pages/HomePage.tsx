import { About } from '../components/sections/About';
import { BlogTeaser } from '../components/sections/BlogTeaser';
import { Contact } from '../components/sections/Contact';
import { Experience } from '../components/sections/Experience';
import { Hero } from '../components/sections/Hero';
import { Messwerte } from '../components/sections/Messwerte';
import { Projects } from '../components/sections/Projects';
import { TechStack } from '../components/sections/TechStack';
import { usePageMeta } from '../hooks/usePageMeta';

const summary =
  'Full-Stack-Entwickler für Web, Daten und Monitoring. PHP, TypeScript, JavaScript, Python und Grafana. Aus Hagen, gern auch remote.';

export function HomePage() {
  usePageMeta({
    title: 'Dominik Jeksties – Softwareentwickler aus Hagen',
    description: `Dominik Jeksties, ${summary}`,
    socialDescription: summary,
    path: '/',
  });

  return (
    <>
      <Hero />
      <Projects />
      <Messwerte />
      <Experience />
      <TechStack />
      <About />
      <BlogTeaser />
      <Contact />
    </>
  );
}
