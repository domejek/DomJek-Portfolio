import { Link } from 'react-router-dom';
import { projectImages } from '../../data/projectImages';
import { useProjects } from '../../hooks/useProjects';
import { projectHref, projectTitle, selectHomeProjects } from '../../lib/projects';
import type { Project } from '../../types';
import { TechTags } from '../ui/TechTags';

function ProjectName({ project }: { project: Project }) {
  const href = projectHref(project);
  const title = projectTitle(project);

  if (!href) return title;
  if (href.startsWith('/')) {
    return (
      <Link to={href} className="title-link">
        {title}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener nofollow" className="title-link">
      {title}
    </a>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const image = project.image && projectImages[project.image];

  return (
    <article className="overflow-hidden rounded-lg border border-line bg-card sm:max-[960px]:grid sm:max-[960px]:grid-cols-[2fr_3fr]">
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          width={1200}
          height={750}
          loading="lazy"
          className="border-b border-line sm:max-[960px]:h-full sm:max-[960px]:border-r sm:max-[960px]:border-b-0 sm:max-[960px]:object-cover sm:max-[960px]:object-left"
        />
      )}
      <div className="px-6 pt-[22px] pb-[26px]">
        <h3 className="mb-2 text-[21px]">
          <ProjectName project={project} />
        </h3>
        <p className="mb-4">{project.summary ?? project.description}</p>
        <TechTags tags={project.technologies} />
      </div>
    </article>
  );
}

export function Projects() {
  const { projects } = useProjects();
  const { cards, compact } = selectHomeProjects(projects);

  return (
    <section id="projects" className="section">
      <div className="wrap">
        <h2 className="section-title text-center">Projekte</h2>
        <p className="section-intro">Eigene Anwendungen, von der Schnittstelle bis zur Oberfläche.</p>
        <div className="grid gap-5 min-[960px]:grid-cols-3 min-[960px]:gap-[26px]">
          {cards.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
        <div className="mt-10 grid gap-x-[26px] md:grid-cols-2">
          {compact.map((project) => (
            <div key={project.name} className="border-t border-line py-[18px]">
              <h3 className="text-lg">
                <ProjectName project={project} />
              </h3>
              <p>{project.summary ?? project.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
