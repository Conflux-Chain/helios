import {expect, describe, test, vi} from 'vitest'
import {main} from './index.js'

const core = {
  type: 'cfx',
  netId: 1,
  user: 'cfxtest:aak86utdktvnh3yta2kjvz62yae3kkcu1y9m9fgykn',
  token: 'cfxtest:achs3nehae0j6ksvy1bhrffsh1rtfrw1f6w1kzv46t',
  badToken: 'cfxtest:acepe88unk7fvs18436178up33hb4zkuf62a9dk1gv',
}
const espace = {
  type: 'eth',
  netId: 71,
  user: '0x208b86e65753bba8f557ac2a8a79ba6536ab05e2',
  token: '0x2ed3dddae5b2f321af0806181fbfa6d049be47d8',
  badToken: '0x0000000000000000000000000000000000000001',
}
const encodedBalance = '0x' + '9'.padStart(64, '0')

function strictQuery(
  {type, netId, user},
  tokens,
  {getBalance, call, balanceChecker},
) {
  return main({
    network: {type, netId, balanceChecker},
    params: {users: [user], tokens},
    rpcs: {[`${type}_getBalance`]: getBalance, [`${type}_call`]: call},
    Err: {InvalidParams: message => new Error(message)},
    strictBalance: true,
  })
}

describe('@fluent-wallet/wallet_getBalance', () => {
  test.each([core, espace])(
    'strict $type fallback omits a failed token call without blocking other balances',
    async network => {
      const {user, token, badToken} = network
      const call = async (_, [tx]) => {
        if (tx.to.toLowerCase() === badToken) throw new Error('token reverted')
        return encodedBalance
      }
      const getBalance = vi.fn().mockResolvedValue('0x5')
      await expect(
        strictQuery(network, ['0x0', token, badToken], {getBalance, call}),
      ).resolves.toEqual({[user]: {'0x0': '0x5', [token]: '0x9'}})
      expect(getBalance).toHaveBeenCalledWith({errorFallThrough: true}, [user])
    },
  )

  test('propagates the token error when the checker and all fallback calls fail', async () => {
    const call = vi
      .fn()
      .mockRejectedValueOnce(new Error('checker offline'))
      .mockRejectedValue(new Error('token offline'))
    await expect(
      strictQuery(espace, [espace.token], {call, balanceChecker: espace.token}),
    ).rejects.toThrow('token offline')
  })

  test('recovers a failed balance checker with the native balance', async () => {
    const call = vi.fn().mockRejectedValue(new Error('checker offline'))
    const getBalance = vi.fn().mockResolvedValue('0x5')
    await expect(
      strictQuery(core, ['0x0'], {
        call,
        getBalance,
        balanceChecker: core.token,
      }),
    ).resolves.toEqual({[core.user]: {'0x0': '0x5'}})
    expect(call).toHaveBeenCalledOnce()
  })

  test('strict fallback propagates a native balance failure even if a token succeeds', async () => {
    const getBalance = vi.fn().mockRejectedValue(new Error('offline'))
    const call = vi.fn().mockResolvedValue(encodedBalance)
    await expect(
      strictQuery(core, ['0x0', core.token], {getBalance, call}),
    ).rejects.toThrow('offline')
    expect(call).toHaveBeenCalledOnce()
  })

  describe('main', () => {
    test('logic', async () => {
      const input = {
        rpcs: {
          cfx_getBalance: vi.fn(a => a),
          eth_getBalance: vi.fn(a => a),
        },
        Err: {InvalidParams: new Error()},
        params: [],
        network: {type: 'cfx', netId: 1029},
      }

      input.params = ['0x208b86e65753bba8f557ac2a8a79ba6536ab05e2']
      await main(input)
      expect(input.rpcs.cfx_getBalance).toHaveBeenCalledWith([
        'cfx:aajj1b1gm7k51mhzm80czcx31kwxrm2f6jxvy30mvk',
      ])
      expect(input.rpcs.eth_getBalance).toHaveBeenCalledTimes(0)

      input.network.type = 'eth'
      await main(input)
      expect(input.rpcs.eth_getBalance).toHaveBeenCalledWith([
        '0x208b86e65753bba8f557ac2a8a79ba6536ab05e2',
      ])
      expect(input.rpcs.cfx_getBalance).toHaveBeenCalledTimes(1)
    })
  })
})
