import { useEffect, useState } from 'react';
import { fallbackTechStack, fetchTechStack } from '../../lib/api';
import { groupByCategory, withKnownCategories } from '../../lib/techStack';
import { BrandIcon } from '../ui/BrandIcon';

export function TechStack() {
  const [items, setItems] = useState(fallbackTechStack);

  useEffect(() => {
    let cancelled = false;

    fetchTechStack()
      .then(({ techStack }) => {
        if (!cancelled) setItems(withKnownCategories(techStack, fallbackTechStack));
      })
      .catch(() => {
        // API nicht erreichbar: Die Fallback-Daten bleiben stehen.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="tech" className="section bg-tint">
      <div className="wrap">
        <h2 className="section-title text-center">Tech-Stack</h2>
        <div className="mt-11 grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
          {groupByCategory(items).map((group) => (
            <div key={group.category}>
              <h3 className="mb-2 text-[19px] text-primary">{group.category}</h3>
              <ul>
                {group.items.map(({ name }) => (
                  <li key={name} className="flex items-center gap-3.5 py-[7px] leading-[1.4]">
                    <BrandIcon name={name} size={25} />
                    <b>{name}</b>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
