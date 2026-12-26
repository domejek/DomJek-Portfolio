import { Link } from 'react-router-dom';
import { personal } from '../../data/personal';
import { useMobileNav } from '../../hooks/useMobileNav';
import { toggleTheme } from '../../lib/theme';
import { Icon } from '../ui/Icons';

const navItems = [
  { label: 'Projekte', to: '/#projects' },
  { label: 'Messwerte', to: '/#messwerte' },
  { label: 'Erfahrung', to: '/#skills' },
  { label: 'Tech-Stack', to: '/#tech' },
  { label: 'Über mich', to: '/#about' },
  { label: 'Blog', to: '/blog' },
];

const navLinkClass =
  'border-line py-[13px] text-lg hover:text-primary max-xl:not-first:border-t xl:py-0 xl:text-base';
const iconButtonClass =
  'grid h-11 w-11 cursor-pointer place-items-center rounded-md hover:bg-[rgb(127_150_175/.2)]';

export function Navbar() {
  const { isOpen, toggle, close, navRef, buttonRef } = useMobileNav();

  return (
    <header className="sticky top-0 z-20 border-b border-line-soft bg-page">
      <div className="wrap flex h-[70px] items-center justify-between">
        <Link to="/" onClick={close} className="text-[19px] font-[750] text-heading">
          {personal.name}
        </Link>

        <nav
          ref={navRef}
          id="main-nav"
          aria-label="Hauptnavigation"
          className={`${
            isOpen
              ? 'absolute inset-x-0 top-full flex max-h-[calc(100dvh-70px)] flex-col overflow-y-auto overscroll-contain border-b border-line bg-page px-5 py-1.5'
              : 'hidden'
          } xl:static xl:flex xl:max-h-none xl:overflow-visible xl:flex-row xl:gap-[30px] xl:border-0 xl:p-0`}
        >
          {navItems.map(({ label, to }) => (
            <Link key={to} to={to} onClick={close} className={navLinkClass}>
              {label}
            </Link>
          ))}
          {/* Auf schmalen Geräten fehlt in der Kopfzeile der Platz für die Schaltfläche. */}
          <Link to="/#contact" onClick={close} className={`${navLinkClass} sm:hidden`}>
            Kontakt
          </Link>
        </nav>

        <div className="flex items-center gap-3.5">
          <Link to="/#contact" onClick={close} className="btn max-sm:hidden">
            Kontakt
          </Link>
          <button
            type="button"
            onClick={() => toggleTheme()}
            aria-label="Zwischen hell und dunkel wechseln"
            className={iconButtonClass}
          >
            <Icon name="moon" width={23} height={23} className="dark:hidden" />
            <Icon name="sun" width={23} height={23} className="hidden dark:block" />
          </button>
          <button
            ref={buttonRef}
            type="button"
            onClick={toggle}
            aria-label="Menü"
            aria-expanded={isOpen}
            aria-controls="main-nav"
            className={`${iconButtonClass} xl:hidden`}
          >
            <Icon name="menu" width={23} height={23} />
          </button>
        </div>
      </div>
    </header>
  );
}
