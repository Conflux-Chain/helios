import {useEffect, useReducer} from 'react'
import {getTokenMarketData} from '../utils/portfolioMarket'
import usePolling from './usePolling'

const QUOTE_POLL_INTERVAL_MS = 60_000
const SUCCESS_FEEDBACK_DURATION_MS = 3_000

function preserveSameCacheKey(state, cacheKey) {
  return state?.cacheKey === cacheKey ? state : {cacheKey}
}

export function quotesReducer(state, action) {
  switch (action.type) {
    case 'START':
      return {
        ...preserveSameCacheKey(state, action.cacheKey),
        status: 'loading',
      }
    case 'SUCCESS':
      return {
        cacheKey: action.cacheKey,
        quotes: action.quotes,
        quotesRefreshedAt: action.quotesRefreshedAt,
        status: 'success',
      }
    case 'ERROR':
      return {
        ...preserveSameCacheKey(state, action.cacheKey),
        status: 'error',
      }
    case 'IDLE':
      if (
        state?.cacheKey === action.cacheKey &&
        state.status === 'success' &&
        state.quotesRefreshedAt === action.quotesRefreshedAt
      ) {
        return {...state, status: 'idle'}
      }
      return state
    default:
      return state
  }
}

export default function usePortfolioQuotes({
  pollKey,
  cacheKey = pollKey,
  network,
  contracts,
}) {
  const [state, dispatch] = useReducer(quotesReducer, null)
  const current =
    cacheKey != null && state?.cacheKey === cacheKey ? state : null

  const refresh = usePolling(
    pollKey,
    QUOTE_POLL_INTERVAL_MS,
    async isCurrent => {
      dispatch({type: 'START', cacheKey})
      try {
        const quotes = await getTokenMarketData({network, contracts, isCurrent})
        if (isCurrent()) {
          dispatch({
            type: 'SUCCESS',
            cacheKey,
            quotes,
            quotesRefreshedAt: Date.now(),
          })
        }
      } catch {
        if (isCurrent()) dispatch({type: 'ERROR', cacheKey})
      }
    },
  )

  const currentStatus = current?.status
  const activeCacheKey = current?.cacheKey
  const quotesRefreshedAt = current?.quotesRefreshedAt

  useEffect(() => {
    if (currentStatus !== 'success') return
    const timer = setTimeout(() => {
      dispatch({type: 'IDLE', cacheKey: activeCacheKey, quotesRefreshedAt})
    }, SUCCESS_FEEDBACK_DURATION_MS)
    return () => clearTimeout(timer)
  }, [currentStatus, activeCacheKey, quotesRefreshedAt])

  return {
    quotes: current?.quotes,
    quotesRefreshedAt,
    status: currentStatus ?? (pollKey ? 'loading' : 'idle'),
    refresh,
  }
}
