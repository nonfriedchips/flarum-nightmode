# Night Mode for Flarum

[![CI](https://github.com/nonfriedchips/flarum-nightmode/actions/workflows/frontend.yml/badge.svg)](https://github.com/nonfriedchips/flarum-nightmode/actions)
[![Release](https://img.shields.io/github/v/release/nonfriedchips/flarum-nightmode)](https://github.com/nonfriedchips/flarum-nightmode/releases)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A maintained fork of [FriendsOfFlarum Night Mode](https://github.com/FriendsOfFlarum/nightmode) for Flarum 1.x.

This fork preloads both light and dark stylesheets with the initial page and switches their `media` rules in the browser. A theme choice is written to a session cookie and applied before the account preference request starts, so changing themes neither waits for the network nor requests the alternate CSS asset.

## Installation

Add this repository as a Composer VCS source, then install the extension under its compatible package name:

```sh
composer config repositories.nonfriedchips-nightmode vcs https://github.com/nonfriedchips/flarum-nightmode
composer require fof/nightmode:^1.6.2
```

## Updating

```sh
composer update fof/nightmode
```

## Behavior

- Signed-in account choices are still persisted through `savePreferences()`, asynchronously after the local switch.
- A theme cookie takes priority during the current browser session; without it, the backend account preference is used.
- Guest and per-device choices remain cookie-only.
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
