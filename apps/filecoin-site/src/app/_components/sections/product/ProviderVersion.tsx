'use client'

import { useEffect, useRef, useState } from 'react'

/** How long a provider gets to answer before its version reads as not available. */
const TIMEOUT = 5000

/**
 * The version number at the start of what a provider's `/version` answers, e.g. "1.29.3" from
 * `1.29.3+mainnet+git_5a6809d7_2026-12-01`, as plain text or in a JSON `version` field.
 */
export function parseVersion(body: string): string | null {
  let text = body.slice(0, 200).trim()
  try {
    const json = JSON.parse(text) as unknown
    if (json && typeof json === 'object') {
      const { version, Version } = json as Record<string, unknown>
      text = String(version ?? Version ?? '')
    }
  } catch {
    // Plain text.
  }
  return /^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/.exec(text)?.[1] ?? null
}

/**
 * The software version a storage provider is running, asked of the provider itself once its row
 * scrolls into view (one request to its public `/version`, without cookies or a referrer). The
 * list comes from the server; this is the one thing only the provider can say.
 */
export default function ProviderVersion({
  serviceUrl,
  labels,
}: {
  serviceUrl: string | null
  labels: { checking: string; unknown: string }
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // undefined while unasked or waiting; null when there is no answer.
  const [version, setVersion] = useState<string | null | undefined>(
    serviceUrl ? undefined : null,
  )

  useEffect(() => {
    const element = ref.current
    if (!element || !serviceUrl) return
    const controller = new AbortController()
    let timer: number | undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        timer = window.setTimeout(() => controller.abort(), TIMEOUT)
        fetch(`${serviceUrl}/version`, {
          signal: controller.signal,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        })
          .then((response) => (response.ok ? response.text() : ''))
          .then((body) => setVersion(parseVersion(body)))
          .catch(() => {
            if (!controller.signal.aborted || timer !== undefined)
              setVersion(null)
          })
          .finally(() => window.clearTimeout(timer))
      },
      { rootMargin: '200px' },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      timer = undefined
      controller.abort()
    }
  }, [serviceUrl])

  return (
    <span ref={ref} className="text-ink font-mono text-[0.875rem]">
      {version === undefined ? (
        <>
          <span
            aria-hidden="true"
            className="bg-ink/10 inline-block h-[1em] w-12 animate-pulse rounded-sm align-[-0.125em] motion-reduce:animate-none"
          />
          <span className="sr-only">{labels.checking}</span>
        </>
      ) : version === null ? (
        <>
          <span aria-hidden="true" className="text-ink/40">
            –
          </span>
          <span className="sr-only">{labels.unknown}</span>
        </>
      ) : (
        version
      )}
    </span>
  )
}
