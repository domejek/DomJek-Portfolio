import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { useStructuredData } from '../../hooks/useStructuredData';
import { buildPersonSchema, buildWebSiteSchema } from '../../lib/structuredData';
import { keepHashTargetAligned } from '../../lib/hashTarget';
import { scrollKey } from '../../lib/scrollKey';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function Layout() {
  const { key, hash } = useLocation();

  // Nur der erste Aufruf: Spätere Sprünge haben einen eigenen Schlüssel und die Schrift ist geladen.
  useEffect(() => (key === 'default' ? keepHashTargetAligned(hash) : undefined), [key, hash]);

  useStructuredData([
    { id: 'person', data: buildPersonSchema() },
    { id: 'website', data: buildWebSiteSchema() },
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollRestoration getKey={scrollKey} />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}