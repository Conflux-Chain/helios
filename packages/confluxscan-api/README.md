# @fluent-wallet/confluxscan-api

## Token market data

```js
import {
  getTokenMarketData,
  getMarketNetwork,
} from '@fluent-wallet/confluxscan-api/market.js'

const network = {type: 'cfx', netId: 1029, chainId: '0x405'}
const contracts = [getMarketNetwork(network).wrappedNative]
const quotes = await getTokenMarketData({network, contracts})
// { [normalizedContract]: {price: '0.03', changePercent24h: '5.2', quotedAt: 1796110000000} }
```

`GET /token/tokeninfos?contracts=<comma-separated contracts>` accepts up to 30 contracts. The client normalizes and deduplicates addresses, splits larger lists, shares identical in-flight batches and spaces request starts at least 250 ms apart per host. Before scheduling each batch, it checks the optional `isCurrent()` callback. If the callback returns `false`, the call rejects with `AbortError`. Other callers can still receive any batch they already share. Requests time out after 10 seconds. The caller owns retries.

| Network | Input format | Successful response |
| --- | --- | --- |
| Core mainnet / testnet (`cfx`, 1029 / 1) | Base32 contract for the same netId (verbose form accepted), or `0x` contract converted to that network's Base32 format | `code: 0`, `data: []` |
| eSpace mainnet / testnet (`eth`, 1030 / 71) | `0x` contract, case insensitive | `status: '1'`, `result: []` |

The market must match the network `type`, numeric `netId` and hexadecimal `chainId`. Core mainnet and testnet use chain IDs `0x405` and `0x1`. eSpace mainnet and testnet use `0x406` and `0x47`. If the chain ID is missing, malformed or mismatched, `getTokenMarketData` returns `{}` without a request, even when the RPC reports a supported `netId`.

The endpoint comes from `CFX_SCAN_API_ENDPOINTS`. The adapter returns `priceInUSDT` as a nonnegative decimal string in `price`. It returns `priceChange24h` as a decimal string in `changePercent24h` for changes greater than `-100`. A value of `'5.2'` means **5.2%**. It converts `priceUpdatedAt` to a millisecond timestamp in `quotedAt`. Each missing or invalid field becomes `null`, and a per-token error sets its price to `null`. Transport errors, unsuccessful envelopes and malformed response arrays reject the call.

Invalid token addresses, Core Base32 contracts from a different network, and Core noncontract addresses are skipped individually. An empty valid contract set makes no request.

`TOKEN_MARKET_NETWORKS` gets its Core Space and eSpace WCFX addresses from `@fluent-wallet/consts`.
