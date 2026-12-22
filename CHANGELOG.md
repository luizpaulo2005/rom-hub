# rom-hub

## 0.27.0

### Minor Changes

- d0e1c42: Show the changelog of every version on the status page

## 0.26.0

### Minor Changes

- d5e2005: Mark projects as official or unofficial, shown on project cards, project and release pages and My projects

## 0.25.0

### Minor Changes

- c0914fb: Count release views and recognize repeat visits in Umami with FingerprintJS, only after the visitor accepts it in a consent banner, and describe it in the privacy policy

## 0.24.1

### Patch Changes

- 26dba27: Update the plan's infrastructure table with the current ports, the Umami service and the production domain

## 0.24.0

### Minor Changes

- 5756fb4: Add cookieless Umami analytics: compose services under the "analytics" profile, proxied through the app's own domain and described in the privacy policy

## 0.23.0

### Minor Changes

- 770b156: Record role changes, deletions and comment moderation in an audit log that admins can browse

## 0.22.0

### Minor Changes

- e1e51dc: Invite users to become maintainers with a banner at the top of the feed, showing the review state while a request is pending

## 0.21.0

### Minor Changes

- 8e7efd5: Split the specs, variants and checks editor rows into two lines on mobile so every field stays readable

## 0.20.0

### Minor Changes

- 5e8c86c: Make the layout readable on mobile: drawer menu in the header, padded footer and scrollable tab lists

## 0.19.0

### Minor Changes

- 671c495: Let users ask to become maintainers, with an admin review queue that promotes them on accept

## 0.18.0

### Minor Changes

- 4a99209: Let users delete their account from the profile dialog
- 2933057: Add a privacy policy page, linked from the footer, sign-in and sign-up

## 0.17.5

### Patch Changes

- 6411ffe: Limit the admin role to the user permissions the app uses, dropping impersonate, set-password and delete from /api/auth/admin
- af492b1: Read the client IP from cf-connecting-ip so auth rate limiting keys on the real visitor
- 2d1a482: Send security headers (nosniff, frame denial, referrer policy) and hide X-Powered-By

## 0.17.4

### Patch Changes

- 578dd3e: Move deploy working directory to /home/luizp/www/rom-hub

## 0.17.3

### Patch Changes

- 2b5b821: Add README and .env.example

## 0.17.2

### Patch Changes

- 82e1298: Fix lint errors and keep the remember plugin files out of ESLint

## 0.17.1

### Patch Changes

- 177e2ec: Add the deploy workflow for the Gitea runner and the pm2 config: standalone build on 127.0.0.1:6900, migrations before each build

## 0.17.0

### Minor Changes

- 6dc8db2: Add the Users page: admins see every account and change its role between user, maintainer and admin, except their own

## 0.16.1

### Patch Changes

- c8ac856: Format notices and status code with Prettier

## 0.16.0

### Minor Changes

- 71320d4: Add the status page: web, database (with latency) and Cloudflare Tunnel checks cached for 30 seconds, the app version, and active and upcoming notices, linked from the footer

## 0.15.0

### Minor Changes

- cd47209: Add notices: admins publish, schedule, edit, end and delete announcements in a new Notices page, and active warning and critical notices show as a banner on every page

## 0.14.0

### Minor Changes

- 7cc67ad: Add bug reports: signed-in users report bugs on public releases and follow them in My requests, project owners triage them in a new Reports tab of My bugs (accept, duplicate or reject), track release comments as bugs, mark open bugs as fixed from the release page, and bugs show who reported them

## 0.13.0

### Minor Changes

- 7cbe5cc: Add discussion threads to public projects and releases: signed-in users comment and reply one level deep, authors edit and delete their own comments, project owners and admins moderate, comments are rate limited and feed cards show the comment count

### Patch Changes

- 404564c: Format code with Prettier

## 0.12.0

### Minor Changes

- 0b65fca: Add device requests: any user can ask for a device and follow it in My requests, and admins accept (optionally linking a catalog device) or reject them in a new Approvals tab

## 0.11.0

### Minor Changes

- 457309f: Turn the home page into a paginated feed of published projects, releases and status changes, with a short hero for visitors who are not signed in

## 0.10.0

### Minor Changes

- acca76a: Add public project and release pages with changelog, downloads, supported variants, checks and the bugs open or fixed in each release, plus a sitemap of all public pages

## 0.9.0

### Minor Changes

- bfad92a: Add public Brands, Devices and ROMs pages with device specs, variants, supported status and public projects

## 0.8.0

### Minor Changes

- 74b5efb: Record feed activities when projects and releases are first published and when public projects change status

### Patch Changes

- 1e175f9: Add react-markdown and remark-gfm to render changelogs and descriptions
- 3b5c626: Keep releases in the project where they were created, so their checks and bugs stay consistent
- 28aba80: Rename route groups to (app) and (auth), so public pages share the app layout

## 0.7.0

### Minor Changes

- 0d52252: Add release checks, copied from the previous release as untested, and the My bugs page where maintainers track known issues by found in and fixed in releases
- 32435ae: Add projects and releases with supported variants and files, and the My projects and My releases pages where maintainers manage their own builds

### Patch Changes

- 5711dba: Disable Next.js agent rules generation
- 273b15f: Plan bug reports with triage and tracking comments as bugs

## 0.6.0

### Minor Changes

- 45ccc5e: Add the Catalog page where admins edit approved brands, devices, variants and ROMs and change ROM status
- 7d763a8: Add the Approvals page where admins review pending catalog submissions, approving them or rejecting with a reason

### Patch Changes

- 1c8437b: Run catalog form submissions and reviews through React Query mutations

## 0.5.0

### Minor Changes

- 165d792: Add the catalog schema (brands, devices, device variants, ROMs) with approval fields and the My submissions page to submit and edit catalog items
- e18310c: Cap dialogs at 85vh with a fixed header and footer and a scrollable body
- f527537: Add error and global error pages with a retry action
- 2fbd378: Add a not-found page

## 0.4.0

### Minor Changes

- 693589d: Add the footer with the app version linking to its GitHub release
- e0c0e5a: Add the Brands link to the header navigation
- 57b38fd: Add site metadata with title template, Open Graph image, generated icons, theme color, robots and sitemap

## 0.3.0

### Minor Changes

- ad956ed: Add sign-in, sign-up, choose-username and registration-disabled pages, with a proxy that protects private routes
- 3bf1d83: Store auth dates as `timestamptz` and add the initial database migration
- 9a9fe2e: Add GitHub sign-in, reusing the GitHub login as username when valid and available, and make `user` the default role
- fbe3dfd: Add the header with navigation, theme toggle, role-based user menu and a profile dialog with name editing and GitHub account linking
- 2047b85: Add toast notifications and a navigation progress bar
- c029215: Add timezone-aware date helpers driven by `NEXT_PUBLIC_TIMEZONE`

## 0.2.0

### Minor Changes

- 8bfcfd4: Add Better Auth with admin roles (pending, user, maintainer, admin) and auth schema
