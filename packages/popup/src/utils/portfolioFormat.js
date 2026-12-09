import {Big} from '@fluent-wallet/data-format'
import {getMarketNetwork} from '@fluent-wallet/confluxscan-api/market.js'

function groupThousands(value) {
  const [integer, fraction] = value.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

export function formatPortfolioAmount(network, holding) {
  if (holding.quantity === null) return ''
  const quantity = new Big(holding.quantity)
  const market = getMarketNetwork(network)
  const isUsdToken =
    holding.id !== 'native' && market?.usdTokens.includes(holding.quoteContract)
  const precision = isUsdToken ? 2 : 6
  const rounded = quantity.round(precision, 0)
  if (rounded.eq(0) && quantity.gt(0)) {
    const minimum = new Big(`1e-${precision}`)
    return `<${minimum.toFixed()}`
  }
  return groupThousands(
    isUsdToken ? rounded.toFixed(precision) : rounded.toFixed(),
  )
}

export const formatPortfolioMoney = value =>
  groupThousands(new Big(value).round(2, 0).toFixed(2))

export function formatPortfolioChangeUSD(value) {
  const change = new Big(value)
  const sign = change.gt(0) ? '+' : change.lt(0) ? '-' : ''
  return `${sign}$ ${formatPortfolioMoney(change.abs())}`
}

export function formatPortfolioPercent(value) {
  const rounded = new Big(value).round(2, 0)
  return `${rounded.gt(0) ? '+' : ''}${rounded.toFixed(2)}%`
}

export function getChangeDisplay(percent) {
  const change = new Big(percent ?? 0)
  if (change.abs().lt('0.1'))
    return {colorClassName: 'text-gray-40', percentSuffix: ''}
  return {
    colorClassName: change.gt(0) ? 'text-success' : 'text-error',
    percentSuffix: `(${formatPortfolioPercent(change)})`,
  }
}
