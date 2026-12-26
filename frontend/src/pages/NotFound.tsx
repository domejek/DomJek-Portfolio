import { Link, useLocation } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFound() {
  const { pathname } = useLocation();

  usePageMeta({
    title: 'Seite nicht gefunden – Dominik Jeksties',
    description: 'Die aufgerufene Seite existiert nicht oder wurde verschoben.',
    path: pathname,
    noindex: true,
  });

  return (
    <div className="wrap section text-center">
      <h1 className="page-title mb-4">Seite nicht gefunden</h1>
      <p className="mb-7">Die aufgerufene Seite existiert nicht oder wurde verschoben.</p>
      <Link to="/" className="btn">
        Zur Startseite
      </Link>
    </div>
  );
}
