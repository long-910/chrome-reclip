# ReClip

[![CI](https://github.com/long-910/chrome-reclip/actions/workflows/ci.yml/badge.svg)](https://github.com/long-910/chrome-reclip/actions/workflows/ci.yml)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/pgkejilkahilhncnighindfakoecmcii?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) | [日本語 (Japanese)](README.ja.md) | [中文 (Chinese)](README.zh.md)

---

## Overview

**ReClip** is a Chrome extension that lets you save YouTube video links with a right-click ("Save to ReClip") and view them later in a popup list.  
You can also toggle console log output in the popup settings.

### Features

- Save YouTube video links (including Shorts and youtu.be) from the right-click menu
- Save the video you are watching with Alt+Shift+S or the popup button
- View saved videos in a popup
- Delete videos individually or all at once
- Toggle log output (in settings)
- Multilingual support (English, Japanese, Chinese)
- Password protection
  - Secure access to saved videos with password
  - Enhanced convenience with session management
  - Password change functionality
  - Configurable session duration (1 minute to 24 hours)

### Install

Install ReClip from the [Chrome Web Store](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii).

### Usage

1. Right-click a YouTube video link → "Save to ReClip"
2. Open the popup to view saved videos
3. Change language/log output in the top-right settings
4. When password protection is enabled:
   - Set password on first access
   - Password authentication required for subsequent access
   - No re-authentication needed during session

---

## Development & Build

```sh
npm ci
npm run typecheck   # type check
npm test            # unit tests (Vitest)
npm run build       # output the extension to build/
npm run zip         # create reclip-release.zip for the Chrome Web Store
```

To try a local build, open `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked** → `build/`.

GitHub Actions runs the type check, tests and build on every pull request and push to main.
See [CONTRIBUTING.md](CONTRIBUTING.md) for the pull request and release flow, and [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

---

## License

[MIT](LICENSE)
