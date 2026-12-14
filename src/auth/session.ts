// sessão rolante: vale 30 dias e, a cada uso depois de 1 dia, renova para
// mais 30. Precisa ser igual na api e no web (duas instâncias do betterAuth)

const sessionConfig = {
  expiresIn: 60 * 60 * 24 * 30,
  updateAge: 60 * 60 * 24,
}

export { sessionConfig }
