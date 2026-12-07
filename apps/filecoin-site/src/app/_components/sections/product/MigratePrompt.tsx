import { copy } from '@/i18n/copy'
import type { Locale } from '@/i18n/locales'

import SectionIntro from '@/components/sections/product/SectionIntro'
import ArrowLink from '@/components/ui/ArrowLink'
import PromptCard from '@/components/ui/PromptCard'
import Reveal from '@/components/ui/Reveal'

/**
 * "Migrate with your agent" on the IPFS page: a prompt to copy and hand to a coding agent, which
 * then follows the migration runbook, beside what to know before handing it a key and the docs
 * for reading first or running it by hand. `sectionId` lets the hero's button jump here.
 */
export default function MigratePrompt({
  id,
  sectionId,
  title,
  body,
  prompt,
  note,
  links,
  locale = 'en',
}: {
  id: string
  sectionId?: string
  title: string
  body: string
  prompt: { label: string; lines: readonly string[] }
  /** What the agent can do with the key it is given, said before the prompt is copied. */
  note: string
  links: readonly { label: string; href: string; ref?: string }[]
  locale?: Locale
}) {
  const { COPY_BUTTON } = copy(locale).ui
  return (
    <section
      id={sectionId}
      aria-labelledby={id}
      className="bg-paper py-section"
    >
      <div className="container-site">
        <SectionIntro id={id} title={title} body={body} align="right" />
        <div className="mt-[clamp(2rem,1.648rem+1.502vw,3rem)] grid grid-cols-1 gap-[clamp(1.5rem,0.972rem+2.254vw,3rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center">
          <Reveal className="min-w-0 rounded-3xl bg-white p-[clamp(1.25rem,0.898rem+1.502vw,2.25rem)]">
            <PromptCard
              label={prompt.label}
              lines={prompt.lines}
              copyLabels={COPY_BUTTON}
            />
          </Reveal>
          <Reveal delay={90}>
            <p className="text-body text-ink/64 leading-[1.4] tracking-[-0.01em] text-pretty">
              {note}
            </p>
            <ul className="mt-6 flex flex-col items-start gap-3">
              {links.map((link) => (
                <li key={link.href}>
                  <ArrowLink
                    href={link.href}
                    label={link.label}
                    focRef={link.ref}
                  />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
