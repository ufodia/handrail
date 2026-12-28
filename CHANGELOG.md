# Changelog

Changes describe source versions; they do not imply a Web Store listing, published package or release tag.

## Unreleased

- Offer an explicitly reviewed, session-only target when a saved selector disappears and one exact tag, role and name match remains on the same page. Ambiguous matches still pause.

- Link the app back to the Selimoglu studio and keep one support link, in the footer.
- Give search engines and link previews an accurate title, description and share image, describe the tool in structured data, and link the page to its guide on selimoglu.org.
- Show what the tool takes, gives back and leaves to you below the app. The text is in the page itself, so it can be read without JavaScript.
- Send visitors from the old vercel.app address to the selimoglu.org one.

## 0.1.0 — Initial source version

### Added

- Manifest V3 extension with explicit active-tab recording and manual replay.
- Local saved-guide library and temporary recording/replay session storage.
- Bounded version 1 JSON import/export, instruction editing and step removal controls.
- Exact origin/path matching, restricted selectors and target tag/role/name checks.
- Document/token/progress-bound internal messages and serialized state updates.
- On-page highlighting, pause/resume/stop and missing/changed-target feedback.
- Reproducible extension ZIP build, original icons and static installation/practice pages.
- English usage, privacy, architecture, restoration and contribution documentation.

### Boundaries

Automatic clicks, form-value capture, permanent all-site permissions, cloud guide storage, embedded-frame/shadow-root controls and Web Store publication are outside this version.
