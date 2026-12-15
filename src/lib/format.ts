const units = ['B', 'KB', 'MB', 'GB', 'TB']

// 1288490188 → "1.2 GB" (base 1024, como os gerenciadores de arquivo)
const formatBytes = (bytes: number) => {
  const exponent = Math.min(
    Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)),
    units.length - 1,
  )
  const value = bytes / 1024 ** exponent

  return `${exponent ? value.toFixed(1) : value} ${units[exponent]}`
}

export { formatBytes }
