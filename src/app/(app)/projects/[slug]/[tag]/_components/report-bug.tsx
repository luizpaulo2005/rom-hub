import { Bug } from 'lucide-react'
import Link from 'next/link'

import { getSession } from '@/auth/permission'
import { buttonVariants } from '@/components/ui/button'

import { ReportBugButton } from './report-bug-dialog'

type ReportBugProps = {
  releaseId: string
  variants: { id: string; model: string; region: string | null }[]
}

// regra 14: reportar exige login; sem sessão o botão leva ao /sign-in
const ReportBug = async ({ releaseId, variants }: ReportBugProps) => {
  if (!(await getSession())) {
    return (
      <Link
        href="/sign-in"
        className={buttonVariants({ variant: 'outline', size: 'sm' })}
      >
        <Bug />
        Report a bug
      </Link>
    )
  }

  return <ReportBugButton releaseId={releaseId} variants={variants} />
}

export { ReportBug }
