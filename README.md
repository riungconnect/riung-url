# Riung Connect short links (url.riungconnect.com)

Fork of [Sink](https://github.com/miantiao-me/Sink) that runs the Riung Connect link shortener at **https://url.riungconnect.com**. The main website `riungconnect.com` lives in a separate repo, `riungconnect/riung-website`. It's built on Sink: see [Sink's README](https://github.com/miantiao-me/Sink#readme) and [documentation](https://docs.sink.cool) for its full feature list and API.

## Setup

| What                     | Value                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| Cloudflare account       | riungconnect@gmail.com                                                                            |
| Worker                   | `sink`, custom domain `url.riungconnect.com` (name kept as upstream so fork syncs don't conflict) |
| D1 database              | `sink` (APAC), links                                                                              |
| KV namespace             | `riung-url`, redirect cache                                                                       |
| Analytics Engine dataset | `sink`, click stats                                                                               |
| Dashboard                | https://url.riungconnect.com/dashboard (log in with `NUXT_SITE_TOKEN`)                            |

`url.riungconnect.com/` opens the dashboard login. Short links are shared as `riungconnect.com/<slug>`: the riung-website Worker serves its own pages first and hands any other single-segment path to `sink` through a service binding. Unknown slugs and the main site's pages redirect to `riungconnect.com`.

## Changes from upstream

- `app/app.config.ts`: `riungSitePaths` lists the main site's top-level pages (`about`, `activities`, `cafe-partners`, `id`, ...). They're added to `reserveSlug`, so they can't be used as short links. **When riung-website adds a top-level page, add it here and redeploy.**
- `server/middleware/0.riung-site-paths.ts`: sends `/` to `/dashboard/login` (two upstream `/` home-URL tests in `tests/config.spec.ts` are skipped for this) and forwards those paths to the same page on the home URL, e.g. `url.riungconnect.com/about` → `riungconnect.com/about`.
- `app/app.config.ts` `shortLinkHost`: the dashboard shows and copies short links as `riungconnect.com/<slug>`.
- `tests/riung-site-paths.spec.ts`: tests for these.
- `nuxt.config.ts`: `pnpm dev` uses `wrangler.dev.jsonc` when it exists (see Local development).
- **Riung Connect branding:** name, description, links and social image in `app/app.config.ts`; logo, favicon and preview images in `public/` (same file names as upstream); copy in `i18n/locales/` and `server/utils/redirect-i18n.ts`. Internal names (Worker, D1, dataset, package, `NUXT_*` variables, MCP server id) still say `sink`.
- **Languages:** only English (`en-US`) and Indonesian (`id-ID`). Other locales are removed from `i18n/config.json`, `i18n/locales/` and `server/utils/redirect-i18n.ts`. Indonesian copy uses "kamu", like riungconnect.com.
- **Login page:** `app/layouts/login.vue` is a minimal shell (logo linking to riungconnect.com, language and theme switches, credit line) instead of Sink's default layout with its docs, API and GitHub links.
- **Credit:** the dashboard sidebar and the login footer link to Sink, the AGPL-3.0 license and this repo's source.

## License and credit

This is a modified version of [Sink](https://github.com/miantiao-me/Sink) by miantiao-me, licensed under [AGPL-3.0-only](LICENSE). Modifications © Riung Connect, under the same license; see [NOTICE](NOTICE). Keep this fork public, keep the in-app credit, and push every change that gets deployed.

## Configuration

Runtime settings are Worker secrets on `sink`; the same values are kept in a local, gitignored `.env`, so `pnpm dev` works too:

| Variable                                          | Purpose                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------- |
| `DEPLOY_D1_DATABASE_ID`, `DEPLOY_KV_NAMESPACE_ID` | Resource IDs, read at deploy time (`.env` only)                             |
| `NUXT_SITE_TOKEN`                                 | Dashboard and API login (secret)                                            |
| `NUXT_PUBLIC_HOME_URL`, `NUXT_NOT_FOUND_REDIRECT` | `https://riungconnect.com`                                                  |
| `NUXT_CF_ACCOUNT_ID`, `NUXT_CF_API_TOKEN`         | Analytics charts. The token only needs **Account Analytics: Read** (secret) |

Change a secret from a real terminal or the Cloudflare dashboard, not with Claude Code's `!` prefix: `wrangler secret put` gets no input there and silently saves an empty value.

```sh
pnpm exec wrangler secret put NUXT_CF_API_TOKEN --name sink
```

## Deploy

Changes land on `master` only through pull requests. A repository ruleset (**Protect master**) blocks direct pushes, force pushes and deleting `master`, and a PR can be merged only after the `check` job passes; merged branches are deleted automatically. GitHub Actions (`.github/workflows/deploy.yml`) runs lint, build and tests on every PR, and after each merge to `master` it runs them again and deploys to Cloudflare. A manual run is available from the Actions tab (**Check and deploy → Run workflow**).

The deploy job reads these from the repo settings:

| Name                     | Kind     | Value                                                                        |
| ------------------------ | -------- | ---------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`   | Secret   | Cloudflare API token: **Edit Cloudflare Workers** template plus **D1: Edit** |
| `CLOUDFLARE_ACCOUNT_ID`  | Variable | `eabfbe3ea856ee057c91acf740cc217b`                                           |
| `DEPLOY_D1_DATABASE_ID`  | Variable | D1 `sink` ID                                                                 |
| `DEPLOY_KV_NAMESPACE_ID` | Variable | KV `riung-url` ID                                                            |

To deploy by hand from a machine logged in to Wrangler:

```sh
pnpm install
pnpm build
pnpm db:migrate:remote
pnpm exec wrangler deploy .output/server/index.mjs --assets .output/public --config wrangler.deploy.jsonc --domain url.riungconnect.com
```

`pnpm db:migrate:remote` also writes the gitignored `wrangler.deploy.jsonc` from `.env`.

## Local development and tests

```sh
pnpm db:migrate:local   # once, creates the local D1 database
pnpm dev                # http://localhost:7465
```

By default `pnpm dev` takes its bindings from `wrangler.jsonc` and uses a local D1 database.

To use other bindings in dev, create a gitignored `wrangler.dev.jsonc`; `pnpm dev` uses it instead when it exists. For example, to connect D1 and KV remotely through Wrangler remote bindings (Wrangler must be logged in to the account above):

```jsonc
{
  "name": "sink",
  "compatibility_date": "2025-05-08",
  "compatibility_flags": ["nodejs_compat"],
  "ai": { "binding": "AI", "remote": true },
  "analytics_engine_datasets": [{ "binding": "ANALYTICS", "dataset": "sink" }],
  "kv_namespaces": [{ "binding": "KV", "id": "<DEPLOY_KV_NAMESPACE_ID>", "remote": true }],
  "d1_databases": [{ "binding": "DB", "database_name": "sink", "database_id": "<DEPLOY_D1_DATABASE_ID>", "migrations_dir": "drizzle", "remote": true }]
}
```

Remote bindings read and write the real links of `url.riungconnect.com`. Delete `wrangler.dev.jsonc` to go back to the local database.

Tests read `.env`. With the real `.env`, `NUXT_NOT_FOUND_REDIRECT` breaks one upstream redirect test, so run the suite with a temporary `.env` that holds only `NUXT_SITE_TOKEN=<any 8+ chars>`, after `pnpm build`:

```sh
pnpm build && pnpm test --run
```

## Updating from upstream Sink

GitHub's **Sync fork** button pushes straight to `master`, so the ruleset blocks it. Merge upstream on a branch and open a PR instead:

```sh
git switch master && git pull
git switch -c chore/sync-upstream
git fetch upstream
git merge upstream/master   # resolve conflicts, usually only in app/app.config.ts, nuxt.config.ts or this README
git push -u origin chore/sync-upstream
gh pr create --repo riungconnect/riung-url --base master
```

- Upstream changes to a removed locale show up as modify/delete conflicts: keep them deleted (`git rm -r i18n/locales/<locale>`).
- New upstream strings must be added to `en-US` and `id-ID` only; `pnpm locales:check` verifies both.
- Upstream changes to `public/` icons or `server/utils/redirect-i18n.ts`: keep the Riung version.
- This README only covers Riung Connect; Sink's own README content is removed. On conflicts here, keep the Riung version.

Run the tests locally before pushing. Merging the PR deploys it.
