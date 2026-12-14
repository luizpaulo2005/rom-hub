const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// "Pixel Experience Plus" → "pixel-experience-plus"; remove acentos e
// troca qualquer sequência fora de [a-z0-9] por um hífen
const slugify = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export { slugify, slugPattern }
