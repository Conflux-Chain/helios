import {
  getMarketNetwork,
  getMarketNetworkKey,
  normalizeChainId,
  normalizeMarketAddress,
} from '@fluent-wallet/confluxscan-api/market.js'
import {PORTFOLIO_USD_TOKENS} from '../constants/portfolio.js'
import {
  QUERY_ADDRESS,
  QUERY_BALANCE,
  QUERY_TOKEN,
} from '../constants/rpcMethods.js'

export async function readPortfolioAddress(provider, addressId) {
  const [address, tokens] = await Promise.all([
    provider.request({
      method: QUERY_ADDRESS,
      params: {addressId, g: {nativeBalance: 1}},
    }),
    provider.request({
      method: QUERY_TOKEN,
      params: {
        addressId,
        g: {eid: 1, address: 1, decimals: 1, symbol: 1, name: 1, logoURI: 1},
      },
    }),
  ])
  if (!address) return address
  // Preserve the entity-ID order of the address's watched-token list.
  const token = [...tokens].sort((a, b) => a.eid - b.eid)
  const balance = token.length
    ? await provider.request({
        method: QUERY_BALANCE,
        params: {
          addressId,
          tokenId: token.map(t => t.eid),
          g: {value: 1, _token: {eid: 1}},
        },
      })
    : []
  return {...address, token, balance}
}

export function getPortfolioIdentity(address) {
  const {network, eid, value} = address ?? {}
  if (!eid || !value || !network?.eid) return null
  return `${network.type}:${network.netId}:${
    normalizeChainId(network.chainId) ?? ''
  }:${network.eid}:${eid}:${value.toLowerCase()}`
}

function normalizedTokenAddress(network, address) {
  try {
    return normalizeMarketAddress(network, address)
  } catch {
    return null
  }
}

export function buildPortfolioHoldings(address, network) {
  const balances = new Map()
  for (const balance of address?.balance ?? []) {
    // The reverse lookup of a component reference returns one parent object.
    if (balance.token?.eid != null)
      balances.set(balance.token.eid, balance.value)
  }
  const market = getMarketNetwork(network)
  const usdTokens = market
    ? PORTFOLIO_USD_TOKENS[getMarketNetworkKey(network)] ?? []
    : []
  const tokenHoldings = new Map()
  for (const token of address?.token ?? []) {
    const contract = normalizedTokenAddress(network, token.address)
    const key = contract ?? token.eid
    const balance = balances.get(token.eid)
    const previous = tokenHoldings.get(key)
    if (previous) {
      // Address aliases share one balance. Prefer a cached record, then the older token ID.
      const cached = balance != null
      const previousCached = balances.get(previous.eid) != null
      if (previousCached && !cached) continue
      if (previousCached === cached && previous.eid <= token.eid) continue
    }
    tokenHoldings.set(key, {
      ...token,
      id: token.eid,
      balance: balance ?? '0x0',
      quoteContract: market ? contract : null,
      isUsdToken: Boolean(contract && usdTokens.includes(contract)),
    })
  }
  const ticker = network?.ticker ?? {}
  return [
    {
      ...ticker,
      id: 'native',
      decimals: ticker.decimals ?? 18,
      logoURI: ticker.iconUrls?.[0],
      balance: address?.nativeBalance ?? null,
      quoteContract: market?.wrappedNative ?? null,
      isUsdToken: false,
    },
    ...tokenHoldings.values(),
  ]
}
