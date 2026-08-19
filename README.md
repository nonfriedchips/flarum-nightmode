# Night Mode for Flarum

[![CI](https://github.com/nonfriedchips/flarum-nightmode/actions/workflows/frontend.yml/badge.svg)](https://github.com/nonfriedchips/flarum-nightmode/actions)
[![Release](https://img.shields.io/github/v/release/nonfriedchips/flarum-nightmode)](https://github.com/nonfriedchips/flarum-nightmode/releases)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A maintained fork of [FriendsOfFlarum Night Mode](https://github.com/FriendsOfFlarum/nightmode) for Flarum 1.x.

The original account and per-device preference behavior is preserved. This fork preloads both light and dark stylesheets with the initial page and switches their `media` rules in the browser. Changing themes therefore does not replace a stylesheet URL or request the alternate CSS asset at switch time.

## Installation

Add this repository as a Composer VCS source, then install the extension under its compatible package name:

```sh
composer config repositories.nonfriedchips-nightmode vcs https://github.com/nonfriedchips/flarum-nightmode
composer require fof/nightmode:^1.6.1
```

## Updating

```sh
composer update fof/nightmode
```

## Behavior

- `savePreferences()` continues to persist signed-in user choices.
- Guest and per-device cookie behavior remains unchanged.
- Both theme stylesheets are preloaded during the initial page request.
- Theme changes only update the already-loaded stylesheets' `media` rules.
- The existing `fofnightmodechange` event remains available to integrations.

## Integrating with `fof/nightmode` from another extension

Each time the mode is switched from `day` to `night` (and vice versa), a `fofnightmodechange` event is dispatched. An extension can then listen to this event to react to this change, like so:

```js
if (flarum.extensions["fof-nightmode"]) {
  document.addEventListener("fofnightmodechange", (event) => {
    if (event.detail == "day") {
      console.log("day mode");
    } else {
      console.log("night mode");
    }
  });
}
```

## Credits

This fork retains the original MIT license and copyright notices. The extension was created and maintained upstream by [FriendsOfFlarum](https://github.com/FriendsOfFlarum).
