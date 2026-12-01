import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';

const components: Components = {
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const text = String(children ?? '');
    const lang = /language-([\w#+-]+)/.exec(className ?? '')?.[1];
    if (lang || text.includes('\n')) return <CodeBlock source={text.replace(/\n$/, '')} lang={lang} />;
    return <code className="inline-code">{children}</code>;
  },
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
};

/** Full Markdown (summaries, explanations). */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={`prose-study ${className ?? ''}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

/** Single-line Markdown (option text): no wrapping paragraph. */
export function InlineMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ ...components, p: ({ children: c }) => <>{c}</> }}>
      {children}
    </ReactMarkdown>
  );
}
