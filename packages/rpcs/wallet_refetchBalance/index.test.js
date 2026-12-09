import {expect, it, vi} from 'vitest'
import {main} from './index.js'

function setup(params) {
  return {
    network: {eid: 1},
    params,
    db: {
      getSingleCallBalanceParams: vi.fn(() => [
        [1, [['alice'], ['0x0'], {id: 1, name: 'Core'}]],
      ]),
      upsertBalances: vi.fn(),
    },
    rpcs: {wallet_getBalance: vi.fn()},
  }
}

it('passes the native-only drawer scope to the db and persists its strict balance result', async () => {
  const input = setup({type: 'all', nativeOnly: true, strict: true})
  input.rpcs.wallet_getBalance.mockResolvedValue({alice: {'0x0': '0x5'}})
  await expect(main(input)).resolves.toBe(true)
  expect(input.db.getSingleCallBalanceParams).toHaveBeenCalledWith({
    type: 'all',
    allNetwork: false,
    networkId: 1,
    nativeOnly: true,
  })
  expect(input.rpcs.wallet_getBalance).toHaveBeenCalledWith(
    expect.objectContaining({
      strictBalance: true,
      errorFallThrough: true,
      networkName: 'Core',
    }),
    {users: ['alice'], tokens: ['0x0']},
  )
  expect(input.db.upsertBalances).toHaveBeenCalledWith({
    networkId: 1,
    data: {alice: {'0x0': '0x5'}},
  })
})

it('does not persist successful networks if another strict network fails', async () => {
  const input = setup({strict: true, allNetwork: true})
  input.db.getSingleCallBalanceParams = () => [
    [1, [['alice'], ['0x0'], {id: 1, name: 'Core'}]],
    [2, [['alice'], ['0x0'], {id: 2, name: 'eSpace'}]],
  ]
  input.rpcs.wallet_getBalance
    .mockResolvedValueOnce({alice: {'0x0': '0x5'}})
    .mockRejectedValueOnce(new Error('offline'))
  await expect(main(input)).rejects.toThrow('offline')
  expect(input.db.upsertBalances).not.toHaveBeenCalled()
})

it('preserves default best-effort behavior for existing callers', async () => {
  const input = setup()
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  input.rpcs.wallet_getBalance.mockRejectedValue(new Error('offline'))
  await expect(main(input)).resolves.toBe(true)
  expect(input.db.upsertBalances).not.toHaveBeenCalled()
  warn.mockRestore()
})
