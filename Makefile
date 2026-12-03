# The commands people run. `make help` lists them.

.PHONY: help hooks install dev dev-firefox build test e2e lint lint-workflows check icons site site-serve og

help:
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | sed -E 's/:.*## /\t/' | expand -t 18

hooks: ## Use the hooks in .githooks (once per clone)
	git config core.hooksPath .githooks
	git config blame.ignoreRevsFile .git-blame-ignore-revs
	@echo "Hooks installed from .githooks. Undo with: git config --unset core.hooksPath"

install: ## Install the locked dependencies
	pnpm install --frozen-lockfile

dev: ## Start Chrome with Rivo loaded and live reload
	pnpm dev

dev-firefox: ## Start Firefox with Rivo loaded and live reload
	pnpm dev:firefox

build: ## Build Chrome and Firefox, then check the manifests
	bash scripts/ci/build.sh

test: ## Run the unit and component tests
	bash scripts/ci/test.sh

e2e: build ## Run the Playwright smoke test on the Chrome build
	bash scripts/ci/e2e.sh

lint: ## Prettier, ESLint, tsc, shellcheck and shfmt (needs Docker)
	bash scripts/ci/lint.sh

lint-workflows: ## actionlint and zizmor on .github (needs Docker)
	bash scripts/ci/lint-workflows.sh

check: lint test e2e ## Every check that CI runs, except the workflow linters

icons: ## Render assets/icon.svg to public/icon/*.png
	node scripts/render-icons.mjs

site: ## Build the website into _site
	bash scripts/ci/build-site.sh

site-serve: site ## Build the website and serve it at http://localhost:8000
	python3 -m http.server 8000 -d _site

og: ## Render the website social card images
	node scripts/render-og.mjs
