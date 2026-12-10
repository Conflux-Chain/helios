import {describe, expect, it, vi} from 'vitest'
import {decode} from '@fluent-wallet/base32-address'
import {getMarketNetwork} from './portfolioMarket.js'
import {PORTFOLIO_USD_TOKENS} from '../constants/portfolio.js'
import {buildPortfolioHoldings} from './portfolioHoldings'
import {createPortfolioSnapshot, holdingQuantity} from './tokenPortfolio'
import {
  formatPortfolioAmount,
  formatPortfolioChangeUSD,
  formatPortfolioUSD,
  formatPortfolioPercent,
  getChangeDisplay,
} from './portfolioFormat'

const core = {type: 'cfx', netId: 1029, chainId: '0x405'}
const coreTestnet = {type: 'cfx', netId: 1, chainId: '0x1'}
const espace = {type: 'eth', netId: 1030, chainId: '0x406'}
const espaceTestnet = {type: 'eth', netId: 71, chainId: '0x47'}
const nativeBalance = '0x1bc16d674ec80000' // 2 CFX
const [coreNative] = buildPortfolioHoldings({nativeBalance}, core)
const [espaceNative] = buildPortfolioHoldings({nativeBalance}, espace)

function formatTokenAmount(network, address, quantity) {
  const [, holding] = buildPortfolioHoldings(
    {token: [{eid: 42, address}]},
    network,
  )
  return formatPortfolioAmount({...holding, quantity})
}

describe('homepage quantity precision', () => {
  it.each([
    ['0x8b8689c7f3014a4d86e4d1d0daaf74a47f5e0f27', core, coreTestnet],
    [PORTFOLIO_USD_TOKENS['eth:1030'][0], espace, espaceTestnet],
  ])(
    'uses two decimals for %s only on its mainnet',
    (contract, mainnet, testnet) => {
      const address = contract.toUpperCase()
      const quantity = '1234.5678919'
      expect(formatTokenAmount(mainnet, address, quantity)).toBe('1,234.56')
      expect(formatTokenAmount(testnet, address, quantity)).toBe('1,234.567891')
    },
  )
  it.each([
    ['0', '0.00', '0'],
    ['0.0000009', '<0.01', '<0.000001'],
    ['0.009999', '<0.01', '0.009999'],
    ['0.01', '0.01', '0.01'],
  ])(
    'uses the display precision for small balances of %s',
    (quantity, stable, regular) => {
      const token = {
        id: 42,
        isUsdToken: true,
        quantity,
      }
      expect(formatPortfolioAmount(token)).toBe(stable)
      expect(formatPortfolioAmount({...espaceNative, quantity})).toBe(regular)
    },
  )
  it('ignores the symbol and name of an unlisted token', () => {
    expect(
      formatPortfolioAmount({
        id: 42,
        isUsdToken: false,
        quantity: '1.23456789',
        name: 'USDT',
        symbol: 'USDT',
      }),
    ).toBe('1.234567')
  })
  it('groups large quantities and truncates fractional digits', () => {
    expect(
      formatPortfolioAmount({
        ...espaceNative,
        quantity: '123456789012345678901234567890.123456789',
      }),
    ).toBe('123,456,789,012,345,678,901,234,567,890.123456')
  })
  it('converts hex balances with zero decimals and preserves a zero balance', () => {
    expect(holdingQuantity({balance: '0xff', decimals: 0}).toFixed()).toBe(
      '255',
    )
    expect(holdingQuantity({balance: '0', decimals: 6}).toFixed()).toBe('0')
  })

  it('returns null instead of throwing for invalid decimals or negative balances', () => {
    expect(holdingQuantity({balance: '10', decimals: -1})).toBeNull()
    expect(holdingQuantity({balance: '10', decimals: 1.5})).toBeNull()
    expect(holdingQuantity({balance: '-10', decimals: 18})).toBeNull()
  })
})

