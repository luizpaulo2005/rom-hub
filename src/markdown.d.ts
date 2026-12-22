// .md vira string no build (turbopack.rules no next.config.ts)
declare module '*.md' {
  const content: string
  export default content
}
