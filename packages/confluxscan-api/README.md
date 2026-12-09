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

Invalid token addresses, Core Base32 contracts from a different network, and Core noncontract addresses are skipped individually. An empty valid contract set makes no request. Address failures leave holdings and their quantities visible while excluding their missing quotes from valuation; amount formatting uses the same normalization and falls back to the normal six-decimal rule for invalid addresses.

`TOKEN_MARKET_NETWORKS` gets its Core Space and eSpace WCFX addresses from `@fluent-wallet/consts` and lists the five mainnet USD token contracts used for homepage amount precision. The swap decoder uses the same eSpace addresses and the shared Ethereum mainnet WETH address. The homepage values native CFX and WCFX separately using their respective balances and the WCFX quote.

The homepage calculates with full base-unit precision, uses zero for missing 24h changes, and excludes missing prices from portfolio totals. Previous holding value is `currentValue / (1 + changePercent24h / 100)`. The portfolio percentage is the summed value difference divided by summed previous value.

On networks without market support, the homepage hides the USD portfolio total, its change and quote-update feedback, and does not start quote refreshes or price-polling timers. Token quantities remain visible and continue refreshing on the balance schedule. Visibility, polling and quote requests all use `getMarketNetwork` to match the same network identity.

## Homepage refresh

The homepage refreshes balances and quotes independently on mount. Balance requests run every 3 seconds after completion, while quote requests run every 60 seconds after completion. Each poll waits for its own request to finish before starting the next. The balance poll calls `wallet_refetchBalance({strict: true})` and revalidates the local holdings through SWR. Rows and totals use the same holdings and latest successful quotes. A local balance change updates both as soon as SWR reads it, even while a chain request is pending.

The refresh indicator and retry button follow the quote request. The homepage records `quotesRefreshedAt` when a quote request succeeds, even if Scan returns no quotes. Each quote's `quotedAt` comes from Scan. A failed request retains the previous quotes and refresh time while balances continue updating. Success feedback lasts three seconds. Retrying immediately requests both balances and quotes.

Each homepage keeps its latest successful quotes in React state. Switching accounts, networks or watched tokens starts fresh polls and discards late responses from the previous selection. Unmounting the homepage stops both polls. Opening it again starts a fresh balance and quote refresh.

No wallet DB schema migration is needed. Existing balance RPC callers retain their default best-effort behavior; global SWR polling settings are unchanged.
