# Security Policy

## Supported Versions

Only the latest release of Rivo receives fixes.

## Reporting a Vulnerability

Please report security problems privately through
[GitHub private vulnerability reporting](https://github.com/radestsam/rivo/security/advisories/new).
Do not open a public issue.

Include the browser and version, the Rivo version, and the steps to reproduce. You can
expect a first answer within 7 days.

## Scope

Rivo has no server, account or network access. Useful reports include:

- task text or an imported file that runs script or injects HTML in the New Tab page;
- an import file that changes stored data without the confirmation step;
- any request that leaves the browser;
- a permission in a built manifest beyond `storage`.

Someone with access to your operating-system account or browser profile can read Rivo's
data. That is a known limit, described in [PRIVACY.md](PRIVACY.md), not a vulnerability.
