# What the app reads from Builder

The contract for migrating from Sanity (`../sanity-cms`). These models and fields are what the code expects; apart from `page`, none exist in the Builder space yet. Change the code and this file together if the approved mapping differs. A missing model reads as empty.

## Models

| Model | Kind | Replaces | How it is found |
| --- | --- | --- | --- |
| `page` | page (exists) | `page` | URL targeting. The home page is `/`. Fields: `title`, `description` |
| `product-page` | section | `productPage` | URL targeting `/products/<handle>` |
| `collection-page` | section | `collectionPage` | URL targeting `/collections/<handle>`. Fields: `title`, `description` |
| `blog-post` | data | `post` | `slug` and `locale` |
| `blog-author` | data | `author` | referenced by posts |
| `blog-category` | data | `category` | `slug` |

Languages: URLs carry no language (`/es` and `/fr` are stripped before lookup). For pages and sections, target the entry by the `locale` attribute (`en`, `es`, `fr`); an untargeted entry serves every language. For posts, set the `locale` field; a missing translation falls back to `en`.

## Data fields

- **`blog-post`:** `slug`, `locale`, `title`, `excerpt`, `seoTitle`, `seoDescription`, `canonicalUrl`, `focusKeyword`, `noIndex`, `featured`, `tags`, `featuredImage`, `featuredImageAlt`, `author` (reference), `categories` (list of `{ category: reference }`), `relatedPosts` (list of `{ post: reference }`), `citations` (list of `{ title, url, publisher, accessedAt }`), `cta` (object of `heading`, `body`, `actionLabel`, `actionHref`), `publishedAt`, `updatedAt`, `readingTimeMinutes`, `body`
- **`blog-post.body`:** a list where each item has a `type`:
  - `text`: `html`
  - `callout`: `title`, `body`, `variant`
  - `cta`: `heading`, `body`, `actionLabel`, `actionHref`, `variant`
  - `table`: `caption`, `headers` (list of `{ value }`), `rows` (list of `{ cells: [{ value }] }`)
- **`blog-author`:** `name`, `slug`, `schemaType`, `profileUrl`, `bio`, `avatar`, `avatarAlt`, `translations` (list of `{ locale, bio }`)
- **`blog-category`:** `slug`, `title`, `description`, `translations` (list of `{ locale, title, description }`)

## Sections to components

Inputs are defined in `src/builder-registry.ts`.

| Sanity | Builder component | Notes |
| --- | --- | --- |
| `heroSection` | `Hero` | `image` is a URL; with one the hero has two columns |
| `richTextSection` | `RichText` | Portable Text becomes HTML |
| `faqSection` | `FaqList` | `answer` is HTML |
| `sigilForgeSection` | `SigilForge` | |
| `productGridSection` | `ProductGrid` | |
| `selectedProductsSection` | `SelectedProducts` | `handles` is a list of `{ shopifyProductHandle }` |
| `compareCardsSection` | `CompareCards` | `sidebarContent` is HTML |
| `personalizedSection` | Variant Container (built into Builder) | See "Personalization" |
| `callout`, `cta`, `dataTable` | `Callout`, `CallToAction`, `DataTable` | For use on pages |

## Personalization

Sanity's `personalizedSection` and `audience` become Builder Variant Containers: select a block, choose **Personalize**, and set targeting per variant. The first matching variant wins, so keep the Sanity order. `startsAt` and `endsAt` are each variant's start and end date.

Add these custom targeting attributes in Space Settings. The names and values must match exactly:

| Attribute | Type | Values |
| --- | --- | --- |
| `signedIn` | boolean | |
| `orderHistory` | string enum | `some`, `none` (signed in, no orders yet) |
| `cart` | string enum | `filled`, `empty` |
| `visitor` | string enum | `new`, `returning` (after 30 minutes or more) |
| `campaign` | string | the `utm_campaign` value, lowercased |
| `country` | string | two-letter code such as `FR`; only known on Vercel |

`{firstName}` in a component's text is replaced with the signed-in customer's name.
