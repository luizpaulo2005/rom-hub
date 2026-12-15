import type { Metadata } from 'next'

import { PageContent } from './_components/page-content'

const metadata: Metadata = {
  title: 'Choose your username',
}

const Page = () => {
  return <PageContent />
}

export { metadata, Page as default }
