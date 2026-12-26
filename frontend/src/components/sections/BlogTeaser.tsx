import { Link } from 'react-router-dom';
import { blogMeta, dateLine } from '../../data/blogMeta';

export function BlogTeaser() {
  return (
    <section id="blog" className="section bg-tint">
      <div className="wrap">
        <h2 className="section-title text-center">Blog</h2>
        <ul className="mx-auto mt-8 max-w-[900px]">
          {blogMeta.map((meta) => (
            <li
              key={meta.slug}
              className="items-baseline justify-between gap-6 border-t border-line py-[15px] sm:flex"
            >
              <Link to={`/blog/${meta.slug}`} className="text-lg font-semibold text-primary hover:underline">
                {meta.title}
              </Link>
              <span className="block text-[15px] whitespace-nowrap text-muted">
                {dateLine(meta)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
