type Submitter = { name: string; username: string | null } | null

// @username quando existe; autor apagado (submittedBy null) vira texto fixo
const submitterLabel = (submitter: Submitter) => {
  if (!submitter) return 'Deleted user'

  return submitter.username ? `@${submitter.username}` : submitter.name
}

export { submitterLabel }
