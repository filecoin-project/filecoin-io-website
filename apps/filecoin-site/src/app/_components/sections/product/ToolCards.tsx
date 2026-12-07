import SectionIntro from '@/components/sections/product/SectionIntro'
import ArrowLink from '@/components/ui/ArrowLink'
import Reveal from '@/components/ui/Reveal'

export type ToolCard = {
  /** What kind of tool it is: "CLI", "MCP server". */
  badge: string
  title: string
  body: string
  links: readonly { label: string; href: string; ref?: string }[]
}

/**
 * A row of tools on light grey: each card names its kind, says what it does and links to where
 * it is published and its source. Three across from `lg`, two from `sm`, stacked on phones.
 */
export default function ToolCards({
  id,
  title,
  body,
  cards,
}: {
  id: string
  title: string
  body?: string
  cards: readonly ToolCard[]
}) {
  return (
    <section aria-labelledby={id} className="bg-paper py-section">
      <div className="container-site">
        <SectionIntro id={id} title={title} body={body} align="right" />
        <ul className="mt-[clamp(2rem,1.648rem+1.502vw,3rem)] grid grid-cols-1 gap-[clamp(1rem,0.472rem+2.254vw,2.5rem)] sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => (
            <Reveal key={card.title} as="li" delay={i * 90} amount={0.3}>
              <article className="flex h-full flex-col rounded-3xl bg-white/40 p-[clamp(1.25rem,1.074rem+0.751vw,1.75rem)] shadow-[0_2px_8px_rgb(0_0_0/0.12)]">
                <span className="border-ink/16 text-ink/64 self-start rounded-full border px-3 py-1.5 font-mono text-xs leading-none tracking-[0.04em] uppercase">
                  {card.badge}
                </span>
                <h3 className="font-heading text-h4 font-book text-ink mt-[clamp(1.25rem,0.898rem+1.502vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">
                  {card.title}
                </h3>
                <p className="text-body text-ink/64 mt-2 leading-[1.15] tracking-[-0.02em] text-pretty">
                  {card.body}
                </p>
                <ul className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6">
                  {card.links.map((link) => (
                    <li key={link.href}>
                      <ArrowLink
                        href={link.href}
                        label={link.label}
                        focRef={link.ref}
                        context={`: ${card.title}`}
                      />
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
