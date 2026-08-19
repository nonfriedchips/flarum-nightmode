# Fork changes

Compared with `FriendsOfFlarum/nightmode` 1.6.0:

- Light and dark stylesheets are both preloaded with the initial page.
- Theme switching changes only the stylesheets' `media` rules, without
  changing `href` or requesting the other stylesheet during the switch.
- Account and per-device preferences retain the original `savePreferences()`
  and cookie behavior.

After changing frontend sources, rebuild `js/dist` with `npm run build` and
commit the generated bundles. The CI workflow verifies that source and bundles
remain synchronized.
