# demo-sanity-to-builder

A [Next.js](https://nextjs.org) App Router site whose pages are built in [Builder](https://builder.io).

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` with your Builder space's **public** API key (in Builder, under Space Settings):

   ```bash
   NEXT_PUBLIC_BUILDER_API_KEY=<public api key>
   ```

3. Start the dev server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

## How pages work

Builder controls every path, including `/`. The route in `app/[[...page]]/page.tsx` looks up the entry in Builder's `page` model that matches the URL and renders it. A URL with no published entry shows the not-found page, so `/` needs its own entry in Builder.

| File | Purpose |
| --- | --- |
| `app/[[...page]]/page.tsx` | Fetches the Builder page for the requested URL |
| `components/builder.tsx` | Client component that renders Builder content |
| `builder-registry.ts` | Custom components available in the visual editor (none yet) |

Because `cacheComponents` is enabled, a missing page can return status 200 with a `noindex` not-found page instead of a 404.

## Editing

The `page` model's preview URL is `http://localhost:3000`, so run the dev server while using the visual editor. The preview URL is shared by everyone in the Builder space. If Chrome asks whether Builder can access your local network, click **Allow**.

## Deploying

Set `NEXT_PUBLIC_BUILDER_API_KEY` on your host, then change the `page` model's preview URL to the deployed site.
