// components/ui/markdown.tsx
// Rendu Markdown du contenu des contributeurs. react-markdown n'interprète pas
// le HTML brut : pas de script ni de balise injectée possible.
import ReactMarkdown, { type Components } from "react-markdown";

const components: Components = {
  h1: (p) => <h2 className="mb-3 mt-6 text-xl font-bold text-gray-900 first:mt-0" {...p} />,
  h2: (p) => <h2 className="mb-3 mt-6 text-xl font-bold text-gray-900 first:mt-0" {...p} />,
  h3: (p) => <h3 className="mb-2 mt-5 text-lg font-semibold text-gray-900 first:mt-0" {...p} />,
  p: (p) => <p className="mb-4 leading-7 text-gray-700 last:mb-0" {...p} />,
  ul: (p) => <ul className="mb-4 list-disc space-y-1 pl-6 text-gray-700" {...p} />,
  ol: (p) => <ol className="mb-4 list-decimal space-y-1 pl-6 text-gray-700" {...p} />,
  li: (p) => <li className="leading-7" {...p} />,
  a: ({ href, ...p }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
      {...p}
    />
  ),
  blockquote: (p) => (
    <blockquote className="mb-4 border-l-4 border-orange-200 pl-4 italic text-gray-600" {...p} />
  ),
  code: (p) => <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.9em] text-gray-800" {...p} />,
  pre: (p) => <pre className="mb-4 overflow-x-auto rounded-xl bg-gray-900 p-4 text-sm text-gray-100 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-gray-100" {...p} />,
  hr: () => <hr className="my-6 border-gray-200" />,
  img: ({ alt }) => <span className="text-sm italic text-gray-400">[image : {alt || "sans description"}]</span>,
};

export function Markdown({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`text-[15px] ${className}`}>
      <ReactMarkdown components={components} skipHtml>
        {children}
      </ReactMarkdown>
    </div>
  );
}
