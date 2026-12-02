# CI/CD

> **Read this when:** You change a workflow, make a release, or debug a CI job.  
> **Files:** `.githooks/`, `.github/workflows/pages.yml`, `scripts/ci/build-site.sh`, `Makefile`, `.github/workflows/`, `.github/zizmor.yml`, `.github/actions/setup/`, `.github/dependabot.yml`, `scripts/ci/`, `scripts/check-manifest.mjs`  
> **Related:** [release-checklist.md](release-checklist.md), [decisions.md](decisions.md)

The workflows hold almost no logic. Each step calls a script in `scripts/ci/`, so
`bash scripts/ci/<name>.sh` on your machine runs the same check as CI.

## When it runs

| Event                                                                   | Workflow      | What runs                                                                      |
| ----------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------ |
| Pull request to `main`, push to `main`                                  | `ci.yml`      | Lint, workflow lint, tests, both builds, manifest check, Playwright smoke test |
| Push to `main` that changes `site/`, the fonts or the icons; manual run | `pages.yml`   | Builds `_site` and publishes it to GitHub Pages                                |
| Push of a tag `vX.Y.Z`                                                  | `release.yml` | All checks again, then zips and a GitHub Release                               |

## Jobs and scripts

| Job                                | Script                                       | What it does                                                                                                                               |
| ---------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Format, lint & types               | `lint.sh`                                    | Prettier, ESLint, `tsc --noEmit`, shellcheck and shfmt                                                                                     |
| Lint workflows                     | workflow steps (`lint-workflows.sh` locally) | actionlint and zizmor                                                                                                                      |
| Unit & component tests             | `test.sh`                                    | Vitest                                                                                                                                     |
| Build, manifest check & smoke test | `build.sh`, `e2e.sh`                         | Chrome and Firefox builds, `check-manifest.mjs`, Playwright in Chromium with the extension loaded                                          |
| Publish GitHub Release             | `release.sh`                                 | Checks the tag matches `package.json` and is on `main`, zips both builds and the Firefox sources, writes SHA-256 sums, creates the release |

`check-manifest.mjs` fails the build if a manifest has any permission other than
`storage`, host access, background code, content scripts or a custom CSP.

The smoke test also fails if the page makes any request outside the extension.

## Make a release

1. Set `version` in `package.json` and move the **Unreleased** notes in `CHANGELOG.md`
   under the new version. Merge that to `main`.
2. Tag the merge commit:

    ```bash
    git checkout main && git pull
    git tag -a v0.1.0 -m "v0.1.0"
    git push origin v0.1.0
    ```

3. Follow [release-checklist.md](release-checklist.md) for the store uploads.

## Rules for the workflow files

Keep these rules.

- **Pin every action by commit SHA**, with the version in a comment. Dependabot updates them.
- **Give the token `contents: read`.** Only the release job asks for `contents: write`, and
  only the Pages deploy job asks for `pages: write` and `id-token: write`.
- **Set `persist-credentials: false` on every checkout.**
- **Never write `${{ ... }}` into a `run` block.** Pass values through `env:`. zizmor checks this.
- **Cancel superseded runs for pull requests only.** A release run is never cancelled.
- **Run every linter from an image pinned by digest.** The digests are in
  `scripts/ci/lib.sh` and in `ci.yml`. Dependabot does not see
  them: bump the digest and the version in the comment together.
- **Disable a zizmor rule only with a reason** in `.github/zizmor.yml`. Today only
  `self-repository` is off: it asks for the new `$/` local-action syntax, which
  actionlint does not accept yet.

## Dependabot

Weekly, with a 7-day cooldown, minor and patch updates grouped per ecosystem. TypeScript
stays below 6.1 until typescript-eslint supports newer versions.

## Local Checks

`make hooks` installs `.githooks/`. The pre-commit hook formats staged files with
Prettier and shfmt and runs shellcheck. The pre-push hook runs Prettier, ESLint, tsc,
Vitest and shellcheck. `git push --no-verify` skips it. `make check` runs the CI
scripts; `make lint-workflows` runs actionlint and zizmor. Both need Docker.
