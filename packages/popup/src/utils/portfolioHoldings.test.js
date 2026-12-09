import {describe, expect, it} from 'vitest'
import {decode, encode} from '@fluent-wallet/base32-address'
import {getMarketNetwork} from '@fluent-wallet/confluxscan-api/market.js'
import {PORTFOLIO_USD_TOKENS} from '../constants/portfolio.js'
import {buildPortfolioHoldings, getPortfolioIdentity} from './portfolioHoldings'

const core = {type: 'cfx', netId: 1029, chainId: '0x405'}
const espace = {type: 'eth', netId: 1030, chainId: '0x406'}

describe('portfolio holdings', () => {
  it('prefers a cached balance and then the lowest token ID across Core aliases', () => {
    const contract = getMarketNetwork(core).wrappedNative
    const hex = decode(contract).hexAddress
    const aliases = [
      {eid: 3, address: hex},
      {eid: 7, address: contract},
      {eid: 5, address: encode(hex, core.netId, true)},
    ]
    const balance = [
      {value: '0x0', token: {eid: 5}},
      {value: '0x7', token: {eid: 7}},
    ]
    for (const token of [aliases, [...aliases].reverse()]) {
      const holdings = buildPortfolioHoldings(
        {nativeBalance: '0x2', token, balance},
        core,
      )
      expect(holdings).toMatchObject([
        {id: 'native', balance: '0x2', quoteContract: contract},
        {
          id: 5,
          address: aliases[2].address,
          balance: '0x0',
          quoteContract: contract,
        },
      ])
    }
  })

  it('deduplicates token aliases on networks without quotes', () => {
    const network = {type: 'eth', netId: 1, chainId: '0x1'}
    const address = PORTFOLIO_USD_TOKENS['eth:1030'][0]
    const token = [
      {eid: 3, address},
      {eid: 2, address: address.toUpperCase()},
    ]
    expect(buildPortfolioHoldings({token}, network)).toMatchObject([
      {id: 'native', quoteContract: null},
      {id: 2, address: token[1].address, quoteContract: null},
    ])
  })

  it('reads only visible tokens and their balances for the selected address', () => {
    const rows = buildPortfolioHoldings(
      {
        nativeBalance: '0x5',
        token: [
          {eid: 2, address: 'invalid', decimals: 0},
          {eid: 4, address: 'invalid', decimals: 0},
        ],
        balance: [
          {value: '0x3', token: {eid: 2}},
          {value: '0x99', token: {eid: 3}},
          {value: '0x42'},
        ],
      },
      {...core, ticker: {symbol: 'CFX', decimals: 18}},
    )
    expect(rows.map(r => [r.id, r.balance])).toEqual([
      ['native', '0x5'],
      [2, '0x3'],
      [4, '0x0'],
    ])
  })

  it('keys the address by network, normalized chainId, entity ID and address', () => {
    const base = {
      eid: 1,
      value: '0xABC',
      network: {...espace, eid: 3},
    }
    expect(getPortfolioIdentity(base)).toBe('eth:1030:0x406:3:1:0xabc')
    expect(
      getPortfolioIdentity({
        ...base,
        network: {...espace, eid: 3, chainId: '0X00406'},
      }),
    ).toBe('eth:1030:0x406:3:1:0xabc')
    expect(
      getPortfolioIdentity({
        ...base,
        network: {...espace, eid: 3, chainId: '0x539'},
      }),
    ).toBe('eth:1030:0x539:3:1:0xabc')
    expect(
      getPortfolioIdentity({
        ...base,
        network: {type: 'eth', netId: 1030, eid: 3},
      }),
    ).toBe('eth:1030::3:1:0xabc')
  })
})
