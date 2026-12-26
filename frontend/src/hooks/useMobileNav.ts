import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/** Ab dieser Breite steht die Navigation in der Kopfzeile (wie --breakpoint-xl). */
const DESKTOP_QUERY = '(min-width: 1001px)';

/**
 * Zustand des Handy-Menüs. Beim Öffnen wandert der Fokus auf den ersten Link,
 * weil das Menü im DOM vor der Schaltfläche steht. Escape schließt das Menü und
 * gibt den Fokus an die Schaltfläche zurück. Es schließt auch beim
 * Tippen daneben, wenn der Fokus es verlässt und bei jedem Seitenwechsel, etwa
 * über die Zurück-Taste des Browsers.
 */
export function useMobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const { key } = useLocation();
  const [lastKey, setLastKey] = useState(key);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((value) => !value), []);

  if (key !== lastKey) {
    setLastKey(key);
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    navRef.current?.querySelector('a')?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      buttonRef.current?.focus();
    };
    // Tippen daneben oder Fokus außerhalb; die Schaltfläche schließt über ihren eigenen Klick.
    const handleOutside = ({ target }: Event) => {
      const isInside = [navRef, buttonRef].some(({ current }) => current?.contains(target as Node));
      if (!isInside) close();
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    desktop.addEventListener('change', close);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
      desktop.removeEventListener('change', close);
    };
  }, [isOpen, close]);

  return { isOpen, toggle, close, navRef, buttonRef };
}
