import type { ReactNode } from 'react';

interface LegalPageProps {
  title: string;
  updatedAt: string;
  children: ReactNode;
}

export function LegalPage({ title, updatedAt, children }: LegalPageProps) {
  return (
    <div className="wrap py-12 md:py-16">
      <div className="mx-auto max-w-[640px]">
        <h1 className="page-title mb-2">
          {title}
        </h1>
        <p className="mb-10 text-[15px] text-muted">Stand: {updatedAt}</p>
        <div className="space-y-10">{children}</div>
      </div>
    </div>
  );
}

interface LegalSectionProps {
  title: string;
  children: ReactNode;
}

export function LegalSection({ title, children }: LegalSectionProps) {
  return (
    <section>
      <h2 className="mb-2 text-[21px]">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
