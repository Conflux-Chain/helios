import {useEffect, useState} from 'react'
import {getTokenMarketData} from '@fluent-wallet/confluxscan-api/market.js'
import usePolling from './usePolling'

const QUOTE_POLL_INTERVAL_MS = 60_000
const SUCCESS_FEEDBACK_DURATION_MS = 3_000

export default function usePortfolioQuotes({
  pollKey,
  cacheKey = pollKey,
  network,
  holdings,
}) {
  const [result, setResult] = useState(null)
  const current =
    cacheKey != null && result?.cacheKey === cacheKey ? result : null
  const setStatus = status =>
    setResult(previous => ({
      ...(previous?.cacheKey === cacheKey ? previous : {cacheKey}),
      status,
    }))
  const refresh = usePolling(
    pollKey,
    QUOTE_POLL_INTERVAL_MS,
    async isCurrent => {
      setStatus('loading')
      try {
        const contracts = holdings
          .map(({quoteContract}) => quoteContract)
          .filter(Boolean)
        const quotes = await getTokenMarketData({network, contracts, isCurrent})
        if (isCurrent())
          setResult({
            cacheKey,
            quotes,
            quotesRefreshedAt: Date.now(),
            status: 'success',
          })
      } catch {
        if (isCurrent()) setStatus('error')
      }
    },
  )

  useEffect(() => {
    if (current?.status !== 'success') return
    const timer = setTimeout(() => {
      setResult(previous =>
        previous === current ? {...current, status: 'idle'} : previous,
      )
    }, SUCCESS_FEEDBACK_DURATION_MS)
    return () => clearTimeout(timer)
  }, [current])

  return {
    quotes: current?.quotes,
    quotesRefreshedAt: current?.quotesRefreshedAt,
    status: current?.status ?? (pollKey ? 'loading' : 'idle'),
    refresh,
  }
}
