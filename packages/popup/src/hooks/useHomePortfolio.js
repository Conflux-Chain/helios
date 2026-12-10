import {useMemo} from 'react'
import {getMarketNetwork} from '../utils/portfolioMarket'
import {createPortfolioSnapshot} from '../utils/tokenPortfolio'
import usePortfolioHoldings from './usePortfolioHoldings'
import usePortfolioQuotes from './usePortfolioQuotes'

function derivePortfolioStatus({isHoldingsLoaded, holdingsError, quoteStatus}) {
  if (!isHoldingsLoaded) {
    return holdingsError ? 'error' : 'loading'
  }
  return quoteStatus
}

export default function useHomePortfolio() {
  const {
    identity,
    network,
    holdings,
    isHoldingsLoaded,
    error: holdingsError,
    pollKey,
    reloadHoldings,
    refreshBalances,
  } = usePortfolioHoldings()

  const marketNetwork = getMarketNetwork(network)
  const quoteContracts = useMemo(
    () => holdings.map(({quoteContract}) => quoteContract).filter(Boolean),
    [holdings],
  )

  const {
    quotes,
    quotesRefreshedAt,
    status: quoteStatus,
    refresh: refreshQuotes,
  } = usePortfolioQuotes({
    pollKey: marketNetwork ? pollKey : null,
    cacheKey: isHoldingsLoaded && marketNetwork ? identity : null,
    network,
    contracts: quoteContracts,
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
    status: derivePortfolioStatus({
      isHoldingsLoaded,
      holdingsError,
      quoteStatus,
    }),
    network,
    supportsMarket: Boolean(marketNetwork),
    reloadHoldings,
    retry: () =>
      isHoldingsLoaded
        ? Promise.all([refreshBalances(), refreshQuotes()])
        : reloadHoldings(),
  }
}
