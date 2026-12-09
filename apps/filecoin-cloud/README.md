# filecoin-cloud

A copy of the [filecoin.cloud](https://filecoin.cloud) site, taken from [FilOzone/filecoin-cloud](https://github.com/FilOzone/filecoin-cloud) at commit [`b0f84fe`](https://github.com/FilOzone/filecoin-cloud/commit/b0f84fed79435dedebe2d9bafb3d4a5da2f75abe) (`main`, 7 December 2026). MIT licensed; see [LICENSE](LICENSE).

It is here as the source for moving filecoin.cloud into filecoin.io: pages and components are lifted from this app into `apps/filecoin-site`, and the app can be deployed from this repository when filecoin.cloud becomes a redirect-only site.

Nothing deploys this app yet. filecoin.cloud is still served from FilOzone/filecoin-cloud.

## Running it

From the repository root:

```bash
npx turbo filecoin-cloud#dev
```

```bash
npx turbo run build --filter=filecoin-cloud
```

Lint with `npx turbo lint --filter=filecoin-cloud`. This app keeps upstream's Biome setup, so it is excluded from the repository's Prettier check.

## What differs from upstream

Every file is identical to upstream at the commit above, except:

| File | Change |
| --- | --- |
| `package.json` | Renamed to `filecoin-cloud`. Dependencies shared with the other workspaces use their versions: Next.js 16.2, TypeScript 5.9 and `@filecoin-foundation/ui-filecoin` 0.9.1 from `packages/ui-filecoin`. `engines` removed. `ethers` removed: nothing imports it and it carries a high-severity advisory. |
| `package-lock.json`, `.npmrc`, `.nvmrc` | Removed. The repository root owns them. |
| `src/styles/globals.css` | The Tailwind `@source` path points at the root `node_modules`. |
| `turbo.json`, `.markdownlint.jsonc` | Added, to fit the repository's build and lint setup. |

The pages render the same text and links as the live site. The one visible difference is the logo strip on the homepage, which is slightly taller with `ui-filecoin` 0.9.1.

`.github/` is kept for reference and does nothing here, because GitHub only reads workflows from the repository root. The contract address sync and the Synapse SDK check do not run for this copy.

## Updating from upstream

FilOzone/filecoin-cloud keeps changing. To bring in what has changed since the commit above, run this from the repository root with a clone of the upstream repository beside it:

```bash
git -C ../filecoin-cloud diff b0f84fe main -- . ':!package-lock.json' ':!.npmrc' ':!.nvmrc' | git apply --3way --directory=apps/filecoin-cloud
```

`package.json` has to be merged by hand because of the changes above. Then run `npm install` and update the commit in this file.

## Before deploying it

- **Contact form.** `/contact` posts to the Google Form set in `src/app/contact/config.ts`, the same one the live site uses. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` on any deployment: without them the form uses Cloudflare's test keys, which pass every submission.
- **Migration runbook.** `/ipfs2filecoin/migrate.md` has the user save a wallet private key in plain text at `~/.foc-key` and pass it to commands through `PRIVATE_KEY`. It needs a security review before it is served under another domain. A session key is the safer design.
- **Site identity.** `src/constants/site-metadata.ts` sets the domain to filecoin.cloud and the organization to FilOz. Canonical URLs, the sitemap and structured data all follow from it.
