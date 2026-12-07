import { copy } from '@/i18n/copy'
import type { Locale } from '@/i18n/locales'

import clsx from 'clsx'

import {
  getWarmStorageProviders,
  type ProviderLocation,
} from '@/utils/warmStorageProviders'

import ProviderVersion from '@/components/sections/product/ProviderVersion'
import SectionIntro from '@/components/sections/product/SectionIntro'
import ArrowLink from '@/components/ui/ArrowLink'
import Reveal from '@/components/ui/Reveal'

/** "Southampton, United Kingdom": the city (or region) and the country's name in the page's language. */
function formatLocation(location: ProviderLocation, locale: Locale) {
  if (location.raw) return location.raw
  let country = location.country
  if (country) {
    try {
      country =
        new Intl.DisplayNames([locale === 'zh-cn' ? 'zh-CN' : 'en'], {
          type: 'region',
        }).of(country) ?? country
    } catch {
      // Not a region code this runtime knows: show it as written.
    }
  }
  const parts = [location.city ?? location.region, country].filter(Boolean)
  return parts.length > 0 ? parts.join(locale === 'zh-cn' ? '，' : ', ') : null
}

const shortPeerId = (id: string) => `${id.slice(0, 8)}…${id.slice(-4)}`

// On phones each row turns into a stacked block: the provider first, then the other cells as
// "label  value" lines, each carrying its column's name (`data-label`). The explicit roles keep
// it a table for assistive technology either way.
const CELL = 'py-5 pr-6 align-top last:pr-0 max-md:pr-0'
const LABELLED =
  'max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-6 max-md:py-1.5 max-md:before:shrink-0 max-md:before:font-mono max-md:before:text-xs max-md:before:text-ink/56 max-md:before:uppercase max-md:before:content-[attr(data-label)]'
const HEAD =
  'pb-4 pr-6 text-left font-mono text-[0.8125rem] leading-none font-normal text-ink/56 uppercase last:pr-0'

/**
 * "Who stores your data" on the Warm Storage page: the providers approved for the service, read
 * from its contracts on the server (see `warmStorageProviders.ts`). Its id, `providers`, is the
 * anchor filecoin.cloud's provider pages redirect to. When the network cannot be read the section says
 * so and points at the explorer instead.
 */
export default async function Providers({
  id,
  locale = 'en',
}: {
  id: string
  locale?: Locale
}) {
  const { PROVIDERS } = copy(locale).warmStorage
  const { columns } = PROVIDERS
  const providers = await getWarmStorageProviders()

  return (
    <section
      id={PROVIDERS.sectionId}
      aria-labelledby={id}
      className="py-section bg-white"
    >
      <div className="container-site">
        <SectionIntro
          id={id}
          title={PROVIDERS.title}
          body={PROVIDERS.body}
          align="right"
        />
        {providers && providers.length > 0 ? (
          <Reveal className="mt-[clamp(2rem,1.648rem+1.502vw,3rem)]">
            <table
              role="table"
              aria-labelledby={id}
              className="w-full border-collapse max-md:block"
            >
              <thead role="rowgroup" className="max-md:sr-only">
                <tr role="row">
                  <th role="columnheader" scope="col" className={HEAD}>
                    {columns.id}
                  </th>
                  <th role="columnheader" scope="col" className={HEAD}>
                    {columns.provider}
                  </th>
                  <th role="columnheader" scope="col" className={HEAD}>
                    {columns.location}
                  </th>
                  <th role="columnheader" scope="col" className={HEAD}>
                    {columns.version}
                  </th>
                  <th role="columnheader" scope="col" className={HEAD}>
                    {columns.peerId}
                  </th>
                  <th role="columnheader" scope="col" className={HEAD}>
                    {columns.activity}
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="max-md:block">
                {providers.map((provider) => {
                  const location = formatLocation(provider.location, locale)
                  return (
                    <tr
                      key={provider.id}
                      role="row"
                      className="border-ink/10 border-t max-md:flex max-md:flex-col max-md:py-4"
                    >
                      <td
                        role="cell"
                        data-label={columns.id}
                        className={clsx(
                          CELL,
                          LABELLED,
                          'text-ink/56 font-mono text-[0.875rem]',
                        )}
                      >
                        {provider.id}
                      </td>
                      <td
                        role="cell"
                        className={clsx(
                          CELL,
                          'max-md:-order-1 max-md:block max-md:pt-1 max-md:pb-3 md:max-w-[22rem]',
                        )}
                      >
                        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-heading text-body font-book text-ink leading-[1.15] tracking-[-0.02em]">
                            {provider.name}
                          </span>
                          {provider.endorsed && (
                            <span className="bg-brand/10 rounded-full px-2 py-1 text-xs leading-none font-medium text-[#005a9e]">
                              {PROVIDERS.endorsed}
                            </span>
                          )}
                        </span>
                        {provider.description && (
                          <span className="text-small text-ink/56 mt-1.5 block leading-[1.3] tracking-[-0.01em] text-pretty">
                            {provider.description}
                          </span>
                        )}
                      </td>
                      <td
                        role="cell"
                        data-label={columns.location}
                        className={clsx(
                          CELL,
                          LABELLED,
                          'text-small text-ink leading-[1.3] tracking-[-0.01em]',
                        )}
                      >
                        {location ?? (
                          <span aria-hidden="true" className="text-ink/40">
                            –
                          </span>
                        )}
                      </td>
                      <td
                        role="cell"
                        data-label={columns.version}
                        className={clsx(CELL, LABELLED)}
                      >
                        <ProviderVersion
                          serviceUrl={provider.serviceUrl}
                          labels={PROVIDERS.version}
                        />
                      </td>
                      <td
                        role="cell"
                        data-label={columns.peerId}
                        className={clsx(
                          CELL,
                          LABELLED,
                          'text-ink font-mono text-[0.875rem]',
                        )}
                      >
                        {provider.peerId ? (
                          <>
                            <span aria-hidden="true" title={provider.peerId}>
                              {shortPeerId(provider.peerId)}
                            </span>
                            <span className="sr-only">{provider.peerId}</span>
                          </>
                        ) : (
                          <span aria-hidden="true" className="text-ink/40">
                            –
                          </span>
                        )}
                      </td>
                      <td
                        role="cell"
                        data-label={columns.activity}
                        className={clsx(CELL, LABELLED)}
                      >
                        <ArrowLink
                          href={provider.activityUrl}
                          label={PROVIDERS.activity.label}
                          context={PROVIDERS.activity.context(provider.name)}
                          className="text-small whitespace-nowrap"
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="border-ink/10 text-small text-ink/56 border-t pt-5 leading-[1.3] tracking-[-0.01em] text-pretty">
              {PROVIDERS.count(providers.length)}
            </p>
          </Reveal>
        ) : (
          <Reveal className="mt-[clamp(2rem,1.648rem+1.502vw,3rem)]">
            <p className="text-body text-ink/64 leading-[1.4] tracking-[-0.01em] text-pretty">
              {PROVIDERS.unavailable.body}
            </p>
            <ArrowLink
              href={PROVIDERS.unavailable.link.href}
              label={PROVIDERS.unavailable.link.label}
              focRef={PROVIDERS.unavailable.link.ref}
              className="mt-4"
            />
          </Reveal>
        )}
      </div>
    </section>
  )
}
