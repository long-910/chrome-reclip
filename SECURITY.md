# Security Policy

## Supported versions

Only the latest version published on the
[Chrome Web Store](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii)
receives security fixes.

## Reporting a vulnerability

Please do **not** open a public issue for security problems.

Report it privately from the repository's **Security** tab →
[Report a vulnerability](https://github.com/long-910/chrome-reclip/security/advisories/new).
Include the ReClip version, the steps to reproduce and the impact you expect.

You will get a first answer within 7 days. When a fix is released, the advisory is published
with credit to the reporter unless you ask otherwise.

## Scope

ReClip stores saved videos and the optional password hash only in the browser's local
extension storage and sends nothing to its own servers. Reports about these areas are
especially welcome:

- Bypassing the password protection
- Script injection through saved titles or URLs
- Permissions or host access broader than needed
