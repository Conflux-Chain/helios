import {
  CFX_MAINNET_NETID,
  CFX_ESPACE_MAINNET_NETID,
} from '@fluent-wallet/consts'
import {getMarketNetworkKey} from '@fluent-wallet/confluxscan-api/market.js'

// Mainnet USD token contracts displayed with 2-decimal precision on the homepage.
// Looked up only after getMarketNetwork(network) validates type, netId, and chainId.
// Verified against ConfluxScan /token/tokeninfos.
export const PORTFOLIO_USD_TOKENS = {
  // Conflux Core mainnet USD stablecoin contracts
  [getMarketNetworkKey({type: 'cfx', netId: CFX_MAINNET_NETID})]: [
    // cUSDT (conflux USDT)
    'cfx:acf2rcsh8payyxpg6xj7b0ztswwh81ute60tsw35j7',
    // cUSDC (conflux USDC)
    'cfx:aca13suyk7mbgxw9y3wbjn9vd136swu6s21tg67xmb',
  ],
  // Conflux eSpace mainnet USD stablecoin contracts
  [getMarketNetworkKey({type: 'eth', netId: CFX_ESPACE_MAINNET_NETID})]: [
    // USDT0 (USDT0)
    '0xaf37e8b6c9ed7f6318979f56fc287d76c30847ff',
    // USDT (Tether USD)
    '0xfe97e85d13abd9c1c33384e796f10b73905637ce',
    // USDC (USD Coin)
    '0x6963efed0ab40f6c3d7bda44a05dcf1437c44372',
  ],
}
