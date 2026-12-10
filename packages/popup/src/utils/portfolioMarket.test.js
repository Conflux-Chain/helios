import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {encode, decode} from '@fluent-wallet/base32-address'
import {getTokenInfos} from '@fluent-wallet/confluxscan-api/token.js'
import {
  getTokenMarketData,
  getMarketNetwork,
  normalizeMarketAddress,
} from './portfolioMarket.js'

vi.mock('@fluent-wallet/confluxscan-api/token.js', () => ({
  getTokenInfos: vi.fn(),
}))

const core = {type: 'cfx', netId: 1029, chainId: '0x405'}
const coreTestnet = {type: 'cfx', netId: 1, chainId: '0x1'}
const espace = {type: 'eth', netId: 1030, chainId: '0x406'}

function makeContracts(count) {
  return Array.from(
    {length: count},
    (_, i) => `0x${(i + 10).toString(16).padStart(40, '0')}`,
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  getTokenInfos.mockReset()
})
afterEach(async () => {
  await vi.runAllTimersAsync()
  vi.useRealTimers()
})

describe('portfolioMarket', () => {
  it.each([
    {network: core, contract: 'cfx:acg158kvr8zanb1bs048ryb6rtrhr283ma70vz70tx'},
    {
      network: {...espace, chainId: '0X00406'},
      contract: '0x14b2d3bc65e74dae1030eafd8ac30c533c976a9b',
    },
  ])(
    'requests the WCFX quote and skips invalid API rows on $network.type:$network.netId',
    async ({network, contract}) => {
      const row = {
        contract,
        priceInUSDT: '0.03376000001',
        priceChange24h: 5.2,
        priceUpdatedAt: '2026-12-01T07:26:40.000Z',
      }
      getTokenInfos.mockResolvedValue([row, {contract: 'invalid'}])
      const result = await getTokenMarketData({
        network,
        contracts: [null, getMarketNetwork(network).wrappedNative],
      })
      expect(getTokenInfos).toHaveBeenCalledExactlyOnceWith({
        networkId: network.netId,
        contracts: [contract],
      })
      expect(result).toEqual({
        [contract]: {
          price: '0.03376000001',
          changePercent24h: '5.2',
          quotedAt: Date.parse(row.priceUpdatedAt),
        },
      })
    },
  )

  it('normalizes Core hex and Base32 contract aliases and matches uppercase API rows', async () => {
    const contract = getMarketNetwork(coreTestnet).wrappedNative
    const hex = decode(contract).hexAddress
    const verbose = encode(hex, coreTestnet.netId, true)
    expect(normalizeMarketAddress(coreTestnet, hex)).toBe(contract)
    expect(normalizeMarketAddress(coreTestnet, hex.toUpperCase())).toBe(
      contract,
    )
    expect(normalizeMarketAddress(coreTestnet, verbose)).toBe(contract)
    getTokenInfos.mockResolvedValue([
      {contract: hex.toUpperCase(), priceInUSDT: '2'},
    ])
    const result = await getTokenMarketData({
      network: coreTestnet,
      contracts: [contract, contract],
    })
    expect(getTokenInfos).toHaveBeenCalledExactlyOnceWith({
      networkId: coreTestnet.netId,
      contracts: [contract],
    })
    expect(result).toEqual({
      [contract]: {price: '2', changePercent24h: null, quotedAt: null},
    })
  })

  it('rejects wrong-network and noncontract Core addresses in normalizeMarketAddress', () => {
    const wrongNetwork = getMarketNetwork(coreTestnet).wrappedNative
    const userAddress = '0x1000000000000000000000000000000000000001'
    expect(() => normalizeMarketAddress(core, wrongNetwork)).toThrow()
    expect(() => normalizeMarketAddress(core, userAddress)).toThrow()
    expect(() =>
      normalizeMarketAddress(core, encode(userAddress, core.netId)),
    ).toThrow()
  })

  it('shares batches of up to 30 contracts regardless of input order', async () => {
    const contracts = makeContracts(31)
    const firstBatch = contracts.slice(0, 30)
    const last = contracts[30]
    getTokenInfos.mockImplementation(async ({contracts: batch}) =>
      batch.map(contract => ({contract, priceInUSDT: '2'})),
    )

    const reordered = getTokenMarketData({
      network: espace,
      contracts: [...contracts, contracts[0]].reverse(),
    })
    const ordered = getTokenMarketData({network: espace, contracts})
    await vi.runAllTimersAsync()
    expect(getTokenInfos.mock.calls.map(([arg]) => arg.contracts)).toEqual([
      firstBatch,
      [last],
    ])
    const quotes = await ordered
    expect(Object.keys(quotes).sort()).toEqual(contracts)
    expect(await reordered).toEqual(quotes)
  })

  it('stops obsolete batches while another caller receives the shared first batch', async () => {
    const contracts = makeContracts(31)
    const firstBatch = contracts.slice(0, 30)
    let finishBatch
    const response = new Promise(resolve => {
      finishBatch = resolve
    })
    getTokenInfos.mockReturnValue(response)

    let selected = true
    const previous = getTokenMarketData({
      network: espace,
      contracts,
      isCurrent: () => selected,
    })
    await vi.advanceTimersByTimeAsync(0)
    expect(getTokenInfos).toHaveBeenCalledTimes(1)
    selected = false
    const current = getTokenMarketData({network: espace, contracts: firstBatch})
    const aborted = expect(previous).rejects.toMatchObject({name: 'AbortError'})
    finishBatch(firstBatch.map(contract => ({contract, priceInUSDT: '2'})))
    await vi.runAllTimersAsync()

    expect(getTokenInfos).toHaveBeenCalledTimes(1)
    await aborted
    expect(Object.keys(await current)).toEqual(firstBatch)
  })

  it('normalizes each price and 24h change independently within a batch', async () => {
    const nearFloor = '-99.99999999999999999999'
    const cases = [
      [{priceInUSDT: 0, priceChange24h: nearFloor}, '0', nearFloor],
      [{priceInUSDT: '-0.01', priceChange24h: '5.200'}, null, '5.2'],
      [{priceInUSDT: 'unavailable', priceChange24h: '-1.5'}, null, '-1.5'],
      [
        {priceInUSDT: '1.234567890123456789e-8', priceChange24h: -200},
        '0.00000001234567890123456789',
        null,
      ],
      [{priceInUSDT: null, priceChange24h: -100}, null, null],
      [{priceInUSDT: '2', priceChange24h: 'NaN'}, '2', null],
      [{priceInUSDT: '1', priceChange24h: '3', error: 'no quote'}, null, '3'],
    ]
    const contracts = makeContracts(cases.length)
    getTokenInfos.mockResolvedValue(
      cases.map(([row], i) => ({contract: contracts[i], ...row})),
    )
    const quotes = await getTokenMarketData({network: espace, contracts})
    cases.forEach(([, price, changePercent24h], i) => {
      expect(quotes[contracts[i]]).toEqual({
        price,
        changePercent24h,
        quotedAt: null,
      })
    })
  })

  it('propagates API and transport errors', async () => {
    getTokenInfos.mockRejectedValue(new Error('offline'))
    const contracts = [getMarketNetwork(espace).wrappedNative]
    await expect(
      getTokenMarketData({network: espace, contracts}),
    ).rejects.toThrow('offline')
  })

  it.each([
    {type: 'eth', netId: 1030, chainId: '0x539'},
    {type: 'eth', netId: 1, chainId: '0x1'},
    {type: 'eth', netId: 1030},
  ])('skips quotes on $type:$netId with chainId $chainId', async network => {
    const contracts = ['0x8d7df9316faa0586e175b5e6d03c6bda76e3d950']
    expect(await getTokenMarketData({network, contracts})).toEqual({})
    expect(getTokenInfos).not.toHaveBeenCalled()
    expect(getMarketNetwork(network)).toBeUndefined()
  })
})
