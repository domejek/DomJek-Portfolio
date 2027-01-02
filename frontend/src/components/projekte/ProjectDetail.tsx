import { Link, useParams } from 'react-router-dom';
import { projectGallery, projectImages, type ProjectImage } from '../../data/projectImages';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useProjects } from '../../hooks/useProjects';
import { findProject, findProjectArticle, projectTitle } from '../../lib/projects';
import { truncate } from '../../lib/seo';
import { TechTags } from '../ui/TechTags';

const headingClass = 'mt-9 mb-2 text-[23px]';

function Screenshot({ image, isLazy = false }: { image: ProjectImage; isLazy?: boolean }) {
  return (
    <figure className="mt-7">
      <img
        src={image.src}
        alt={image.alt}
        width={1200}
        height={750}
        loading={isLazy ? 'lazy' : undefined}
        className="rounded-lg border border-line"
      />
      {image.caption && (
        <figcaption className="mt-2 text-[15px] text-muted">
          {image.caption}
          {image.isCcBy && (
            <>
              {', '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/deed.de"
                target="_blank"
                rel="noopener license"
                className="link"
              >
                CC BY 4.0
              </a>
            </>
          )}
          .
        </figcaption>
      )}
    </figure>
  );
}

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { projects, isSettled } = useProjects();
  const project = findProject(projects, slug);

  usePageMeta({
    title: project ? `${projectTitle(project)} – Dominik Jeksties` : 'Projekt nicht gefunden – Dominik Jeksties',
    description: project
      ? truncate(project.description)
      : 'Das gesuchte Projekt existiert nicht oder wurde verschoben.',
    path: `/projekte/${project?.slug ?? slug ?? ''}`,
    noindex: isSettled && !project,
  });

  const relatedPost = findProjectArticle(slug);

  if (!project) {
    return (
      <div className="wrap section text-center">
        <h1 className="page-title mb-4">Projekt nicht gefunden</h1>
        <Link to="/#projects" className="link font-semibold">
          Zurück zu den Projekten
        </Link>
      </div>
    );
  }

  const image = project.image && projectImages[project.image];
  const gallery = project.image ? (projectGallery[project.image] ?? []) : [];
  const columnClass = `mx-auto ${image ? 'max-w-[900px]' : 'max-w-[720px]'}`;

  return (
    <div>
      <header className="bg-tint py-12 md:py-16">
        <div className="wrap">
          <div className={columnClass}>
            <Link to="/#projects" className="link mb-5 inline-block text-base">
              &larr; Zurück zu den Projekten
            </Link>
            <h1 className="page-title">{projectTitle(project)}</h1>
            {image && <Screenshot image={image} />}
          </div>
        </div>
      </header>

      <div className="wrap pb-16 md:pb-20">
        <div className={columnClass}>
          <h2 className={headingClass}>Über das Projekt</h2>
          <p className="max-w-[640px]">{project.description}</p>

          <h2 className={headingClass}>Technologien</h2>
          <TechTags tags={project.technologies} />

          {gallery.length > 0 && (
            <>
              <h2 className={headingClass}>Weitere Ansichten</h2>
              {gallery.map((view) => (
                <Screenshot key={view.src} image={view} isLazy />
              ))}
            </>
          )}

          {(project.github || relatedPost) && (
            <>
              <h2 className={headingClass}>Weiterführend</h2>
              {project.github && (
                <p className="mb-2">
                  Quellcode auf GitHub:{' '}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener nofollow"
                    className="link wrap-anywhere"
                  >
                    {project.github.replace('https://', '')}
                  </a>
                </p>
              )}
              {relatedPost && (
                <p>
                  Blogartikel:{' '}
                  <Link to={`/blog/${relatedPost.slug}`} className="link">
                    {relatedPost.title}
                  </Link>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
