import BN from 'bn.js'
import {Big, formatHexToDecimal} from '@fluent-wallet/data-format'

export function holdingsSignature(holdings) {
  return JSON.stringify(
    holdings
      .map(({id, address, decimals}) => [
        id,
        address?.toLowerCase(),
        decimals ?? 18,
      ])
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  )
}

export function holdingQuantity({balance, decimals = 18}) {
  if (balance === null || balance === undefined) return null
  if (!Number.isInteger(decimals) || decimals < 0)
    throw new Error('Invalid token decimals')
  const raw = /^0x/i.test(balance) ? formatHexToDecimal(balance) : balance
  const quantity = new Big(raw).times(`1e-${decimals}`)
  if (quantity.lt(0)) throw new Error('Invalid token balance')
  return quantity
}

function decimalParts(value) {
  const [whole, fraction = ''] = value.toFixed().split('.')
  return {units: new BN(whole + fraction, 10), decimals: fraction.length}
}

const powerOfTen = decimals => new BN(10).pow(new BN(decimals))
const decimalFromUnits = (units, decimals) =>
  new Big(`${units.toString(10)}e-${decimals}`).toFixed()

const VALUATION_DECIMALS = 400
const valuationScale = powerOfTen(VALUATION_DECIMALS)

function decimalQuotient(numerator, denominator) {
  // Token quantities can have 255 decimal places, and fractional prices add more.
  // Scaling before integer division keeps up to 400 places in the final change.
  const units = numerator.mul(valuationScale).div(denominator)
  return decimalFromUnits(units, VALUATION_DECIMALS)
}

function portfolioTotals(valuesByChangePercent) {
  // Value current holdings at prices from 24 hours ago, grouping by 24h price change.
  // totalUSD = sum(group.currentUSD)
  // previousUSD = sum(group.currentUSD / (1 + group.changePercent24h / 100))
  // changeUSD = totalUSD - previousUSD
  // changePercent = 100 * changeUSD / previousUSD (null if previousUSD is zero)
  const groups = Array.from(
    valuesByChangePercent,
    ([changePercent, value]) => ({
      value: decimalParts(value),
      growth: decimalParts(new Big(changePercent).times('0.01').plus(1)),
    }),
  )
  // Use one USD unit fine enough to represent every group's current value exactly.
  const usdDecimals = groups.reduce(
    (max, {value}) => Math.max(max, value.decimals),
    0,
  )
  let currentUnits = new BN(0)
  let previousNumerator = new BN(0)
  let previousDenominator = new BN(1)
  for (const {value, growth} of groups) {
    const valueUnits = value.units.mul(powerOfTen(usdDecimals - value.decimals))
    currentUnits = currentUnits.add(valueUnits)
    // A group's previous value can be a repeating decimal. Sum exact fractions
    // reduced by GCD so denominators stay bounded and truncation happens only once.
    const pastNumerator = valueUnits.mul(powerOfTen(growth.decimals))
    const commonDivisor = previousDenominator.gcd(growth.units)
    const nextNumerator = previousNumerator
      .mul(growth.units.div(commonDivisor))
      .add(pastNumerator.mul(previousDenominator.div(commonDivisor)))
    const nextDenominator = previousDenominator
      .div(commonDivisor)
      .mul(growth.units)
    const reducedDivisor = nextNumerator.gcd(nextDenominator)
    previousNumerator = nextNumerator.div(reducedDivisor)
    previousDenominator = nextDenominator.div(reducedDivisor)
  }
  const changeNumerator = currentUnits
    .mul(previousDenominator)
    .sub(previousNumerator)
  return {
    totalUSD: decimalFromUnits(currentUnits, usdDecimals),
    changeUSD: decimalQuotient(
      changeNumerator,
      previousDenominator.mul(powerOfTen(usdDecimals)),
    ),
    changePercent: previousNumerator.isZero()
      ? null
      : decimalQuotient(changeNumerator.muln(100), previousNumerator),
  }
}

export function createPortfolioSnapshot({
  holdings,
  market = {},
  quotesRefreshedAt = null,
}) {
  const valuesByChangePercent = new Map()
  const rows = holdings.map(holding => {
    const quantity = holdingQuantity(holding)
    const quote = holding.quoteContract
      ? market[holding.quoteContract]
      : undefined
    const price = quote?.price ?? null
    const changePercent24h = quote?.changePercent24h ?? '0'
    const value =
      quantity !== null && price !== null ? quantity.times(price) : null
    if (value?.gt(0)) {
      valuesByChangePercent.set(
        changePercent24h,
        value.plus(valuesByChangePercent.get(changePercent24h) ?? 0),
      )
    }
    return {
      ...holding,
      quantity: quantity?.toFixed() ?? null,
      valueUSD: value?.toFixed() ?? null,
      changePercent24h,
      price,
      quotedAt: quote?.quotedAt ?? null,
    }
  })
  return {
    holdings: rows,
    ...portfolioTotals(valuesByChangePercent),
    quotesRefreshedAt,
  }
}
