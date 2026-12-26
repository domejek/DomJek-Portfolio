import { BrandIcon } from './BrandIcon';

/** Technologien eines Projekts, mit Logo, sofern eines hinterlegt ist. */
export function TechTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[15px]">
      {tags.map((tag) => (
        <li key={tag} className="flex items-center gap-[7px]">
          <BrandIcon name={tag} size={17} />
          {tag}
        </li>
      ))}
    </ul>
  );
}
