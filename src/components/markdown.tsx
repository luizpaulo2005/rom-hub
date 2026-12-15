import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

// estilos por elemento (sem plugin de typography). Links externos abrem em
// outra aba e não passam reputação (texto de usuário)
const components: Components = {
  h1: ({ node: _node, ...props }) => (
    <h3 className="mt-6 text-lg font-semibold first:mt-0" {...props} />
  ),
  h2: ({ node: _node, ...props }) => (
    <h3 className="mt-6 text-base font-semibold first:mt-0" {...props} />
  ),
  h3: ({ node: _node, ...props }) => (
    <h4 className="mt-4 text-sm font-semibold first:mt-0" {...props} />
  ),
  p: ({ node: _node, ...props }) => (
    <p className="mt-3 leading-relaxed first:mt-0" {...props} />
  ),
  ul: ({ node: _node, ...props }) => (
    <ul className="mt-3 list-disc space-y-1 pl-5 first:mt-0" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="mt-3 list-decimal space-y-1 pl-5 first:mt-0" {...props} />
  ),
  a: ({ node: _node, ...props }) => (
    <a
      className="underline underline-offset-4"
      target="_blank"
      rel="noopener noreferrer nofollow ugc"
      {...props}
    />
  ),
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      className="text-muted-foreground mt-3 border-l-2 pl-4 first:mt-0"
      {...props}
    />
  ),
  code: ({ node: _node, ...props }) => (
    <code
      className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]"
      {...props}
    />
  ),
  pre: ({ node: _node, ...props }) => (
    <pre
      className="bg-muted mt-3 overflow-x-auto rounded-lg p-3 text-xs first:mt-0 [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="mt-3 overflow-x-auto first:mt-0">
      <table className="w-full text-left" {...props} />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th className="border-b px-2 py-1 font-medium" {...props} />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="border-b px-2 py-1" {...props} />
  ),
  hr: ({ node: _node, ...props }) => <hr className="my-6" {...props} />,
}

// markdown de usuário (changelog, bugs): HTML cru é descartado, imagens não
// são carregadas (evita pixel de rastreio) e URLs passam pelo
// defaultUrlTransform, que barra javascript: e afins
const MarkdownContent = ({ children }: { children: string }) => (
  <div className="text-sm break-words">
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={components}
      skipHtml
      disallowedElements={['img']}
    >
      {children}
    </Markdown>
  </div>
)

export { MarkdownContent }
