import {useEffect, useState} from 'react'
import {getTokenMarketData} from '@fluent-wallet/confluxscan-api/market.js'
import usePolling from './usePolling'

export default function usePortfolioQuotes(key, network, holdings) {
  const [result, setResult] = useState(null)
  const current = result?.key === key ? result : null
  const refresh = usePolling(key, 60000, async isCurrent => {
    setResult(previous => ({
      ...(previous?.key === key ? previous : {key}),
      status: 'loading',
    }))
    try {
      const contracts = holdings
        .map(({quoteContract}) => quoteContract)
        .filter(Boolean)
      const quotes = await getTokenMarketData({network, contracts, isCurrent})
      if (isCurrent())
        setResult({
          key,
          quotes,
          quotesRefreshedAt: Date.now(),
          status: 'success',
        })
    } catch {
      if (isCurrent()) setResult(previous => ({...previous, status: 'error'}))
    }
  })

  useEffect(() => {
    if (current?.status !== 'success') return
    const timer = setTimeout(() => {
      setResult(previous =>
        previous === current ? {...current, status: 'idle'} : previous,
      )
    }, 3000)
    return () => clearTimeout(timer)
  }, [current])

  return {
    quotes: current?.quotes,
    quotesRefreshedAt: current?.quotesRefreshedAt,
    status: current?.status ?? (key ? 'loading' : 'idle'),
    refresh,
  }
}
