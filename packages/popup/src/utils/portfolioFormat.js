import {Big} from '@fluent-wallet/data-format'

// Homepage portfolio formatting uses thousands grouping, 2-decimal precision for
// listed USD stablecoins, and signed USD/percentage strings, which differ from
// the general balance helpers in @fluent-wallet/data-format.
const USD_TOKEN_PRECISION = 2
const DEFAULT_TOKEN_PRECISION = 6
const MIN_DISPLAY_CHANGE_PERCENT = '0.1'

function groupThousands(value) {
  const [integer, fraction] = value.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

export function formatPortfolioAmount(holding) {
  if (holding.quantity === null) return ''
  const quantity = new Big(holding.quantity)
  const isUsdToken = Boolean(holding.isUsdToken)
  const precision = isUsdToken ? USD_TOKEN_PRECISION : DEFAULT_TOKEN_PRECISION
  const rounded = quantity.round(precision, 0)
  if (rounded.eq(0) && quantity.gt(0)) {
    const minimum = new Big(`1e-${precision}`)
    return `<${minimum.toFixed()}`
  }
  return groupThousands(
    isUsdToken ? rounded.toFixed(precision) : rounded.toFixed(),
  )
}

const formatMoneyAmount = value =>
  groupThousands(new Big(value).round(2, 0).toFixed(2))

export const formatPortfolioUSD = value => `$${formatMoneyAmount(value)}`

export function formatPortfolioChangeUSD(value) {
  const change = new Big(value)
  const sign = change.gt(0) ? '+' : change.lt(0) ? '-' : ''
  return `${sign}${formatPortfolioUSD(change.abs())}`
}

export function formatPortfolioPercent(value) {
  const rounded = new Big(value).round(2, 0)
  return `${rounded.gt(0) ? '+' : ''}${rounded.toFixed(2)}%`
}

export function getChangeDisplay(percent) {
  const change = new Big(percent ?? 0)
  if (change.abs().lt(MIN_DISPLAY_CHANGE_PERCENT))
    return {colorClassName: 'text-gray-40', percentSuffix: ''}
  return {
    colorClassName: change.gt(0) ? 'text-success' : 'text-error',
    percentSuffix: `(${formatPortfolioPercent(change)})`,
  }
}
