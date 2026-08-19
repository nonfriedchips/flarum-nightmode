# Changelog

## 1.6.2 - 2026-08-19

- Apply theme changes locally before starting account preference requests.
- Prefer a valid theme cookie over the backend preference during page rendering.
- Add production-bundle regression tests for offline switching and preference precedence.

## 1.6.1 - 2026-08-19

- Preload both light and dark stylesheets with the initial page.
- Switch themes by updating stylesheet media rules without fetching CSS again.
- Preserve the original account and per-device preference semantics.
- Add frontend and PHP CI plus automated tagged GitHub releases.
