import { copy } from '@/i18n/copy'
import { localePath } from '@/i18n/locales'

import { getBlogRSSPath, PATHS } from '@/constants/paths'
import { BASE_URL } from '@/constants/siteMetadata'

import { DOCS } from '@/data/links'
import { pageSeo, seoTitle, type RedesignPageKey } from '@/data/seo'

/**
 * filecoin.io/llms.txt: a plain-text index of the site for agents and language models, in the
 * llmstxt.org shape (a title, a one-line summary, then sections of links with a line each). The
 * page lines are each page's own title and description (`pageSeo`), so the file follows the
 * copy. It sits outside `[locale]`, like robots.ts and sitemap.ts: the dot in its path keeps it
 * clear of the locale proxy.
 */

export const dynamic = 'force-static'

const PRODUCTS: RedesignPageKey[] = [
  'PRODUCTS_WARM_STORAGE',
  'PRODUCTS_ARCHIVAL_STORAGE',
  'PRODUCTS_IPFS',
  'PRODUCTS_AGENTS',
  'PRODUCTS_DRIVE',
]

const START: RedesignPageKey[] = ['STORE_DATA', 'PRICING', 'PROVIDE_STORAGE']

const DOCS_LINKS = [
  {
    title: 'Quickstart',
    href: DOCS,
    body: 'Store and retrieve a first file on Filecoin.',
  },
  {
    title: 'Filecoin Pin',
    href: 'https://docs.filecoin.io/build-on-filecoin/cookbook/filecoin-pin/getting-started',
    body: 'Pin files and folders to Filecoin from the command line and get an IPFS CID back.',
  },
  {
    title: 'Migrate IPFS pins to Filecoin',
    href: 'https://docs.filecoin.io/build-on-filecoin/cookbook/filecoin-pin/migrate-ipfs-pins',
    body: 'Move content pinned elsewhere onto Filecoin without changing its CIDs.',
  },
  {
    title: 'Filecoin for agents',
    href: 'https://docs.filecoin.io/core-concepts/filecoin-for-agents',
    body: 'How agents store, publish and share on Filecoin.',
  },
  {
    title: 'Filecoin agent skills',
    href: 'https://github.com/filecoin-project/filecoin-skills',
    body: 'Installable skills for storing and retrieving on Filecoin.',
  },
] as const

const url = (path: string) => (path === '/' ? BASE_URL : `${BASE_URL}${path}`)

const line = (title: string, href: string, body: string) =>
  `- [${title}](${href}): ${body}`

function llmsTxt() {
  const seo = pageSeo('en')
  const { SITE } = copy('en').ui
  const page = (key: RedesignPageKey) =>
    line(seoTitle(seo[key]), url(PATHS[key].path), seo[key].description)

  return [
    '# Filecoin',
    '',
    `> ${SITE.description}`,
    '',
    'filecoin.io is the product site: what you can store on Filecoin, what it costs and how to start. The technical documentation is at docs.filecoin.io.',
    '',
    '## Products',
    '',
    ...PRODUCTS.map(page),
    '',
    '## Getting started',
    '',
    ...START.map(page),
    '',
    '## Documentation',
    '',
    ...DOCS_LINKS.map(({ title, href, body }) => line(title, href, body)),
    '',
    '## Optional',
    '',
    line(PATHS.BLOG.label, url(PATHS.BLOG.path), 'News and announcements.'),
    line('Blog feed', url(getBlogRSSPath('en')), 'The blog as RSS.'),
    line(
      PATHS.CASE_STUDIES.label,
      url(PATHS.CASE_STUDIES.path),
      'How teams use Filecoin in production.',
    ),
    line(PATHS.LEARN.label, url(PATHS.LEARN.path), 'How Filecoin works.'),
    line('Sitemap', url('/sitemap.xml'), 'Every page, in English and Chinese.'),
    line(
      '中文',
      url(localePath('zh-cn', '/')),
      'The site in Simplified Chinese.',
    ),
    '',
  ].join('\n')
}

export function GET() {
  return new Response(llmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
