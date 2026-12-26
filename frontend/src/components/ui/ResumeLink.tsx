import type { ReactNode } from 'react';
import { personal } from '../../data/personal';
import { Icon } from './Icons';

/** Download des Lebenslaufs mit Pfeil-Symbol. */
export function ResumeLink({ className, children }: { className: string; children: ReactNode }) {
  return (
    <a href={personal.resumePdf} download className={className}>
      <Icon name="download" width={19} height={19} strokeWidth={2.2} />
      {children}
    </a>
  );
}
