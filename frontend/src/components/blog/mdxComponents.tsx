import type { ComponentProps } from 'react';

const preClass =
  'my-6 overflow-x-auto rounded-lg border border-line bg-tint p-5 font-mono text-sm leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit';

const inlineCodeClass = 'rounded bg-tint px-1.5 py-0.5 font-mono text-[.88em] text-heading';

/* Lesebreite für Text, Codeblöcke nutzen die ganze Spalte */
const pClass = 'mb-5 max-w-[640px]';

const h2Class = 'mt-10 mb-3 text-[26px] leading-snug';
const h3Class = 'mt-8 mb-3 text-[21px] leading-snug';

const ulClass = 'mb-6 ml-6 max-w-[616px] list-disc';
const olClass = 'mb-6 ml-6 max-w-[616px] list-decimal';
const liClass = 'mb-2';

export const mdxComponents = {
  h2: (props: ComponentProps<'h2'>) => <h2 className={h2Class} {...props} />,
  h3: (props: ComponentProps<'h3'>) => <h3 className={h3Class} {...props} />,
  p: (props: ComponentProps<'p'>) => <p className={pClass} {...props} />,
  ul: (props: ComponentProps<'ul'>) => <ul className={ulClass} {...props} />,
  ol: (props: ComponentProps<'ol'>) => <ol className={olClass} {...props} />,
  li: (props: ComponentProps<'li'>) => <li className={liClass} {...props} />,
  strong: (props: ComponentProps<'strong'>) => <strong className="font-semibold text-heading" {...props} />,
  a: ({ href, children }: ComponentProps<'a'>) => (
    <a
      href={href}
      target={href?.startsWith('http') ? '_blank' : undefined}
      rel={href?.startsWith('http') ? 'noopener nofollow' : undefined}
      className="link"
    >
      {children}
    </a>
  ),
  code: (props: ComponentProps<'code'>) => <code className={inlineCodeClass} {...props} />,
  pre: (props: ComponentProps<'pre'>) => <pre className={preClass} tabIndex={0} {...props} />,
};
