## Tasks

- `TASKS.md` in the project root holds the task list. The file is not tracked by Git.
- Write the task in `TASKS.md` before starting the work.
- Add new tasks to the "Open" section using `[ ]`.
- Change the task to `[~]` immediately before starting work.
- When the task is complete, move it to the "Done" section and mark it `[x]`.
- Do not mark a task as done until the requested work is complete and verified.
- Add newly discovered work to the "Open" section instead of doing it silently.
- If newly discovered work is required to complete the current task, add it as a subtask of the current task.
- Do not modify files or behavior that are unrelated to the current task.

## Notes

- `notes/` in the project root holds plans, research, decisions, and notes for future work. The folder is not tracked by Git.
- Use one Markdown file per topic.
- Do not put project notes anywhere else.

## Documentation

- Write code comments and technical documentation in ASD-STE100 Simplified Technical English where practical.
- Update `README.md` when new behavior is added or existing behavior is changed.
- Keep the setup and usage instructions in `README.md` up to date.
- Do not document behavior that does not exist.

## Writing

- Write page content and blog posts in a clear, natural, human tone.
- Avoid generic AI phrasing, filler, unnecessary repetition, and exaggerated claims.
- Do not mention AI unless the content specifically requires it.
- Use American English.
- Always use Chicago Manual of Style title case for page titles.
- Do not use the `—` character in sentences.

### Blog Posts

- Optimize content for search intent, semantic relevance, readability, useful headings, natural keyword usage, and appropriate metadata.
- Do not use keyword stuffing or sacrifice readability for SEO.
- Always end the post with a `Summary` section that summarizes the entire post in clear language.

## Committing

When making a Git commit:

- Use a concise imperative commit subject.
- Follow conventional commit-writing practices used by the project.
- Do not add a commit body.
- Do not include your name or the agent name in the commit message.
- Do not add a `Co-authored-by` trailer.

## Starter Kit

This product follows the shared rules in the private repository `radestsam/ai-starter-kit`.

- Follow the kit for the stack, CI/CD, deploys, server setup, formatting, security, backups, and monitoring.
- Read a kit doc with the GitHub CLI before you change one of those areas:

    ```bash
    gh api repos/radestsam/ai-starter-kit/contents/<path> -H "Accept: application/vnd.github.raw"
    ```

- Start with `INDEX.md` of the kit. It maps each task and each question to one doc and the files it names. Read only what it points to.
- Each kit doc starts with a header: **Read this when**, **Files**, **Related**. Check the header before you read the rest.
- If the GitHub CLI cannot reach the kit (no login, or no international internet), say so. Do not guess what the kit says.
- Do not change the release process, the deploy gate, or the security controls without a written reason.
- Write each difference from the kit, and the reason, in `README.md` under "Deviations From the Starter Kit".

## Project

Rivo is a WXT, Preact and TypeScript browser extension. It replaces the New Tab page with a local to-do list in English and Persian.

- Read `docs/decisions.md` before a change. Do not reopen a settled decision without the maintainer.
- Read `docs/architecture.md` for the layers, the storage layout, and where code goes.
- `docs/BUILD_PLAN.md` holds the scope, the non-goals, and the roadmap.

## Project Rules

- Do not add network requests, remote assets, analytics, or permissions. The manifest has `permissions: ["storage"]` only. `scripts/check-manifest.mjs` checks it.
- Code in `src/domain/` must not import `wxt` or browser APIs.
- Put every UI string in both `src/i18n/en.ts` and `src/i18n/fa.ts`.
- Use CSS logical properties. Give task text `dir="auto"`.
- Do not render task text as HTML.
- A change to the stored data shape needs a schema bump and a migration in `src/platform/storage/schema.ts`.

## Commands

```bash
make hooks        # once per clone
make check        # every check that CI runs, without the workflow linters
pnpm dev          # Chrome with Rivo loaded
```
