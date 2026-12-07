import { unstable_cache } from 'next/cache'

import { createPublicClient, hexToString, http, parseAbi, type Hex } from 'viem'

import { PDP_EXPLORER } from '@/data/links'

/**
 * The storage providers approved for Filecoin Warm Storage, read from the service's contracts on
 * Filecoin mainnet for the Warm Storage page's provider table.
 *
 * Read on the server and cached for an hour, so visitors' browsers never call the RPC endpoint
 * and a slow or failing endpoint costs the page nothing. Read-only: four `eth_call`s to public
 * view functions, no account and no key.
 *
 * The endpoint defaults to Glif's public, rate-limited node. FILECOIN_RPC_URL can point it at
 * another public or rate-limited endpoint; never at a node that accepts an admin or write token,
 * since nothing here needs one.
 */

const RPC_URL =
  process.env.FILECOIN_RPC_URL || 'https://api.node.glif.io/rpc/v1'

/**
 * The service's proxy, whose address stays put across upgrades: it answers the approved-provider
 * views itself and names the provider registry. From FilOzone/filecoin-services' mainnet
 * deployment.
 */
const WARM_STORAGE = '0x8408502033C418E1bbC97cE9ac48E5528F371A9f'

/** The set of endorsed providers. Nothing on-chain points to it, so a redeployment means a new address here. */
const ENDORSEMENT_SET = '0x59eFa2e8324E1551d46010d7B0B140eE2F5c726b'

const WARM_STORAGE_ABI = parseAbi([
  'function serviceProviderRegistry() view returns (address)',
  'function getApprovedProvidersLength() view returns (uint256)',
  'function getApprovedProviders(uint256 offset, uint256 limit) view returns (uint256[])',
])

const ENDORSEMENT_SET_ABI = parseAbi([
  'function getProviderIds() view returns (uint256[])',
])

const REGISTRY_ABI = parseAbi([
  'function getProvidersByProductType(uint8 productType, bool onlyActive, uint256 offset, uint256 limit) view returns (((uint256 providerId, (address serviceProvider, address payee, string name, string description, bool isActive) providerInfo, (uint8 productType, string[] capabilityKeys, bool isActive) product, bytes[] productCapabilityValues)[] providers, bool hasMore))',
])

/** The registry's product type for PDP, the proof system warm storage runs on. */
const PDP_PRODUCT = 0
const PAGE = 100
/** A ceiling on pages read, in case a contract keeps answering `hasMore`. */
const MAX_PAGES = 20

export type ProviderLocation = {
  city?: string
  region?: string
  /** ISO 3166-1 alpha-2, upper case. */
  country?: string
  /** What the provider wrote, when it is not in the `C=..;ST=..;L=..` form. */
  raw?: string
}

export type WarmStorageProvider = {
  id: number
  name: string
  description: string
  location: ProviderLocation
  /** The provider's HTTPS endpoint, for the version check; null when it is not an https URL. */
  serviceUrl: string | null
  peerId: string | null
  endorsed: boolean
  /** The provider's page on the PDP explorer: its data sets and proofs. */
  activityUrl: string
}

// Names, descriptions and locations are written by the providers themselves, so they are
// treated as untrusted text: control and direction characters go, and each is cut to a length
// the table can hold. React escapes them on the way out.
// eslint-disable-next-line no-control-regex
const UNSAFE = /[\u0000-\u001f\u007f-\u009f؜‎‏‪-‮⁦-⁩]/g

