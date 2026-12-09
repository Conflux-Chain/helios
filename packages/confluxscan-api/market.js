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
    usdTokens: [
      'cfx:acf2rcsh8payyxpg6xj7b0ztswwh81ute60tsw35j7',
      'cfx:aca13suyk7mbgxw9y3wbjn9vd136swu6s21tg67xmb',
    ],
  },
  [`cfx:${CFX_TESTNET_NETID}`]: {
    chainId: CFX_TESTNET_CHAINID,
    wrappedNative: CFX_TESTNET_WCFX_ADDRESS,
    usdTokens: [],
  },
  [`eth:${CFX_ESPACE_MAINNET_NETID}`]: {
    chainId: CFX_ESPACE_MAINNET_CHAINID,
    wrappedNative: CFX_ESPACE_MAINNET_WCFX_ADDRESS,
    usdTokens: [
      '0xaf37e8b6c9ed7f6318979f56fc287d76c30847ff',
      '0xfe97e85d13abd9c1c33384e796f10b73905637ce',
      '0x6963efed0ab40f6c3d7bda44a05dcf1437c44372',
    ],
  },
  [`eth:${CFX_ESPACE_TESTNET_NETID}`]: {
    chainId: CFX_ESPACE_TESTNET_CHAINID,
    wrappedNative: CFX_ESPACE_TESTNET_WCFX_ADDRESS,
    usdTokens: [],
  },
}

export function getMarketNetwork(network) {
  if (!Number.isSafeInteger(network?.netId)) return
  const {type, netId, chainId} = network
  const market = TOKEN_MARKET_NETWORKS[`${type}:${netId}`]
  if (!market || typeof chainId !== 'string') return
  const normalizedChainId = chainId
    .toLowerCase()
    .replace(/^0x0+(?=[\da-f])/, '0x')
  return normalizedChainId === market.chainId ? market : undefined
}

export function normalizeMarketAddress(network, address) {
  if (network?.type === 'cfx') {
    const decoded = decode(
      /^0x[\da-f]{40}$/i.test(address)
        ? encode(address.toLowerCase(), network.netId, false)
        : address,
    )
    if (decoded.netId !== network.netId || decoded.type !== 'contract')
      throw new Error('Invalid Core token contract for network')
    return encode(decoded.hexAddress, decoded.netId, false).toLowerCase()
  }
  if (network?.type !== 'eth' || !/^0x[\da-f]{40}$/i.test(address))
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
async function reserveRequest(networkId) {
  const previous = queues.get(networkId) || Promise.resolve()
  const next = previous.then(() => new Promise(r => setTimeout(r, 250)))
  queues.set(networkId, next)
  await previous
  void next.then(() => {
    if (queues.get(networkId) === next) queues.delete(networkId)
  })
}

function getBatch(network, contracts) {
  const key = `${network.type}:${network.netId}:${contracts.join(',')}`
  if (pending.has(key)) return pending.get(key)
  const promise = (async () => {
    await reserveRequest(network.netId)
    const res = await fetch(getURL(network.netId, 'token/tokeninfos'), {
      searchParams: {contracts: contracts.join(',')},
      timeout: 10000,
      retry: 0,
    }).json()
    const core = network.type === 'cfx'
    const rows = core ? res.data : res.result
    if ((core ? res.code !== 0 : res.status !== '1') || !Array.isArray(rows))
      throw new Error(res.message || 'Failed to fetch token market data')

    const result = {}
    for (const row of rows) {
      let contract
      try {
        contract = normalizeMarketAddress(network, row.contract)
      } catch {
        continue
      }
      if (!contracts.includes(contract)) continue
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
  for (let i = 0; i < normalized.length; i += 30) {
    if (!isCurrent())
      throw new DOMException('Quote request is no longer current', 'AbortError')
    const batch = normalized.slice(i, i + 30)
    Object.assign(quotes, await getBatch(network, batch))
  }
  return quotes
}
