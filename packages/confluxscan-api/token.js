import {fetch} from './fetcher.js'
import {getURL, isCoreNetworkId} from './utils.js'

const DEFAULT_TIMEOUT_MS = 10_000

export async function getTokenInfos({
  networkId,
  contracts,
  timeout = DEFAULT_TIMEOUT_MS,
}) {
  if (!Number.isInteger(networkId))
    throw new Error('invalid networkId, must be a integer')

  const list = Array.isArray(contracts) ? contracts : [contracts]
  if (!list.length) return []

  const res = await fetch(getURL(networkId, 'token/tokeninfos'), {
    searchParams: {contracts: list.join(',')},
    timeout,
    retry: 0,
  }).json()

  // Core Space and eSpace Scan APIs use different response formats.
  const isCore = isCoreNetworkId(networkId)
  const rows = isCore ? res.data : res.result
  if ((isCore ? res.code !== 0 : res.status !== '1') || !Array.isArray(rows)) {
    throw new Error(res.message || 'Failed to fetch token information')
  }

  return rows
}
