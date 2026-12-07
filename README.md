## Riung Connect short links (url.riungconnect.com)

Fork of [Sink](https://github.com/miantiao-me/Sink) that runs the Riung Connect link shortener at **https://url.riungconnect.com**. The main website `riungconnect.com` lives in a separate repo, `riungconnect/riung-website`. Sink's original README follows below.

### Setup

| What                     | Value                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| Cloudflare account       | riungconnect@gmail.com                                                                            |
| Worker                   | `sink`, custom domain `url.riungconnect.com` (name kept as upstream so fork syncs don't conflict) |
| D1 database              | `sink` (APAC), links                                                                              |
| KV namespace             | `riung-url`, redirect cache                                                                       |
| Analytics Engine dataset | `sink`, click stats                                                                               |
| Dashboard                | https://url.riungconnect.com/dashboard (log in with `NUXT_SITE_TOKEN`)                            |

`/`, unknown slugs, and the main site's pages all redirect to `riungconnect.com`.

### Changes from upstream

- `app/app.config.ts`: `riungSitePaths` lists the main site's top-level pages (`about`, `activities`, `cafe-partners`, `id`, ...). They're added to `reserveSlug`, so they can't be used as short links. **When riung-website adds a top-level page, add it here and redeploy.**
- `server/middleware/0.riung-site-paths.ts`: forwards those paths to the same page on the home URL, e.g. `url.riungconnect.com/about` → `riungconnect.com/about`.
- `tests/riung-site-paths.spec.ts`: tests for both.
- `nuxt.config.ts`: `pnpm dev` uses `wrangler.dev.jsonc` when it exists (see Local development).
- **Riung Connect branding:** name, description, links and social image in `app/app.config.ts`; logo, favicon and preview images in `public/` (same file names as upstream); copy in `i18n/locales/` and `server/utils/redirect-i18n.ts`. Internal names (Worker, D1, dataset, package, `NUXT_*` variables, MCP server id) still say `sink`.
- **Languages:** only English (`en-US`) and Indonesian (`id-ID`). Other locales are removed from `i18n/config.json`, `i18n/locales/` and `server/utils/redirect-i18n.ts`. Indonesian copy uses "kamu", like riungconnect.com.
- **Credit:** the dashboard sidebar and the login footer link to Sink, the AGPL-3.0 license and this repo's source.

### License and credit

This is a modified version of [Sink](https://github.com/miantiao-me/Sink) by miantiao-me, licensed under [AGPL-3.0-only](LICENSE). Modifications © Riung Connect, under the same license; see [NOTICE](NOTICE). Keep this fork public, keep the in-app credit, and push every change that gets deployed.

### Configuration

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

### Deploy

Changes land on `master` through pull requests. GitHub Actions (`.github/workflows/deploy.yml`) runs lint, build and tests on every PR, and after each merge to `master` it runs them again and deploys to Cloudflare. A manual run is available from the Actions tab (**Check and deploy → Run workflow**).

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

### Local development and tests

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

### Updating from upstream Sink

```sh
git fetch upstream
git merge upstream/master   # resolve conflicts, usually only in app/app.config.ts, nuxt.config.ts or this README
```

- Upstream changes to a removed locale show up as modify/delete conflicts: keep them deleted (`git rm -r i18n/locales/<locale>`).
- New upstream strings must be added to `en-US` and `id-ID` only; `pnpm locales:check` verifies both.
- Upstream changes to `public/` icons or `server/utils/redirect-i18n.ts`: keep the Riung version.

Then run the tests, deploy, and push.

---

# ⚡ Sink

**A Simple, Speedy, Secure, and Serverless Link Shortener with Analytics, Running Entirely on Cloudflare.**

[Website](https://sink.cool) · [Documentation](https://docs.sink.cool) · [API Reference](https://sink.cool/_docs/scalar)

<a href="https://trendshift.io/repositories/20331" target="_blank">
  <img
    src="https://trendshift.io/api/badge/repositories/20331"
    alt="miantiao-me/Sink | Trendshift"
    width="250"
    height="55"
  />
</a>
<a href="https://news.ycombinator.com/item?id=40843683" target="_blank">
  <img
    src="https://hackernews-badge.vercel.app/api?id=40843683"
    alt="Featured on Hacker News"
    width="250"
    height="55"
  />
</a>
<a href="https://hellogithub.com/repository/57771fd91d1542c7a470959b677a9944" target="_blank">
  <img
    src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=57771fd91d1542c7a470959b677a9944&claim_uid=qi74Zp23wYKeAVB&theme=neutral"
    alt="Featured｜HelloGitHub"
    width="250"
    height="55"
  />
</a>
<a href="https://www.uneed.best/tool/sink" target="_blank">
  <img
    src="https://www.uneed.best/POTW1.png"
    alt="Uneed Badge"
    width="250"
    height="55"
  />
</a>

[<img src="https://devin.ai/assets/deepwiki-badge.png" alt="DeepWiki" height="20"/>](https://deepwiki.com/miantiao-me/Sink)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F69652?style=flat&logo=cloudflare&logoColor=white)
![Nuxt](https://img.shields.io/badge/Nuxt-00DC82?style=flat&logo=nuxtdotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn/ui-000000?style=flat&logo=shadcnui&logoColor=white)
![License](https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat)

![Hero](./public/image.png)

---

## ✨ Features

- **🔗 URL Shortening:** Compress your URLs to their minimal length.
- **📈 Analytics:** Monitor link analytics and gather insightful statistics.
- **☁️ Serverless:** Deploy without the need for traditional servers.
- **🎨 Customizable Slug:** Support personalized slugs, UTM parameters, and optional case-sensitive slug matching through configuration.
- **🪄 AI Assistance:** Optionally use Cloudflare Workers AI to generate slugs and OpenGraph metadata from page content.
- **⏰ Link Control:** Set expirations, passwords, and unsafe-link warning pages.
- **📱 Smart Routing:** Redirect visitors by device or country.
- **🖼️ Social Preview:** Customize social previews with titles, descriptions, and images.
- **📊 Near-real-time Analytics:** Display a live 3D globe and event logs using 10-second analytics polling and client-side replay, not SSE or WebSocket.
- **🔲 QR Code:** Generate QR codes for your short links.
- **📦 Import/Export:** Transfer links via JSON and export access analytics via CSV.
- **🌍 Multi-language:** Full i18n support for dashboard and redirect pages.

> [!TIP]
> **Who is Sink for?**
>
> Sink focuses on **individuals and small teams** who want a simple, self-hosted shortener on Cloudflare.
>
> For professional / business needs (managed service, multi-user, SLA, and more), use **[S.EE](https://sink.cool/see)**.

## 🪧 Demo

Experience the demo at [Sink.Cool](https://sink.cool/dashboard). Log in using the Site Token below:

```txt
Site Token: SinkCool
```

<details>
  <summary><b>Screenshots</b></summary>
  <img alt="Analytics" src="./docs/images/sink.cool_dashboard.png"/>
  <img alt="Links" src="./docs/images/sink.cool_dashboard_links.png"/>
  <img alt="Link Analytics" src="./docs/images/sink.cool_dashboard_link_slug.png"/>
</details>

## 🔀 Sibling versions

Sink and [Slite](https://github.com/miantiao-me/Slite) are sibling versions of the same link-management and analytics project. Sink runs on Cloudflare's serverless platform, while Slite runs as a local Node.js 24+/Docker process. They keep features, API contracts, and file organization compatible with each other wherever practical. Neither version is a legacy branch, and Slite is not a fork replacement for Sink.

## 🧱 Technologies Used

- **Framework**: [Nuxt 4](https://nuxt.com/)
- **Database**: [Cloudflare D1](https://developers.cloudflare.com/d1/) is the authoritative link store; [Workers KV](https://developers.cloudflare.com/kv/) is a write-through read cache
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Analytics Engine**: [Cloudflare Workers Analytics Engine](https://developers.cloudflare.com/analytics/)
- **Object Storage**: [Cloudflare R2](https://developers.cloudflare.com/r2/) for optional logical JSON snapshots
- **AI**: Optional [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- **UI Components**: [shadcn-vue](https://www.shadcn-vue.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Deployment**: [Cloudflare](https://www.cloudflare.com/)

## 🚗 Roadmap [WIP]

We welcome your contributions and PRs.

- [x] Browser Extension - [Sink Tool](https://github.com/zhuzhuyule/sink-extension)
- [x] Chrome Extension - [Sink Quick Shorten](https://chromewebstore.google.com/detail/sink-quick-shorten/emlojomjpenjgkaphajcokijobpkejih)
- [x] Raycast Extension - [Raycast-Sink](https://github.com/foru17/raycast-sink)
- [x] Apple Shortcuts - [Sink Shortcuts](https://s.search1api.com/sink001)
- [x] iOS App - [Sink Link Shortener](https://apps.apple.com/us/app/sink-link-shortener/id6824786849)
- [x] Enhanced Link Management (with Cloudflare D1)
- [x] Analytics Enhancements (Multi-link filtering)
- [x] Dashboard Performance Optimization (Infinite loading)
- [x] API, migration, backup, and redirect tests

## 🏗️ Deployment

> Video tutorial: [Watch here](https://www.youtube.com/watch?v=MkU23U2VE9E)

We currently support deployment to [Cloudflare Workers](https://docs.sink.cool/deployment/workers) (recommended) and [Cloudflare Pages](https://docs.sink.cool/deployment/pages) (deprecated).

## ⚒️ Configuration

[Configuration Docs](https://docs.sink.cool/configuration/)

## 🔌 API

[API Docs](https://docs.sink.cool/api/) · [Live Scalar Reference for the public demo instance](https://sink.cool/_docs/scalar)

## 🤖 AI Skills

Install Sink AI Skills for enhanced coding assistance:

```bash
npx skills add miantiao-me/sink
```

## 🧰 MCP

Sink serves a built-in MCP endpoint at `POST /api/mcp`, using the official `@modelcontextprotocol/server` SDK v2, serving modern clients over the per-request transport and 2025-era clients over a stateless fallback with JSON responses.

> Replace the domain below with your own instance, and use the `NUXT_SITE_TOKEN` from your instance's environment variables as the bearer token.

```sh
claude mcp add --transport http sink https://sink.cool/api/mcp --header "Authorization: Bearer SinkCool"
```

Any client that supports an HTTP transport with custom headers can connect the same way:

```json
{
  "mcpServers": {
    "sink": {
      "type": "http",
      "url": "https://sink.cool/api/mcp",
      "headers": {
        "Authorization": "Bearer SinkCool"
      }
    }
  }
}
```

It exposes tools for managing links (list, search, read, count, tag, create, update, upsert, delete) and for reading analytics (counters, views over time, and top values per dimension). See the [integrations documentation](https://docs.sink.cool/integrations/) for the full list.

## 🙋🏻 FAQs

[FAQs](https://docs.sink.cool/faqs)

## 💖 Credits

1. [**Cloudflare**](https://www.cloudflare.com/)
2. [**NuxtHub**](https://hub.nuxt.com/)
3. [**Astroship**](https://astroship.web3templates.com/)
4. [**Tailark**](https://tailark.com/)

## 📄 License

[AGPL-3.0-only](LICENSE) © [miantiao-me](https://github.com/miantiao-me)

## ☕ Sponsor

1. [Follow Me on X (Twitter)](https://404.li/x).
2. [Become a sponsor on GitHub](https://github.com/sponsors/miantiao-me).
