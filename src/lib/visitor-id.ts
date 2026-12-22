let visitorId: Promise<string | null> | undefined

const loadVisitorId = async () => {
  try {
    const { load } = await import('@fingerprintjs/fingerprintjs')
    // monitoring manda estatística de uso para a FingerprintJS
    const agent = await load({ monitoring: false })
    const result = await agent.get()

    return result.visitorId
  } catch {
    return null
  }
}

// só chamar depois do consentimento. Calcula uma vez por carregamento; null
// se a lib falhar ou for bloqueada
const getVisitorId = () => (visitorId ??= loadVisitorId())

export { getVisitorId }
