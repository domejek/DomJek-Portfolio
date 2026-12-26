import type { TechItem } from '../types';

export interface TechGroup {
  category: string;
  items: TechItem[];
}

/**
 * Ersatzdaten bei einer leeren Liste oder bei Einträgen mit unbekannter Kategorie, etwa aus einer
 * alten Antwort im Browser-Cache. Die Gruppen der Startseite wären sonst leer oder durchmischt.
 */
export function withKnownCategories(items: TechItem[], fallback: TechItem[]): TechItem[] {
  const known = new Set(fallback.map(({ category }) => category));
  return items.length > 0 && items.every(({ category }) => known.has(category)) ? items : fallback;
}

/** Gruppiert nach Kategorie, in der Reihenfolge des ersten Auftretens. */
export function groupByCategory(items: TechItem[]): TechGroup[] {
  const groups: TechGroup[] = [];
  for (const item of items) {
    const group = groups.find(({ category }) => category === item.category);
    if (group) group.items.push(item);
    else groups.push({ category: item.category, items: [item] });
  }
  return groups;
}
