# Fork changes

Compared with `FriendsOfFlarum/nightmode` 1.6.0:

- Light and dark stylesheets are both preloaded with the initial page.
- Theme switching changes only the stylesheets' `media` rules, without
  changing `href` or requesting the other stylesheet during the switch.
- Theme choices are written to a session cookie and applied before an account
  `savePreferences()` request starts, so the visual switch never waits for it.
- Initial page rendering prefers a valid theme cookie, then falls back to the
  backend account preference and finally the configured default.
- Account choices still use `savePreferences()`; guest and per-device choices
  remain cookie-only.
- Frontend CI executes regression tests against the production bundle.

After changing frontend sources, rebuild `js/dist` with `npm run build` and
commit the generated bundles. The CI workflow verifies that source and bundles
remain synchronized.
