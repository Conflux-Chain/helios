export default {
  metadata: {
    inner: true,
  },
  en: 'Refresh persisted balances. Optional `type: "all"` selects all accounts; `allNetwork: true` selects all networks. Optional `nativeOnly: true` queries only native balances and retains stored token balances. Optional `strict: true` omits failed individual token calls in fallback mode (preserving their stored balances) and rejects native or total query failures instead of saving zero fallback data. Returns `true` on success. Strict mode defaults to false.',
}
