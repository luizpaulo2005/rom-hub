import type { Metadata } from 'next'

import { MarkdownContent } from '@/components/markdown'
import { PageHeader } from '@/components/page-header'
import { site } from '@/lib/site'

import { AnalyticsChoice } from './_components/analytics-choice'

const metadata: Metadata = {
  title: 'Privacy policy',
  description: `How ${site.name} handles your personal data.`,
}

const issuesUrl = `${site.repositoryUrl}/issues`

// política exigida pela LGPD (art. 9). Ao mudar o que o app coleta, revisar
// este texto e a data do PageHeader
const policy = `
## Who we are

${site.name} is an open-source project run by the maintainer of the [${site.name} repository](${site.repositoryUrl}). The maintainer is the controller of your personal data under Brazil's General Data Protection Law (LGPD, Law 13.709/2018).

## What we collect

- **Account:** name, username, email and password (stored only as a hash).
- **GitHub sign-in:** when you sign in with or connect GitHub, we receive your GitHub login, name, email and avatar URL. We never get access to your repositories.
- **Sessions:** the IP address and browser user agent of each signed-in session.
- **What you post:** projects, releases, comments, bug reports, device and maintainer requests and catalog submissions.
- **Visits:** we count page views with [Umami](https://umami.is), an open-source analytics tool that runs on our own server. It records the page, the site you came from, your browser, operating system, device type and country. It sets no cookies, does not keep your IP address and cannot follow you across other sites. If your browser sends Do Not Track, you are not counted.
- **Browser fingerprint, only if you accept:** [FingerprintJS](https://github.com/fingerprintjs/fingerprintjs) runs in your browser and turns its characteristics (such as screen, fonts and graphics) into an identifier. We send only that identifier to our own server. Umami uses it to recognize repeat visits to this site. To count release views, we store the release, the day and a one-way hash of the identifier that changes for every release and every day.

We do not use ads or tracking cookies. The only cookies keep you signed in. Your theme and your analytics choice stay in your browser's local storage.

## Why we use it

- **To run the service you signed up for** (LGPD art. 7, V): your account, sign-in and what you publish.
- **For security** (LGPD art. 7, IX, legitimate interest): IP addresses limit repeated sign-in attempts and help us investigate abuse. Role changes, deletions and removed comments are recorded in an audit log that only admins can see.
- **To improve the site** (LGPD art. 7, IX, legitimate interest): visit counts show which pages people use, without identifying anyone.
- **To recognize repeat visits and count release views** (LGPD art. 7, I, consent): the browser fingerprint. The site works the same if you decline, and you can change your mind at the end of this page.

We do not sell your data or use it for advertising.

## Who else receives it

- **Cloudflare** carries all traffic to the site, so it processes your IP address and requests.
- **GitHub** handles sign-in when you choose it.

Both are based in the United States, so your data is transferred outside Brazil (LGPD art. 33). Download links in releases point to external hosts, which have their own policies.

## How long we keep it

- Account data and what you post: until you delete your account.
- Sessions: they expire 30 days after your last visit, or when you sign out.
- Audit log: kept for security, including the usernames involved, even after an account is deleted.
- Release views: until the release is deleted.
- Visits in Umami, including the fingerprint identifier if you accepted it: for as long as we use the analytics. Withdrawing consent stops new collection.

## What happens when you delete your account

Your account, sessions, linked GitHub account and your device and maintainer requests are erased. Comments, bug reports and catalog submissions stay, because other people rely on them, but they are no longer linked to you and show as "Deleted user". If you own projects, delete them first.

## Your rights

Under LGPD art. 18 you can confirm and access your data, correct it, take it with you, have it deleted and learn who we share it with. You can also complain to the Brazilian data protection authority (ANPD).

- See your data and change your name under **Profile** in the user menu.
- Delete your account under **Profile** too.
- For anything else, [open an issue](${issuesUrl}) asking us to contact you. Issues are public: do not write personal data in them.

## Security incidents

If a breach may put you at risk, we will tell the affected users and the ANPD.

## Changes

When this policy changes, the date at the top changes too.

## Your analytics choice
`

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <PageHeader
        title="Privacy policy"
        description="Last updated December 22, 2026."
      />
      <MarkdownContent>{policy}</MarkdownContent>
      <div className="mt-4">
        <AnalyticsChoice />
      </div>
    </div>
  )
}

export { metadata, Page as default }
