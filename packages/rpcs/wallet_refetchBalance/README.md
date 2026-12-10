# @fluent-wallet/wallet_refetch-balance

`wallet_refetchBalance` refreshes persisted balances for the selected account and network. Optional params:

- `type: 'all'`: refresh all accounts.
- `allNetwork: true`: refresh all networks.
- `nativeOnly: boolean`: default `false`. When enabled, query only native balances (`tokens: ['0x0']`) for the selected scope. ERC20/CRC20 contracts are not queried and their stored balances are retained. Combine with `type: 'all'` to refresh every account on the current network.
- `strict: boolean`: default `false`. When enabled, forward strict failure handling to the balance query. A balance checker failure can still recover through individual RPC calls: failed individual token calls are omitted so their last stored balances are retained while native and other successful token balances still update; native balance failure or total failure rejects the round without persisting partial or zero fallback data. Note that when an on-chain `BalanceChecker` contract succeeds, any single-token revert swallowed as `0` inside the contract cannot be distinguished from a zero balance.

Successful calls return `true`. Use the request's `networkName` to pin a refresh to a network. No database schema migration is required.