function clean(value: string, max: number): string {
  const text = value.replace(UNSAFE, ' ').replace(/ {2,}/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

function decodeText(value: Hex | undefined): string {
  if (!value) return ''
  try {
    return hexToString(value)
  } catch {
    return ''
  }
}

/** `C=GB;ST=Hampshire;L=Southampton` (or `/`-separated) as its parts; anything else as written. */
export function parseLocation(input: string): ProviderLocation {
  const text = clean(input, 80)
  if (!text || /^(unknown|n\/a)$/i.test(text)) return {}
  if (!text.includes('=')) return { raw: text }

  const location: ProviderLocation = {}
  for (const part of text.split(text.includes(';') ? ';' : '/')) {
    const [key, ...rest] = part.split('=')
    const value = rest.join('=').trim()
    if (!value) continue
    switch (key.trim().toUpperCase()) {
      case 'C':
        if (/^[A-Za-z]{2}$/.test(value)) location.country = value.toUpperCase()
        break
      case 'ST':
      case 'S':
        location.region = value
        break
      case 'L':
        location.city = value
        break
    }
  }
  return location
}

const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

/** Bytes as base58 (the Bitcoin alphabet), the form libp2p peer IDs are written in. */
export function base58(bytes: Uint8Array): string {
  let zeros = 0
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++
  let n = 0n
  for (const byte of bytes) n = (n << 8n) | BigInt(byte)
  let out = ''
  for (; n > 0n; n /= 58n) out = BASE58[Number(n % 58n)] + out
  return '1'.repeat(zeros) + out
}

function decodePeerId(value: Hex | undefined): string | null {
  if (!value || value.length <= 2 || value.length % 2 !== 0) return null
  const bytes = new Uint8Array((value.length - 2) / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(value.slice(2 + i * 2, 4 + i * 2), 16)
  }
  const id = base58(bytes)
  // A peer ID is 46 to 52 characters; anything far off is not one.
  return id.length >= 40 && id.length <= 64 ? id : null
}

function httpsUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:'
      ? url.origin + url.pathname.replace(/\/+$/, '')
      : null
  } catch {
    return null
  }
}

async function readProviders(): Promise<WarmStorageProvider[]> {
  // One retry and a short timeout: a build or an hourly refresh should not wait long on a slow node.
  const client = createPublicClient({
    transport: http(RPC_URL, { timeout: 8000, retryCount: 1 }),
  })

  const [registry, approvedCount, endorsedIds] = await Promise.all([
    client.readContract({
      address: WARM_STORAGE,
      abi: WARM_STORAGE_ABI,
      functionName: 'serviceProviderRegistry',
    }),
    client.readContract({
      address: WARM_STORAGE,
      abi: WARM_STORAGE_ABI,
      functionName: 'getApprovedProvidersLength',
    }),
    client.readContract({
      address: ENDORSEMENT_SET,
      abi: ENDORSEMENT_SET_ABI,
      functionName: 'getProviderIds',
    }),
  ])

  const approved = new Set<bigint>()
  for (let offset = 0n; offset < approvedCount; offset += BigInt(PAGE)) {
    const ids = await client.readContract({
      address: WARM_STORAGE,
      abi: WARM_STORAGE_ABI,
      functionName: 'getApprovedProviders',
      args: [offset, BigInt(PAGE)],
    })
    for (const id of ids) approved.add(id)
  }
  const endorsed = new Set(endorsedIds)

  const providers: WarmStorageProvider[] = []
  for (let page = 0; page < MAX_PAGES; page++) {
    const { providers: batch, hasMore } = await client.readContract({
      address: registry,
      abi: REGISTRY_ABI,
      functionName: 'getProvidersByProductType',
      args: [PDP_PRODUCT, true, BigInt(page * PAGE), BigInt(PAGE)],
    })
    for (const {
      providerId,
      providerInfo,
      product,
      productCapabilityValues,
    } of batch) {
      if (!approved.has(providerId)) continue
      if (!providerInfo.isActive || !product.isActive) continue
      const capability = (...keys: string[]) => {
        for (const key of keys) {
          const index = product.capabilityKeys.indexOf(key)
          if (index >= 0) return productCapabilityValues[index]
        }
        return undefined
      }
      providers.push({
        id: Number(providerId),
        name: clean(providerInfo.name, 60) || `Provider ${providerId}`,
        description: clean(providerInfo.description, 140),
        location: parseLocation(decodeText(capability('location'))),
        serviceUrl: httpsUrl(decodeText(capability('serviceURL'))),
        peerId: decodePeerId(
          capability('IPNIPeerID', 'ipniPeerID', 'ipniPeerId'),
        ),
        endorsed: endorsed.has(providerId),
        activityUrl: `${PDP_EXPLORER}/providers/${providerInfo.payee}`,
      })
    }
    if (!hasMore) break
  }

  return providers.sort((a, b) => a.id - b.id)
}

const cachedProviders = unstable_cache(
  readProviders,
  ['warm-storage-providers'],
  {
    revalidate: 3600,
  },
)

/**
 * The approved, active providers by ID, or null when the network could not be read; the page
 * then says so instead of failing. A failed read is not cached, so the next render tries again.
 */
export async function getWarmStorageProviders(): Promise<
  WarmStorageProvider[] | null
> {
  try {
    return await cachedProviders()
  } catch (error) {
    console.error('[warm-storage] could not read the provider list:', error)
    return null
  }
}
