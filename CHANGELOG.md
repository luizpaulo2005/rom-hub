# rom-hub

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