describe('portfolio valuation', () => {
  it('keeps the quantity of an invalid token and excludes it from valuation', () => {
    const holdings = buildPortfolioHoldings(
      {
        nativeBalance,
        token: [{eid: 2, address: '0x1234', decimals: 7}],
        balance: [{token: {eid: 2}, value: '1234567899'}],
      },
      espace,
    )
    const result = createPortfolioSnapshot({
      holdings,
      market: {
        [espaceNative.quoteContract]: {price: '2'},
        null: {price: '999'},
      },
    })
    expect(result.totalUSD).toBe('4')
    expect(result.holdings[1]).toMatchObject({
      address: '0x1234',
      quoteContract: null,
      quantity: '123.4567899',
      price: null,
      valueUSD: null,
    })
    expect(formatPortfolioAmount(result.holdings[1])).toBe('123.456789')
  })
  it('weights changes across native CFX, hex-addressed WCFX and a stablecoin', () => {
    const {wrappedNative} = getMarketNetwork(core)
    const wrappedHex = decode(wrappedNative).hexAddress
    const stable = PORTFOLIO_USD_TOKENS['cfx:1029'][0]
    const holdings = buildPortfolioHoldings(
      {
        nativeBalance,
        token: [
          {eid: 2, address: wrappedHex, decimals: 18},
          {eid: 3, address: stable, decimals: 6},
        ],
        balance: [
          {token: {eid: 2}, value: '1000000000000000000'},
          {token: {eid: 3}, value: '1000000000'},
        ],
      },
      core,
    )
    const result = createPortfolioSnapshot({
      holdings,
      market: {
        [wrappedNative]: {price: '110', changePercent24h: '10'},
        [stable]: {price: '1', changePercent24h: null},
      },
    })
    expect(result.totalUSD).toBe('1330')
    expect(result.changeUSD).toBe('30')
    expect(formatPortfolioPercent(result.changePercent)).toBe('+2.30%')
    expect(result.holdings.map(p => p.valueUSD)).toEqual(['220', '110', '1000'])
    expect(result.holdings[1].address).toBe(wrappedHex)
    expect(result.holdings[2].changePercent24h).toBe('0')
  })

  it('values a fractional quote without the native BigInt constructor', () => {
    const wrapper = getMarketNetwork(core).wrappedNative
    const rate = '-0.09999'
    vi.stubGlobal('BigInt', undefined)
    try {
      const snapshot = createPortfolioSnapshot({
        holdings: [coreNative],
        market: {[wrapper]: {price: '0.25', changePercent24h: rate}},
      })
      expect(snapshot).toMatchObject({
        totalUSD: '0.5',
        changePercent: rate,
        holdings: [{changePercent24h: rate}],
      })
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('keeps an exact mixed-portfolio percentage when past values are recurring decimals', () => {
    const {wrappedNative} = getMarketNetwork(espace)
    const stable = PORTFOLIO_USD_TOKENS['eth:1030'][0]
    const snapshot = createPortfolioSnapshot({
      holdings: [
        espaceNative,
        {id: 3, quoteContract: stable, balance: '1', decimals: 0},
      ],
      market: {
        [wrappedNative]: {price: '0.66', changePercent24h: '-1'},
        [stable]: {price: '0.32', changePercent24h: '-4'},
      },
    })
    // Current values are 1.32 and 0.32. Past values sum to 4/3 + 1/3 = 5/3.
    expect(snapshot.totalUSD).toBe('1.64')
    expect(snapshot.changeUSD).toBe(`-0.02${'6'.repeat(398)}`)
    expect(snapshot.changePercent).toBe('-1.6')
  })

  it('combines different USD scales before truncating the final change', () => {
    const {wrappedNative} = getMarketNetwork(espace)
    const stable = PORTFOLIO_USD_TOKENS['eth:1030'][0]
    const snapshot = createPortfolioSnapshot({
      holdings: [
        {...espaceNative, balance: '1', decimals: 255},
        {id: 3, quoteContract: stable, balance: '1', decimals: 255},
      ],
      market: {
        [wrappedNative]: {price: '1e-146', changePercent24h: '25'},
        [stable]: {price: '1e-147', changePercent24h: '-50'},
      },
    })
    // In units of 1e-402 USD, current values are 10 + 1 and past values are 8 + 2.
    expect(snapshot.totalUSD).toBe(`0.${'0'.repeat(400)}11`)
    expect(snapshot.changeUSD).toBe('0')
    expect(snapshot.changePercent).toBe('10')
  })

  it('excludes missing prices, allows zero price and hides changes on zero historical total', () => {
    const wrapper = getMarketNetwork(core).wrappedNative
    const missing = createPortfolioSnapshot({holdings: [coreNative]})
    expect(missing.holdings[0].valueUSD).toBeNull()
    expect(missing.totalUSD).toBe('0')
    expect(missing.changePercent).toBeNull()
    expect(
      createPortfolioSnapshot({
        holdings: [coreNative],
        market: {[wrapper]: {price: '0'}},
      }).holdings[0].valueUSD,
    ).toBe('0')
  })
  it('retains full balance precision for valuation and formats dollars with two decimals', () => {
    const wrapper = getMarketNetwork(espace).wrappedNative
    const result = createPortfolioSnapshot({
      holdings: [{...espaceNative, balance: '1999999999999999999'}],
      market: {[wrapper]: {price: '1000000.000001'}},
    })
    expect(result.totalUSD).toBe('2000000.000001999998999999999999')
    expect(result.changeUSD).toBe('0')
    expect(formatPortfolioUSD(result.totalUSD)).toBe('$2,000,000.00')
  })
})

it.each([
  ['-0.1', 'text-error', '(-0.10%)'],
  ['-0.09999', 'text-gray-40', ''],
  [null, 'text-gray-40', ''],
  ['0.09999', 'text-gray-40', ''],
  ['0.1', 'text-success', '(+0.10%)'],
])('displays a 24h change of %s', (rate, colorClassName, percentSuffix) => {
  expect(getChangeDisplay(rate)).toEqual({colorClassName, percentSuffix})
})

it.each([
  ['1234.567', '+$1,234.56'],
  ['-0.009', '-$0.00'],
  ['0', '$0.00'],
])('formats the USD change %s with its original sign', (value, text) => {
  expect(formatPortfolioChangeUSD(value)).toBe(text)
})
