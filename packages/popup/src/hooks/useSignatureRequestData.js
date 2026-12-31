import {useMemo} from 'react'
import {prepareTypedData} from '@fluent-wallet/typed-data-spec'
import {
  CFX_SIGN_TYPED_DATA_V4,
  ETH_SIGN_TYPED_DATA_V4,
} from '../constants/rpcMethods'
import {useAddressByNetworkId, usePendingAuthReq} from './useApi'

const parseTypedData = (method, value, netId) => {
  if (method !== ETH_SIGN_TYPED_DATA_V4 && method !== CFX_SIGN_TYPED_DATA_V4) {
    return {}
  }

  if (typeof value !== 'string') return {}

  let parsed
  try {
    parsed = JSON.parse(value)
  } catch {
    return {}
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {}
  }

  try {
    const type = method === CFX_SIGN_TYPED_DATA_V4 ? 'cfx' : 'eth'
    return prepareTypedData(type, parsed, {
      preserveAddressFormat: true,
      netId,
    })
  } catch {
    // Keep the original review data. The signing request is validated again
    // by the background RPC before it is approved.
    return parsed
  }
}

/**
 * Read the pending signature request, resolve its account, and parse typed data.
 */
export const useSignatureRequestData = () => {
  const pendingAuthReq = usePendingAuthReq()
  const [{req, app, site}] = pendingAuthReq?.length ? pendingAuthReq : [{}]
  const dappAccountId = app?.currentAccount?.eid
  const dappNetworkId = app?.currentNetwork?.eid
  const dappNetId = app?.currentNetwork?.netId

  const {value: address} = useAddressByNetworkId(dappAccountId, dappNetworkId)
  const typedData = useMemo(
    () => parseTypedData(req?.method, req?.params?.[1], dappNetId),
    [req?.method, req?.params, dappNetId],
  )
  return {req, app, site, address, typedData}
}
