# Contributing to ReClip

Thanks for your interest in improving ReClip. Bug reports, ideas and pull requests are welcome.

## Reporting

- **Bugs and ideas:** open an [issue](https://github.com/long-910/chrome-reclip/issues/new/choose) using the template.
- **Security problems:** report them privately as described in [SECURITY.md](SECURITY.md).

## Development

Requirements: Node.js 20 or later (CI uses 22).

```sh
npm ci
npm run dev         # Vite dev server with hot reload
npm run typecheck   # type check
npm test            # unit tests (Vitest)
npm run build       # output the extension to build/
```

Load the `build/` folder from `chrome://extensions` with **Developer mode → Load unpacked**.

## Pull requests

1. Create a branch from `main` (for example `fix/thumbnail`, `feat/export`).
2. Keep the change focused, and add or update tests in `tests/` when you change logic.
3. Add UI text to all three locales (`src/i18n.ts` and `_locales/{en,ja}`) where needed.
4. Add a line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md) for user-facing changes.
5. Make sure `npm run typecheck`, `npm test` and `npm run build` pass. CI runs them on every pull request.

Code style follows `.prettierrc` (`npm run fmt`).

## Releasing (maintainer)

1. Update `version` in `package.json` (the manifest reads it from there) and move the
   **Unreleased** notes in `CHANGELOG.md` under the new version.
2. Merge to `main`, then push a tag with the same version, for example `1.1.0`.
3. The **Release** workflow checks the version, runs the tests, builds `reclip-release.zip`
   and creates a **draft** GitHub release with the zip attached.
4. Review and publish the draft release, then upload the zip to the Chrome Web Store.
