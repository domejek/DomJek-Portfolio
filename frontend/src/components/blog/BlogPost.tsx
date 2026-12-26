import { Link, useParams } from 'react-router-dom';
import { getBlogPost } from '../../data/blog';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useStructuredData } from '../../hooks/useStructuredData';
import { truncate } from '../../lib/seo';
import { buildBlogPostingSchema } from '../../lib/structuredData';
import { mdxComponents } from './mdxComponents';

export function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPost(slug) : undefined;

  useStructuredData(
    post ? [{ id: 'blog-posting', data: buildBlogPostingSchema(post.meta) }] : [],
  );

  usePageMeta({
    title: post ? `${post.meta.title} – Dominik Jeksties` : 'Beitrag nicht gefunden – Dominik Jeksties',
    description: post
      ? truncate(post.meta.excerpt)
      : 'Der gesuchte Blog-Beitrag existiert nicht oder wurde verschoben.',
    path: `/blog/${post?.meta.slug ?? slug ?? ''}`,
    type: 'article',
    noindex: !post,
  });

  if (!post) {
    return (
      <div className="wrap section text-center">
        <h1 className="page-title mb-4">Beitrag nicht gefunden</h1>
        <p className="mb-6">
          Der gesuchte Blog-Beitrag existiert nicht oder wurde verschoben.
        </p>
        <Link to="/blog" className="link font-semibold">
          Zurück zum Blog
        </Link>
      </div>
    );
  }

  const { meta, Content } = post;

  return (
    <div>
      <header className="bg-tint py-12 md:py-16">
        <div className="wrap">
          <div className="mx-auto max-w-[720px]">
            <Link to="/blog" className="link mb-5 inline-block text-base">
              &larr; Zurück zum Blog
            </Link>
            <h1 className="page-title mb-4">{meta.title}</h1>
            <p className="text-[15px] text-muted">
              {meta.date}, {meta.readTime}
            </p>
            <p className="text-[15px] text-muted">{meta.tags.join(', ')}</p>
          </div>
        </div>
      </header>

      <article className="wrap pt-10 pb-16 md:pb-20">
        <div className="mx-auto max-w-[720px]">
          <Content components={mdxComponents} />
        </div>
      </article>
    </div>
  );
}
