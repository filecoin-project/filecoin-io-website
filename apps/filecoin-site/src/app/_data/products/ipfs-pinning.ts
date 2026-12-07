// IPFS page copy and figures, section by section in page order (Figma
// 430:17283 to 430:17704). `href: null` marks a destination that does not exist yet; the closing
// "Start building today" cards are the homepage's (START_CARDS).

import { PATHS } from '@/constants/paths'

import { offHome, START_CARDS, type CostBar, type StartCard } from '@/data/home'
import { CONTACT } from '@/data/links'

import type { FeatureCard } from '@/components/sections/product/FeatureCards'

export const PATH = PATHS.PRODUCTS_IPFS.path
export const TITLE = 'IPFS'

/** The on-page "Migrate with your agent" section; the hero's "Migrate from IPFS" jumps to it. */
const MIGRATE_ID = 'migrate'

/** The docs' migration guide (how it works): the migration card and the section's first link. */
const MIGRATION_GUIDE =
  'https://docs.filecoin.io/build-on-filecoin/cookbook/filecoin-pin/migrate-ipfs-pins'

/** The same migration as commands to run by hand. */
const MIGRATION_WALKTHROUGH = `${MIGRATION_GUIDE}/command-line`

/**
 * The runbook an agent follows end to end. It is still served from its filecoin.cloud address,
 * which prompts already copied name, so that address has to keep answering. It moves to this
 * site, and this constant with it, once its key handling has had a security review.
 */
export const MIGRATION_RUNBOOK =
  'https://filecoin.cloud/ipfs2filecoin/migrate.md'

export const HERO = {
  title: ['IPFS stored', 'on Filecoin'],
  body: 'Filecoin storage providers hold your files, and you keep using the IPFS tools you already know.',
  primary: {
    label: 'Start Pinning',
    href: 'https://docs.filecoin.io/build-on-filecoin/cookbook/filecoin-pin/getting-started',
    ref: 'ipfs-pinning-start-pinning',
  },
  // An in-page jump, so it carries no `ref`: a tracked `#` link counts as a sales click.
  secondary: { label: 'Migrate from IPFS', href: `#${MIGRATE_ID}` },
} as const

export const USES: { title: string; cards: FeatureCard[] } = {
  title: '3 ways to use IPFS on Filecoin',
  cards: [
    {
      art: 'pin-from-your-terminal',
      title: 'Pin from your terminal',
      body: 'Run one command to pin a file or a folder. You get a CID back and can fetch it from any IPFS gateway.',
      link: {
        label: 'Learn More',
        href: 'https://docs.filecoin.io/build-on-filecoin/cookbook/filecoin-pin/getting-started',
        ref: 'ipfs-pinning-read-docs',
      },
    },
    {
      art: 'pin-migrate-from-another-service',
      title: 'Migrate from another pinning service',
      body: 'Move your whole archive to Filecoin in one go. Your CIDs and links keep working.',
      link: {
        label: 'Learn More',
        href: MIGRATION_GUIDE,
        ref: 'ipfs-pinning-migration-docs',
      },
    },
    {
      art: 'pin-with-your-agents',
      title: 'Pin with your agents',
      body: 'Add the Filecoin skill to your agent, then ask it to pin a file or folder. It runs the commands and hands you back the CID.',
      link: {
        label: 'Learn More',
        href: '/products/agents',
        ref: 'ipfs-pinning-agents',
      },
    },
  ],
}

export const PRICING: {
  title: string
  body: string
  axisLabel: string
  max: number
  step: number
  bars: CostBar[]
  unit: string
  valueHeading: string
} = {
  title: '3X cheaper than the other pinning services',
  body: 'Filecoin storage costs less than a third of what pinning providers charge for the same pinned data.',
  axisLabel: '$ per TB / month',
  unit: 'dollars per TB per month',
  valueHeading: '$ per TB per month',
  max: 70,
  step: 10,
  // Read off the bar heights in the design. Confirm all four, and the plans named, before launch.
  bars: [
    { label: 'Filecoin', note: '(Warm Storage)', value: 5, highlight: true },
    { label: 'Filebase', note: '(Pro Plan)', value: 16 },
    { label: 'Pinata', note: '(Fiesta Plan)', value: 35 },
    { label: 'Pinata', note: '(Picnic Plan)', value: 70 },
  ],
}

/** "Migrate with your agent": the prompt to hand a coding agent, and the docs for reading first. */
export const MIGRATE_AGENT = {
  sectionId: MIGRATE_ID,
  title: 'Migrate with your agent',
  body: 'Give this line to Claude Code, Cursor or any coding agent. It works through your list of CIDs, moves each one to Filecoin unchanged and reports back what landed.',
  prompt: {
    label: 'Prompt',
    lines: [
      `Migrate my IPFS data to Filecoin: read ${MIGRATION_RUNBOOK} and follow it.`,
    ],
  },
  note: 'The migration signs with a key you provide and can spend up to your deposit, so use a wallet kept for this migration and nothing else.',
  links: [
    {
      label: 'How the migration works',
      href: MIGRATION_GUIDE,
      ref: 'ipfs-pinning-migration-how',
    },
    {
      label: 'Run it yourself',
      href: MIGRATION_WALKTHROUGH,
      ref: 'ipfs-pinning-migration-manual',
    },
  ],
} as const

export const MIGRATE = {
  title: ['Moving a big IPFS archive?'],
  body: 'For archives over 500 GB, we’ll help you plan the migration so your CIDs and links don’t break.',
  primary: {
    label: 'Chat with us',
    href: CONTACT,
    ref: 'ipfs-pinning-plan-migration',
  },
} as const

/** The homepage's closing cards; "Get started" points at the homepage's two-step section. */
export const START: StartCard[] = offHome(START_CARDS.cards)
