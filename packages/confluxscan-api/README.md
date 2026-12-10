# @fluent-wallet/confluxscan-api

## Token infos

```js
import {getTokenInfos} from '@fluent-wallet/confluxscan-api/token.js'

const rows = await getTokenInfos({
  networkId: 1029,
  contracts: ['cfx:acg158kvr8zanb1bs048ryb6rtrhr283ma70vz70tx'],
})
```

Calls `GET /token/tokeninfos?contracts=<comma-separated contracts>` on the network's `CFX_SCAN_API_ENDPOINTS` host (default timeout: 10 seconds, no retries).

- Core Space (`1029`, `1`): expects `code === 0` and array `data`.
- eSpace (`1030`, `71`): expects `status === '1'` and array `result`.

Returns the raw token info array and throws on transport errors, unsuccessful envelopes, or malformed payloads. Callers own address normalization, batching (up to 30 contracts per request), rate limiting, and field parsing.
