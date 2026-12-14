import { type NextRequest, NextResponse, type ProxyConfig } from 'next/server'

import { envServer } from '@/lib/env-server'

import { auth } from './auth'

const SIGN_IN = '/sign-in'
const SIGN_UP = '/sign-up'
const CHOOSE_USERNAME = '/choose-username'

// rotas que exigem login; o resto do site é público e não consulta a sessão
const privatePrefixes = ['/dashboard', CHOOSE_USERNAME]

const redirectTo = (request: NextRequest, pathname: string) => {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = ''

  return NextResponse.redirect(url)
}

export const proxy = async (request: NextRequest) => {
  const { pathname, searchParams } = request.nextUrl

  // o better-auth volta para o errorCallbackURL (/sign-in) com
  // ?error=signup_disabled quando o ALLOW_REGISTRATION está desligado
  if (pathname === SIGN_IN && searchParams.get('error') === 'signup_disabled') {
    return redirectTo(request, '/registration-disabled')
  }

  if (pathname === SIGN_UP && !envServer.ALLOW_REGISTRATION) {
    return redirectTo(request, SIGN_IN)
  }

  const isPrivate = privatePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )

  if (!isPrivate && pathname !== SIGN_IN) return NextResponse.next()

  const session = await auth.api.getSession({ headers: request.headers })

  if (pathname === SIGN_IN) {
    return session ? redirectTo(request, '/') : NextResponse.next()
  }

  if (!session) return redirectTo(request, SIGN_IN)

  const hasUsername = Boolean(session.user.username)

  if (pathname === CHOOSE_USERNAME) {
    return hasUsername ? redirectTo(request, '/') : NextResponse.next()
  }

  if (!hasUsername) return redirectTo(request, CHOOSE_USERNAME)

  return NextResponse.next()
}

export const config: ProxyConfig = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
}
