import {useMemo} from 'react'
import useSWR from 'swr'
import {useRPCProvider} from '@fluent-wallet/use-rpc'
import {getMarketNetwork} from '@fluent-wallet/confluxscan-api/market.js'
import {useCurrentAddress} from './useApi'
import usePolling from './usePolling'
import usePortfolioQuotes from './usePortfolioQuotes'
import {RPC_METHODS} from '../constants'
import {
  getPortfolioIdentity,
  buildPortfolioHoldings,
  readPortfolioAddress,
} from '../utils/portfolioHoldings'
import {
  holdingsSignature,
  createPortfolioSnapshot,
} from '../utils/tokenPortfolio'

const BALANCE_POLL_INTERVAL_MS = 3_000

export default function useHomePortfolio() {
  const {data: address} = useCurrentAddress()
  const {provider} = useRPCProvider()
  const {network} = address
  const identity = getPortfolioIdentity(address)
  const {data, error, mutate} = useSWR(
    identity && provider ? ['homePortfolio', identity] : null,
    () => readPortfolioAddress(provider, address.eid),
    {refreshInterval: 0, onError: () => {}},
  )
  const holdings = useMemo(
    () => buildPortfolioHoldings(data, network),
    [data, network],
  )
  const tokenSignature = useMemo(() => holdingsSignature(holdings), [holdings])
  const marketNetwork = getMarketNetwork(network)
  const ready = Boolean(identity && data && provider)
  // Cache quotes per account and market network so token-list edits refresh
  // quotes without clearing existing prices back to a skeleton.
  const quoteCacheKey = ready && marketNetwork ? identity : null
  // Quantity changes revalue the snapshot without restarting either poll.
  const pollKey = useMemo(
    () => (ready ? [identity, provider, tokenSignature] : null),
    [ready, identity, provider, tokenSignature],
  )
  const refreshBalances = usePolling(
    pollKey,
    BALANCE_POLL_INTERVAL_MS,
    async isCurrent => {
      try {
        await provider.request({
          method: RPC_METHODS.WALLETDB_REFETCH_BALANCE,
          networkName: network.name,
          params: {strict: true},
        })
      } catch {
        // The DB still has the last saved balances and any changes to watched tokens.
      }
      if (isCurrent()) await mutate()
    },
  )
  const {
    quotes,
    quotesRefreshedAt,
    status: quoteStatus,
    refresh: refreshQuotes,
  } = usePortfolioQuotes({
    pollKey: marketNetwork ? pollKey : null,
    cacheKey: quoteCacheKey,
    network,
    holdings,
  })
  const snapshot = useMemo(
    () =>
      createPortfolioSnapshot({
        holdings,
        market: quotes,
        quotesRefreshedAt,
      }),
    [holdings, quotes, quotesRefreshedAt],
  )
  return {
    snapshot,
    status: ready ? quoteStatus : !data && error ? 'error' : 'loading',
    network,
    supportsMarket: Boolean(marketNetwork),
    // Mutating local holdings updates tokenSignature -> pollKey, which restarts
    // both balance and quote polling automatically after token-list edits.
    reloadHoldings: () => mutate(),
    retry: () =>
      ready ? Promise.all([refreshBalances(), refreshQuotes()]) : mutate(),
  }
}
