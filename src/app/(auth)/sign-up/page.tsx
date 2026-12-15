import type { Metadata } from 'next'

import { PageContent } from './_components/page-content'

const metadata: Metadata = {
  title: 'Sign up',
}

// com ALLOW_REGISTRATION desligado, o proxy redireciona para /sign-in
const Page = () => {
  return <PageContent />
}

export { metadata, Page as default }
