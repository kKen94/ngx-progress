# Security policy

## Supported versions

Security fixes go into the latest release of `@kken94/ngx-progress`.

## Reporting a vulnerability

Do not open a public issue. Report the vulnerability privately on GitHub: open the
[Security tab](https://github.com/kKen94/ngx-progress/security) of the repository and choose **Report a vulnerability**.

Include the affected version, whether you use the Angular library or the web component, a description of the problem
and, if you can, a minimal reproduction. The fix is released together with a GitHub security advisory that credits the
reporter, unless they prefer otherwise.

## Verifying a release

From version 3 on, every release is built from this repository on GitHub Actions and published on npm with provenance,
from a tag that the maintainer signed with an SSH key of their GitHub account: the release workflow refuses any other
tag.

- In a project that installs the package, `npm audit signatures` checks the registry signatures and the provenance
  attestations of the installed packages.
- `npm view @kken94/ngx-progress@<version> dist.attestations` shows the attestations of a version.
- Each [GitHub release](https://github.com/kKen94/ngx-progress/releases) carries the published tarball and its SHA-256
  checksum in `SHA256SUMS`. The package has no dependencies, and the checks of a release fail if it gets one.
