import Link from 'next/link'

// aviso no ponto de coleta (LGPD art. 9): o GitHub também cria conta
const PrivacyNote = () => (
  <p className="text-muted-foreground text-center text-xs">
    See how we handle your data in our{' '}
    <Link href="/privacy" className="underline underline-offset-4">
      privacy policy
    </Link>
    .
  </p>
)

export { PrivacyNote }
