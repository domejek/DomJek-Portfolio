import type { Location } from 'react-router-dom';

/**
 * Schlüssel, unter dem die Scrollposition gemerkt wird. Nach jedem vollständigen Laden heißt
 * `location.key` "default", unabhängig von der Seite. Ohne Pfad und Sprungmarke würde die Position
 * der vorigen Seite übernommen und ein Direktaufruf wie /#about nicht springen.
 */
export function scrollKey({ key, pathname, hash }: Location): string {
  return key === 'default' ? pathname + hash : key;
}
