import Big from 'big.js'
import {decode, encode} from '@fluent-wallet/base32-address'
import {
  CFX_MAINNET_CHAINID,
  CFX_MAINNET_NETID,
  CFX_MAINNET_WCFX_ADDRESS,
  CFX_TESTNET_CHAINID,
  CFX_TESTNET_NETID,
  CFX_TESTNET_WCFX_ADDRESS,
  CFX_ESPACE_MAINNET_CHAINID,
  CFX_ESPACE_MAINNET_NETID,
  CFX_ESPACE_MAINNET_WCFX_ADDRESS,
  CFX_ESPACE_TESTNET_CHAINID,
  CFX_ESPACE_TESTNET_NETID,
  CFX_ESPACE_TESTNET_WCFX_ADDRESS,
} from '@fluent-wallet/consts'
import {fetch} from './fetcher.js'
import {getURL} from './utils.js'

// Core and Ethereum can share a netId. A custom EVM chain can also reuse
// eSpace's netId while reporting a different eth_chainId.
export const TOKEN_MARKET_NETWORKS = {
  [`cfx:${CFX_MAINNET_NETID}`]: {
    chainId: CFX_MAINNET_CHAINID,
    wrappedNative: CFX_MAINNET_WCFX_ADDRESS,
  },
  [`cfx:${CFX_TESTNET_NETID}`]: {
    chainId: CFX_TESTNET_CHAINID,
    wrappedNative: CFX_TESTNET_WCFX_ADDRESS,
  },
  [`eth:${CFX_ESPACE_MAINNET_NETID}`]: {
    chainId: CFX_ESPACE_MAINNET_CHAINID,
    wrappedNative: CFX_ESPACE_MAINNET_WCFX_ADDRESS,
  },
  [`eth:${CFX_ESPACE_TESTNET_NETID}`]: {
    chainId: CFX_ESPACE_TESTNET_CHAINID,
    wrappedNative: CFX_ESPACE_TESTNET_WCFX_ADDRESS,
  },
}

export function normalizeChainId(chainId) {
  if (typeof chainId !== 'string') return null
  return chainId.toLowerCase().replace(/^0x0+(?=[\da-f])/, '0x')
}

export function getMarketNetworkKey(network) {
  if (!network?.type || !Number.isSafeInteger(network?.netId)) return null
  return `${network.type}:${network.netId}`
}

export function getMarketNetwork(network) {
  const networkKey = getMarketNetworkKey(network)
  const market = networkKey && TOKEN_MARKET_NETWORKS[networkKey]
  if (!market) return
  return normalizeChainId(network.chainId) === market.chainId
    ? market
    : undefined
}

const HEX_ADDRESS_RE = /^0x[\da-f]{40}$/i
const REQUEST_MIN_INTERVAL_MS = 250
const REQUEST_TIMEOUT_MS = 10_000
const MAX_CONTRACTS_PER_BATCH = 30

export function normalizeMarketAddress(network, address) {
  if (network?.type === 'cfx') {
    const decoded = decode(
      HEX_ADDRESS_RE.test(address)
        ? encode(address.toLowerCase(), network.netId, false)
        : address,
    )
    if (decoded.netId !== network.netId || decoded.type !== 'contract')
      throw new Error('Invalid Core token contract for network')
    return encode(decoded.hexAddress, decoded.netId, false).toLowerCase()
  }
  if (network?.type !== 'eth' || !HEX_ADDRESS_RE.test(address))
    throw new Error('Invalid eSpace token contract')
  return address.toLowerCase()
}

function parseDecimal(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  try {
    return new Big(value)
  } catch {
    return null
  }
}

function normalizeQuote(row) {
  const price = row.error ? null : parseDecimal(row.priceInUSDT)
  const changePercent24h = parseDecimal(row.priceChange24h)
  const quotedAt = Date.parse(row.priceUpdatedAt)
  return {
    price: price?.gte(0) ? price.toFixed() : null,
    changePercent24h: changePercent24h?.gt(-100)
      ? changePercent24h.toFixed()
      : null,
    quotedAt: Number.isFinite(quotedAt) ? quotedAt : null,
  }
}

const pending = new Map()
const queues = new Map()

// Space requests at least 250 ms apart per Scan host (free quota: 5/s).
async function reserveRequest(queueKey) {
  const previous = queues.get(queueKey) || Promise.resolve()
  const next = previous.then(
    () => new Promise(r => setTimeout(r, REQUEST_MIN_INTERVAL_MS)),
  )
  queues.set(queueKey, next)
  await previous
  void next.then(() => {
    if (queues.get(queueKey) === next) queues.delete(queueKey)
  })
}

function getBatch(network, contracts) {
  const networkKey = getMarketNetworkKey(network)
  const key = `${networkKey}:${contracts.join(',')}`
  if (pending.has(key)) return pending.get(key)
  const promise = (async () => {
    await reserveRequest(networkKey)
    const res = await fetch(getURL(network.netId, 'token/tokeninfos'), {
      searchParams: {contracts: contracts.join(',')},
      timeout: REQUEST_TIMEOUT_MS,
      retry: 0,
    }).json()
    const core = network.type === 'cfx'
    const rows = core ? res.data : res.result
    if ((core ? res.code !== 0 : res.status !== '1') || !Array.isArray(rows))
      throw new Error(res.message || 'Failed to fetch token market data')

    const requestedContracts = new Set(contracts)
    const result = {}
    for (const row of rows) {
      let contract
      try {
        contract = normalizeMarketAddress(network, row.contract)
      } catch {
        continue
      }
      if (!requestedContracts.has(contract)) continue
      result[contract] = normalizeQuote(row)
    }
    return result
  })().finally(() => pending.delete(key))
  pending.set(key, promise)
  return promise
}

/** Returns quotes keyed by normalized contract address. Unavailable fields are null. */
export async function getTokenMarketData({
  network,
  contracts,
  isCurrent = () => true,
}) {
  if (!getMarketNetwork(network)) return {}
  const valid = new Set()
  for (const contract of contracts) {
    try {
      valid.add(normalizeMarketAddress(network, contract))
    } catch {
      continue
    }
  }
  const normalized = [...valid].sort()
  const quotes = {}
  for (let i = 0; i < normalized.length; i += MAX_CONTRACTS_PER_BATCH) {
    if (!isCurrent())
      throw new DOMException('Quote request is no longer current', 'AbortError')
    const batch = normalized.slice(i, i + MAX_CONTRACTS_PER_BATCH)
    Object.assign(quotes, await getBatch(network, batch))
  }
  return quotes
}
