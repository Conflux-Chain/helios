import {useMemo} from 'react'
import useSWR from 'swr'
import {useRPCProvider} from '@fluent-wallet/use-rpc'
import {RPC_METHODS} from '../constants'
import {
  buildPortfolioHoldings,
  getPortfolioIdentity,
  readPortfolioAddress,
} from '../utils/portfolioHoldings'
import {holdingsSignature} from '../utils/tokenPortfolio'
import {useCurrentAddress} from './useApi'
import usePolling from './usePolling'

const BALANCE_POLL_INTERVAL_MS = 3_000

export default function usePortfolioHoldings() {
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
  const isHoldingsLoaded = Boolean(identity && provider && data)

  // String key restarts polling on account/network/token-list changes without
  // depending on array reference stability or restarting on balance changes.
  const pollKey = isHoldingsLoaded ? `${identity}|${tokenSignature}` : null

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

  return {
    identity,
    network,
    holdings,
    isHoldingsLoaded,
    error,
    pollKey,
    reloadHoldings: () => mutate(),
    refreshBalances,
  }
}
