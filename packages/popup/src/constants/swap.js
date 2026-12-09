import {
  CFX_ESPACE_MAINNET_WCFX_ADDRESS,
  CFX_ESPACE_TESTNET_WCFX_ADDRESS,
  ETH_MAINNET_WETH_ADDRESS,
} from '@fluent-wallet/consts'

// Admission only: listed addresses may be decoded with any supported swap ABI.
// This does not imply that each deployed router implements every supported ABI.
// Sources checked on 2026-11-12. Conflux names below are verified contract names;
// in particular, SwappiRouter02 is not Uniswap's SwapRouter02.
export const SWAP_ROUTER_ALLOWLIST = {
  // Ethereum mainnet: Uniswap SwapRouter02 (SWAP_ROUTER_02_ADDRESSES).
  // https://github.com/Uniswap/sdks/blob/main/sdks/sdk-core/src/addresses.ts
  1: ['0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45'],
  // Conflux eSpace testnet; sources are ConfluxScan verified contracts.
  71: [
    // SwappiRouter
    // https://evmapi-testnet.confluxscan.org/api?module=contract&action=getsourcecode&address=0x873789aaf553fd0b4252d0d2b72c6331c47aff2e
    '0x873789aaf553fd0b4252d0d2b72c6331c47aff2e',
    // SwappiRouter02
    // https://evmapi-testnet.confluxscan.org/api?module=contract&action=getsourcecode&address=0x4f2c7ccd7b8d7a05bae594697b31e493d3be4535
    '0x4f2c7ccd7b8d7a05bae594697b31e493d3be4535',
    // WallFreeX Router
    // https://evmapi-testnet.confluxscan.org/api?module=contract&action=getsourcecode&address=0xddae0b2317505630854014ad0f9637d989073597
    '0xddae0b2317505630854014ad0f9637d989073597',
  ],
  // Conflux eSpace mainnet; sources are ConfluxScan verified contracts.
  1030: [
    // SwappiRouter
    // https://evmapi.confluxscan.org/api?module=contract&action=getsourcecode&address=0x62b0873055bf896dd869e172119871ac24aea305
    '0x62b0873055bf896dd869e172119871ac24aea305',
    // SwappiRouter02
    // https://evmapi.confluxscan.org/api?module=contract&action=getsourcecode&address=0xe37b52296b0baa91412cd0cd97975b0805037b84
    '0xe37b52296b0baa91412cd0cd97975b0805037b84',
    // WallFreeX Router
    // https://evmapi.confluxscan.org/api?module=contract&action=getsourcecode&address=0x3b02e356d09e758e2711bc64cf33e48f3e1239b8
    '0x3b02e356d09e758e2711bc64cf33e48f3e1239b8',
  ],
}

export const WRAPPED_NATIVE_TOKENS = {
  1: ETH_MAINNET_WETH_ADDRESS,
  71: CFX_ESPACE_TESTNET_WCFX_ADDRESS,
  1030: CFX_ESPACE_MAINNET_WCFX_ADDRESS,
}
