# CHANGELOG

```txt
Summary
  1. document grouping follow 'SemVer2.0' protocol
  2. use 'PATCH' as a minimum granularity
  3. use concise descriptions
  4. type: feat \ fix \ update \ perf \ remove \ docs \ chore
  5. version timestamp follow the yyyy.MM.dd format
```

## Unreleased

### Development

- GitHub Actions CI: type check, unit tests (Vitest, 34 tests) and build on pull requests and pushes to main
- Updated dependencies (@crxjs/vite-plugin 2.7 stable, Vite 6.4, @types/chrome); removed unused gulp and gulp-zip
- Filled in package.json description and author
- Repository housekeeping: SECURITY.md, CONTRIBUTING.md, issue and pull request templates, CODEOWNERS and Dependabot
- Release workflow: pushing a version tag builds reclip-release.zip and opens a draft GitHub release
- The manifest version now comes from package.json, so the two can no longer drift apart
- README: badges, Chrome Web Store link and how to load a local build; LICENSE now names the copyright holder

### Added

- Save YouTube Shorts and youtu.be links from the right-click menu
- Right-click on a video page (not only on a link) to save that video
- Keyboard shortcut Alt+Shift+S and a "Save video on this page" button in the popup
- Duplicate check: saving the same video again shows "already saved" instead of adding a second entry

### Changed

- Titles are fetched with YouTube oEmbed, falling back to the page's og:title and then the tab title
- Right-click menu and save notifications follow the language setting

### Fixed

- The saved-videos list page and the settings page now ask for the password when password protection is on (previously only the popup did)
- Thumbnail fallback image now works (inline `onerror` was blocked by the MV3 content security policy)
- "All videos deleted" message showed its key instead of the text

### Security

- Saved titles and URLs are rendered with `textContent` instead of `innerHTML`; only http(s) URLs are opened
- The unlock session is kept in `chrome.storage.session` (cleared when the browser closes) instead of `chrome.storage.local`
- Removed the unused YouTube content script and `web_accessible_resources`
- Removed template leftovers (unused HTML pages, message handler, type file)

## 1.0.1 [2025.05.19]

### Added

- Password protection feature
  - Secure access to saved videos with password
  - Session management for enhanced convenience
  - Password change functionality
  - Configurable session duration (1 minute to 24 hours)
- Enhanced multilingual support
  - Added password-related strings in 3 languages (Japanese, English, Chinese)

### Improved

- Improved password setting UI
  - More intuitive operation
  - Simplified design
- Enhanced security
  - Password hashing implementation
  - Session management implementation

## 1.0.0 [2025.05.04]

- Initial multilingual release (English, Japanese, Chinese)
- Save YouTube video links via right-click context menu
- View, delete, and bulk delete saved videos in popup and list page
- Popup and list page support language switching and persistent language setting
- Console log output can be toggled in a dedicated settings page
- Settings page accessible from both popup and list page
- Improved UI/UX for desktop and popup

## 0.0.0 [2025.05.03]

- feat: initial
- feat: generator by ![create-chrome-ext](https://github.com/guocaoyi/create-chrome-ext)
