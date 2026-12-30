# demo-sanity-to-builder

A snowboard storefront: content in [Builder](https://builder.io), commerce in Shopify, rendered with Next.js. Ported from `sanity-cms`; content has not been migrated yet.

## Setup

Needs Node 24 and, for the private `@jasonyangcis/core-ui` package, a `GITHUB_TOKEN` with `read:packages`.

```bash
cp .env.example .env.local   # fill in the values
GITHUB_TOKEN=... npm install
npm run dev                  # http://localhost:3000
```

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Content

Pages are built in Builder's visual editor from the components in `src/builder-registry.ts`. The models and fields the app reads are in [docs/content-model.md](docs/content-model.md).

The `page` model's preview URL is `http://localhost:3000`, so run the dev server while editing. That setting is shared by everyone in the Builder space.

To refresh published content right away, point a Builder webhook at `/api/webhooks/builder` with the header `x-builder-secret` set to `BUILDER_WEBHOOK_SECRET`.

## Deploying

Set the variables from `.env.example`, plus `GITHUB_TOKEN` for the install, and change the model's preview URL to the deployed site.
