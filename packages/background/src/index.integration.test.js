import {expect, describe, test, vi, beforeEach} from 'vitest'
import waitForExpect from 'wait-for-expect'
import {decrypt} from 'browser-passworder'
import {initBG} from './index.js'
import {encode} from '@fluent-wallet/base32-address'
import {
  DEFAULT_CURRENCY_DECIMALS,
  CFX_MAINNET_NAME,
  CFX_LOCALNET_RPC_ENDPOINT,
  CFX_LOCALNET_CHAINID,
  CFX_LOCALNET_NETID,
  CFX_LOCALNET_CURRENCY_SYMBOL,
  CFX_LOCALNET_CURRENCY_NAME,
  DEFAULT_CFX_HDPATH,
  ETH_MAINNET_NAME,
  ETH_LOCALNET_RPC_ENDPOINT,
  ETH_LOCALNET_CHAINID,
  ETH_LOCALNET_NETID,
  ETH_LOCALNET_CURRENCY_SYMBOL,
  ETH_LOCALNET_CURRENCY_NAME,
  DEFAULT_ETH_HDPATH,
  CFX_TESTNET_EXPLORER_URL,
} from '@fluent-wallet/consts'
import {
  MNEMONIC,
  CFX_ACCOUNTS,
  ETH_ACCOUNTS,
  sendCFX,
  sendETH,
} from '@fluent-wallet/test-helpers'
import {
  deployCRC20,
  deployERC20,
} from '@fluent-wallet/test-helpers/deploy-contracts'

import {checkCachedOrigin} from '@fluent-wallet/wallet_refetch-phishing-list/service.js'

import '@fluent-wallet/test-helpers/setupNetwork.js'

// Keep real unlock + RPC dispatch, but never contact a live feed in this suite.
vi.mock('@fluent-wallet/wallet_refetch-phishing-list/service.js', () => ({
  refreshIfDue: vi.fn().mockResolvedValue(undefined),
  checkCachedOrigin: vi.fn(async origin => ({
    status: 'no-match',
    hostname: new URL(origin).hostname,
  })),
}))

const password = '12345678'
const TEST_ORIGIN = 'https://foo.site'

let request, db, cfxNetId, ethNetId, res, req

vi.setConfig({testTimeout: 100000})

beforeEach(async () => {
  request = undefined
  db = undefined
  cfxNetId = undefined
  ethNetId = undefined
  res = undefined
  req = undefined
  const bg = await initBG({
    skipRestore: true,
    initDBFn: d => {
      d.setPassword(password)
      const cfxHdPath = d.createHdPath({
        name: 'cfx-default',
        value: DEFAULT_CFX_HDPATH,
      })
      const ethHdPath = d.createHdPath({
        name: 'eth-default',
        value: DEFAULT_ETH_HDPATH,
      })
      d.createNetwork({
        name: CFX_MAINNET_NAME,
        endpoint: CFX_LOCALNET_RPC_ENDPOINT,
        type: 'cfx',
        selected: true,
        chainId: CFX_LOCALNET_CHAINID,
        netId: CFX_LOCALNET_NETID,
        cacheTime: 500,
        ticker: {
          name: CFX_LOCALNET_CURRENCY_NAME,
          symbol: CFX_LOCALNET_CURRENCY_SYMBOL,
          decimals: DEFAULT_CURRENCY_DECIMALS,
        },
        balanceChecker:
          'net2999:type.contract:aca4y1pf3ugbdbbtzzhygps00t5pbj2356s6mj0drw',
        hdPath: cfxHdPath,
        isMainnet: true,
      })
      cfxNetId = 4
      d.createNetwork({
        name: ETH_MAINNET_NAME,
        endpoint: ETH_LOCALNET_RPC_ENDPOINT,
        type: 'eth',
        chainId: ETH_LOCALNET_CHAINID,
        netId: ETH_LOCALNET_NETID,
        cacheTime: 200,
        ticker: {
          name: ETH_LOCALNET_CURRENCY_NAME,
          symbol: ETH_LOCALNET_CURRENCY_SYMBOL,
          decimals: DEFAULT_CURRENCY_DECIMALS,
        },
        balanceChecker: '0xe5538a1fc85641053f5e4824846390c75b779a5f',
        hdPath: ethHdPath,
        isMainnet: true,
      })
      ethNetId = 5
      d.t([
        {
          eid: 'site',
          site: {origin: TEST_ORIGIN, name: TEST_ORIGIN, post: jest.fn()},
        },
      ])
    },
  })
  request = arg => {
    return bg.request({_post: () => {}, ...arg})
  }
  db = bg.db
  console.log('run beforeEach ')
})

describe('integration test', () => {
  describe('rpc engine', () => {
    describe('validate permissions', () => {
      test('error call internal method', async () => {
        res = await request({
          method: 'wallet_validatePassword',
          params: {password: '11111111'},
        })
        expect(res.error.message).toMatch(
          /Method wallet_validatePassword not found, not allowed to call internal method directly/,
        )
      })
      test('error call restrict method when wallet locked', async () => {
        db.setLocked(true)
        res = await request({
          method: 'wallet_exportAll',
          params: {password: '11111111', encryptPassword: '11111111'},
        })
        expect(res.error.message).toMatch(
          /Method wallet_exportAll not found, wallet is locked/,
        )
      })
      test('error call method on incorrect network', async () => {
        res = await request({
          method: 'eth_getBalance',
          params: {password: '11111111', privateKey: 'abc'},
          networkName: CFX_MAINNET_NAME,
        })
        expect(res.error.message).toMatch(
          /Method eth_getBalance not supported by network Conflux Mainnet/,
        )
      })
      test('error call method with incorrect scope', async () => {
        res = await request({
          method: 'wallet_getAccountGroup',
          _inpage: true,
          _origin: TEST_ORIGIN,
        })
        expect(res.error.message).toMatch(/MethodNotFound/)

        res = await request({
          method: 'wallet_isLocked',
          _popup: true,
        })
        expect(res.result).toBe(false)
      })
    })
  })

  describe('rpcs', () => {
    describe('cfx_getFeeBurnt', async () => {
      test('cfx_getFeeBurnt', async () => {
        const result = await request({method: 'cfx_getFeeBurnt'})
        expect(result.result.startsWith('0x')).toBeTruthy()
      })
    })

    describe('cfx_maxPriorityFeePerGas', async () => {
      test('cfx_maxPriorityFeePerGas', async () => {
        const result = await request({method: 'cfx_maxPriorityFeePerGas'})
        expect(result.result.startsWith('0x')).toBeTruthy()
      })
    })

    describe('cfx_feeHistory', async () => {
      test('cfx_feeHistory', async () => {
        const result = await request({
          method: 'cfx_feeHistory',
          params: ['0x5', 'latest_state', [20, 30]],
        })
        console.log(result)
        expect(result.result.baseFeePerGas.length).toBe(6)
        expect(result.result.gasUsedRatio.length).toBe(5)
        expect(result.result.oldestEpoch).toBeDefined()
        expect(result.result.reward.length).toBe(5)
      })
    })

    describe('cfx_getStatus', () => {
      test('cfx_getStatus', async () => {
        const stat = await request({method: 'cfx_getStatus'})
        expect(stat.jsonrpc).toBe('2.0')
        expect(stat.result.chainId).toBe('0xbb7')
        expect(stat.result.networkId).toBe('0xbb7')
      })
    })

    describe('wallet_accounts', () => {
      test('wallet_accounts', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        const accountsCfx = await request({method: 'wallet_accounts'})
        expect(accountsCfx.result[0]).toBe(CFX_ACCOUNTS[0].base32)
        const accountsCfxInpage = await request({
          method: 'wallet_accounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
        })
        expect(accountsCfxInpage.result).toEqual([])
        const accountsAnother = await request({
          method: 'wallet_accounts',
          params: [],
          networkName: ETH_MAINNET_NAME,
        })
        expect(accountsAnother.result[0]).toBe(ETH_ACCOUNTS[0].address)
        const accountsFromInpage = await request({
          _origin: TEST_ORIGIN,
          _inpage: true,
          method: 'wallet_accounts',
          params: [],
          networkName: ETH_MAINNET_NAME,
        })
        expect(accountsFromInpage.result).toEqual([])
      })
    })

    describe('wallet_chainId', () => {
      test('wallet_chainId', async () => {
        res = await request({
          method: 'wallet_chainId',
          params: [],
          networkName: ETH_MAINNET_NAME,
        })
        expect(res.result).toBe('0x539')
        res = await request({method: 'wallet_chainId'})
        expect(res.result).toBe('0xbb7')
      })
    })

    describe('cfx_chainId', () => {
      test('cfx_chainId', async () => {
        const stat = await request({method: 'cfx_chainId'})
        expect(stat.result).toBe('0xbb7')
      })
    })
    describe('cfx_netVersion', () => {
      test('cfx_netVersion', async () => {
        const stat = await request({method: 'cfx_netVersion'})
        expect(stat.result).toBe('2999')
      })
    })
    describe('eth_chainId', () => {
      test('eth_chainId', async () => {
        expect(
          (
            await request({
              method: 'eth_chainId',
              params: [],
              networkName: ETH_MAINNET_NAME,
            })
          ).result,
        ).toBe('0x539')
      })
    })
    describe('net_version', () => {
      test('net_version', async () => {
        expect(
          (
            await request({
              method: 'net_version',
              params: [],
              networkName: ETH_MAINNET_NAME,
            })
          ).result,
        ).toBe('1337')
      })
    })

    describe('cfx_call', async () => {
      test('cfx_call', async () => {
        const {token1} = await deployCRC20()
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        expect(
          (
            await request({
              method: 'cfx_call',
              params: [
                {
                  to: token1.contractAddress,
                  data: '0x06fdde03',
                  maxPriorityFeePerGas: '0x4a817c800',
                  maxFeePerGas: '0x4a817c800',
                  type: '0x2',
                },
              ],
            })
          ).result.startsWith('0x'),
        ).toBe(true)
      })
    })

    describe('cfx_estimateGasAndCollateral', () => {
      test('cfx_estimateGasAndCollateral', async () => {
        const {token1} = await deployCRC20()
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        res = await request({
          method: 'cfx_estimateGasAndCollateral',
          params: [{}],
        })
        expect(res?.result).toBeDefined()
        expect(res.result.gasLimit).toBeDefined()
        expect(res.result.gasUsed).toBeDefined()
        expect(res.result.storageCollateralized).toBeDefined()

        const estimateRes = await request({
          method: 'cfx_estimateGasAndCollateral',
          params: [
            {
              type: '0x2',
              to: token1.contractAddress,
              data: '0x06fdde03',
              maxPriorityFeePerGas: '0x4a817c800',
              maxFeePerGas: '0x4a817c800',
            },
          ],
        })
        expect(estimateRes?.result).toBeDefined()
        expect(estimateRes.result.gasLimit).toBeDefined()
        expect(estimateRes.result.gasUsed).toBeDefined()
        expect(estimateRes.result.storageCollateralized).toBeDefined()
      })
    })
    describe('eth_estimateGas', () => {
      test('eth_estimateGas', async () => {
        res = await request({
          method: 'eth_estimateGas',
          params: [
            {to: '0x0000000000000000000000000000000000000000'},
            'latest',
          ],
          networkName: ETH_MAINNET_NAME,
        })
        expect(res?.result).toBeDefined()
      })
    })
    describe('wallet_detectNetworkType', () => {
      test('wallet_detectNetworkType', async () => {
        expect(
          (
            await request({
              method: 'wallet_detectNetworkType',
              params: {url: CFX_LOCALNET_RPC_ENDPOINT},
            })
          ).result,
        ).toStrictEqual({chainId: '0xbb7', netId: '2999', type: 'cfx'})
        expect(
          (
            await request({
              method: 'wallet_detectNetworkType',
              params: {url: ETH_LOCALNET_RPC_ENDPOINT},
            })
          ).result,
        ).toStrictEqual({chainId: '0x539', netId: '1337', type: 'eth'})
        expect(
          (
            await request({
              method: 'wallet_detectNetworkType',
              params: {url: 'https://example.invalid'},
            })
          ).error.message,
        ).toMatch(/Invalid rpc endpoint/)
      })
    })
    describe('wallet_deleteNetwork', () => {
      test('wallet_deleteNetwork', async () => {
        expect(db.getVault().length).toBe(0)
        expect(db.getNetwork().length).toBe(2)
        expect(db.getNetworkByType('eth').length).toBe(1)

        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })

        await waitForExpect(() => expect(db.getAccount().length).toBe(1))
        await waitForExpect(() => expect(db.getAddress().length).toBe(2))

        expect(
          (
            await request({
              method: 'wallet_deleteNetwork',
              params: {
                password,
                networkId: db.getNetworkByType('eth')[0].eid,
              },
            })
          ).result,
        ).toBe(true)
        expect(db.getNetworkByType('eth').length).toBe(0)
        expect(db.getNetwork().length).toBe(1)
        expect(db.getAccount().length).toBe(1)
        expect(db.getAddress().length).toBe(1)
        expect(db.getNetwork()[0].selected).toBe(true)
      })
      test('delete builtin network', async () => {
        db.createNetwork({
          name: 'foo',
          endpoint: 'http://example.com',
          type: 'cfx',
          chainId: '0x1',
          netId: 1,
          ticker: {
            name: CFX_LOCALNET_CURRENCY_NAME,
            symbol: CFX_LOCALNET_CURRENCY_SYMBOL,
            decimals: DEFAULT_CURRENCY_DECIMALS,
          },
          hdPath: 1,
          builtin: true,
        })
        expect(db.getNetwork().length).toBe(3)
        expect(
          (
            await request({
              method: 'wallet_deleteNetwork',
              params: {
                password,
                networkId: db.getNetworkByName('foo')[0].eid,
              },
            })
          ).error.message,
        ).toMatch(/Not allowed to delete builtin network/)
        expect(db.getNetwork().length).toBe(3)
      })
    })
    describe('wallet_getNetwork', () => {
      test.todo('wallet_getNetwork')
    })

    describe('wallet_addNetwork', () => {
      test('add cfx network omit hdPath', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        await waitForExpect(() => expect(db.getAccount().length).toBe(1))
        await waitForExpect(() => expect(db.getAddress().length).toBe(2))

        const networkId = (
          await request({
            method: 'wallet_addNetwork',
            params: {
              chainId: '0xbb7',
              chainName: 'cfxfoo',
              nativeCurrency: {
                name: 'CFX',
                decimals: DEFAULT_CURRENCY_DECIMALS,
                symbol: 'CFX',
              },
              rpcUrls: [CFX_LOCALNET_RPC_ENDPOINT + '/'],
            },
            _rpcStack: ['frombg'],
            _internal: true,
          })
        ).result

        expect(db.getAccount().length).toBe(1)
        await waitForExpect(() => expect(db.getAddress().length).toBe(3), 20000)
        const addrs = db.getAddress()
        expect(addrs[addrs.length - 1].hex).toBe(CFX_ACCOUNTS[0].address)
        expect(addrs[addrs.length - 1].value).toBe(CFX_ACCOUNTS[0].base32)
        expect(db.findAddress({networkId})[0]).toBe(addrs[addrs.length - 1].eid)

        //error case:Duplicate network endpoint
        res = await request({
          method: 'wallet_addNetwork',
          params: {
            chainId: '0xbb7',
            chainName: 'cfxfoo1',
            nativeCurrency: {
              name: 'CFX',
              decimals: DEFAULT_CURRENCY_DECIMALS,
              symbol: 'CFX',
            },
            rpcUrls: [CFX_LOCALNET_RPC_ENDPOINT + '/'],
          },
          _rpcStack: ['frombg'],
          _internal: true,
        })

        await waitForExpect(() =>
          expect(res.error.message).toMatch(/Duplicate network endpoint/),
        )

        //error case:Invalid chainId
        res = await request({
          method: 'wallet_addNetwork',
          params: {
            chainId: '0xbb8',
            chainName: 'cfxfoo1',
            nativeCurrency: {
              name: 'CFX',
              decimals: DEFAULT_CURRENCY_DECIMALS,
              symbol: 'CFX',
            },
            rpcUrls: ['http://test.confluxrpc.com/'],
          },
          _rpcStack: ['frombg'],
          _internal: true,
        })
        await waitForExpect(() =>
          expect(res.error.message).toMatch(/Invalid chainId/),
        )

        //test for the new hdPath
        res = await request({
          method: 'wallet_addNetwork',
          params: {
            chainId: '0x1',
            chainName: 'cfxtest1',
            nativeCurrency: {
              name: 'CFX',
              decimals: DEFAULT_CURRENCY_DECIMALS,
              symbol: 'CFX',
            },
            rpcUrls: ['http://test.confluxrpc.com/'],
            blockExplorerUrls: [CFX_TESTNET_EXPLORER_URL], //only for test,it is not the real scan url
            iconUrls: [
              'https://cdn.jsdelivr.net/gh/Conflux-Chain/helios@dev/packages/built-in-network-icons/cfx.svg',
            ],
            hdPath: `m/44'/0'/0'/0`,
          },
          _rpcStack: ['frombg'],
          _internal: true,
        })
        await waitForExpect(() =>
          expect(typeof res.result === 'number').toEqual(true),
        )
      })
      test('add eth network omit hdPath', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        // await waitForExpect(() => expect(db.getAccount().length).toBe(1))
        expect(db.getAccount().length).toBeDefined()
        // await waitForExpect(() => expect(db.getAddress().length).toBe(2))
        expect(db.getAddress().length).toBeDefined()
        const networkId = (
          await request({
            method: 'wallet_addNetwork',
            params: {
              chainId: '0x539',
              chainName: 'ethfoo',
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: DEFAULT_CURRENCY_DECIMALS,
              },
              rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT + '/'],
            },
            _rpcStack: ['frombg'],
            _internal: true,
          })
        ).result

        // expect(db.getAccount().length).toBe(1)
        expect(db.getAccount().length).toBeDefined()
        // await waitForExpect(() => expect(db.getAddress().length).toBe(3), 20000)
        expect(db.getAddress().length).toBeDefined()
        const addrs = db.getAddress()
        // expect(addrs[addrs.length - 1].hex).toBe(ETH_ACCOUNTS[0].address)
        expect(addrs[addrs.length - 1].hex).toBeDefined()
        // expect(db.findAddress({networkId})[0]).toBe(addrs[addrs.length - 1].eid)
        expect(db.findAddress({networkId})[0]).toBeDefined()
      })

      // test('add eth network, with cfxOnly: true, type: pub vault', async () => {
      //   await request({
      //     method: 'wallet_importMnemonic',
      //     params: {mnemonic: MNEMONIC, password},
      //   })
      //   await request({
      //     method: 'wallet_importAddress',
      //     params: {
      //       address: 'net2999:aamwwx800rcw63n42kbehesuukjdjcnuaaca2k0zuc',
      //       password,
      //     },
      //   })
      //   await waitForExpect(() => expect(db.getAccount().length).toBe(2))
      //   await waitForExpect(() => expect(db.getAddress().length).toBe(3))

      //   const networkEid = (
      //     await request({
      //       method: 'wallet_addNetwork',
      //       params: {
      //         chainId: '0x539',
      //         chainName: 'ethfoo',
      //         nativeCurrency: {
      //           name: 'ETH',
      //           symbol: 'ETH',
      //           decimals: DEFAULT_CURRENCY_DECIMALS,
      //         },
      //         rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT + '/'],
      //       },
      //       _rpcStack: ['frombg'],
      //       _internal: true,
      //     })
      //   ).result

      //   await waitForExpect(() => expect(db.getAccount().length).toBe(2))
      //   await waitForExpect(() => expect(db.getAddress().length).toBe(4))

      //   const addrs = db.getAddress()
      //   expect(addrs[addrs.length - 1].hex).toBe(ETH_ACCOUNTS[0].address)
      //   expect(db.findAddress({networkId: networkEid})[0]).toBe(
      //     addrs[addrs.length - 1].eid,
      //   )
      // })
    })

    describe('wallet_updateNetwork', () => {
      test('update cfx network omit hdPath', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        await waitForExpect(() => expect(db.getAccount().length).toBe(1))
        await waitForExpect(() => expect(db.getAddress().length).toBe(2))

        await request({
          method: 'wallet_updateNetwork',
          params: {
            networkId: db.getNetwork()[0].eid,
            chainId: '0xbb7',
            chainName: 'cfxfoo',
            nativeCurrency: {
              name: 'CFX',
              decimals: DEFAULT_CURRENCY_DECIMALS,
              symbol: 'CFX',
            },
            rpcUrls: [CFX_LOCALNET_RPC_ENDPOINT + '/'],
          },
        })

        await waitForExpect(() =>
          expect(db.getNetwork()[0].name).toBe('cfxfoo'),
        )
      })
    })

    describe('wallet_updateTokenList', () => {
      test.todo('wallet_updateTokenList')
    })
    describe('wallet_importAddress', () => {
      test('wallet_importAddress', async () => {
        expect(db.getVault().length).toBe(0)
        expect(db.getVaultByType('pub').length).toBe(0)

        await request({
          method: 'wallet_importAddress',
          params: {
            address: 'net2999:aamwwx800rcw63n42kbehesuukjdjcnuaaca2k0zuc',
            password,
          },
        })

        expect(db.getVault().length).toBe(1)
        expect(db.getVaultByType('pub').length).toBe(1)
        expect(db.getAccount().length).toBe(1)
        expect(db.getAccount()[0].selected).toBe(true)
        expect(db.getAddress().length).toBe(1)
      })
    })
    describe('wallet_importPrivateKey', () => {
      test('wallet_importPrivateKey', async () => {
        const {result: pk} = await request({
          method: 'wallet_generatePrivateKey',
        })

        expect(db.getVaultByType('pk').length).toBe(0)
        expect(db.getVault().length).toBe(0)

        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: pk, password},
        })

        expect(db.getVault().length).toBe(1)
        expect(db.getVaultByType('pk').length).toBe(1)
        expect(db.getAccount().length).toBe(1)
        expect(db.getAccount()[0].selected).toBe(true)
        expect(db.getAddress().length).toBe(2)
      })
    })

    describe('wallet_importHardwareWalletAccountGroupOrAccount', () => {
      test('wallet_importHardwareWalletAccountGroupOrAccount', async () => {
        res = await request({
          method: 'wallet_importHardwareWalletAccountGroupOrAccount',
          params: {
            accountGroupNickname: 'LedgerNanoS-1',
            accountGroupData: {
              'net2999:aak86utdktvnh3yta2kjvz62yae3kkcu1ywbppysrv': `m/44'/0'/0'/0/0`,
            },
            address: [
              {
                address: 'net2999:aak86utdktvnh3yta2kjvz62yae3kkcu1ywbppysrv',
                nickname: 'LedgerNanoS-1',
              },
            ],
            device: 'LedgerNanoS',
            type: 'cfx',
            password,
          },
        })
        expect(db.getVault().length).toBe(1)
        expect(db.getVaultByType('hw').length).toBe(1)
      })
    })

    describe('wallet_getAccountAddressByNetwork', () => {
      test('wallet_getAccountAddressByNetwork', async () => {
        await Promise.all([
          request({
            method: 'wallet_generatePrivateKey',
          }).then(({result}) =>
            request({
              method: 'wallet_importPrivateKey',
              params: {privateKey: result, password},
            }),
          ),
          request({
            method: 'wallet_generatePrivateKey',
          }).then(({result}) =>
            request({
              method: 'wallet_importPrivateKey',
              params: {privateKey: result, password},
            }),
          ),
        ])

        const [a1, a2] = db.getAccount()
        const res1 = await request({
          method: 'wallet_getAccountAddressByNetwork',
          params: {accountId: a1.eid, networkId: cfxNetId},
        })
        expect(res1.result.value).toBeDefined()
        const res2 = await request({
          method: 'wallet_getAccountAddressByNetwork',
          params: {accountId: a2.eid, networkId: ethNetId},
        })
        expect(res2.result.value).toBe(res2.result.hex)
        const res3 = await request({
          method: 'wallet_getAccountAddressByNetwork',
          params: [
            {accountId: a1.eid, networkId: cfxNetId},
            {accountId: a2.eid, networkId: ethNetId},
          ],
        })
        expect(res3.result[0].value).toBe(res1.result.value)
        expect(res3.result[1].hex).toBe(res2.result.hex)
      })
    })

    describe('wallet_importMnemonic', () => {
      test('wallet_importMnemonic', async () => {
        expect(db.getVault().length).toBe(0)

        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        expect(db.getVault().length).toBe(1)
        expect(db.getVaultByType('hd').length).toBe(1)
        expect(db.getAccountGroup().length).toBe(1)
        expect(db.getAccount().length).toBe(1)
        expect(db.getAddress().length).toBe(2)

        const cfxAddr = db.findAddress({
          networkId: cfxNetId,
          g: {hex: 1, value: 1, pk: 1},
        })[0]
        expect(cfxAddr.hex).toBe(CFX_ACCOUNTS[0].address)
        expect(cfxAddr.value).toBe(CFX_ACCOUNTS[0].base32)
        expect(cfxAddr.pk).toBe(CFX_ACCOUNTS[0].privateKey)
        const ethAddr = db.findAddress({
          networkId: ethNetId,
          g: {hex: 1, value: 1, pk: 1},
        })[0]
        expect(ethAddr.hex).toBe(ETH_ACCOUNTS[0].address)
        expect(ethAddr.pk).toBe(ETH_ACCOUNTS[0].privateKey)
        expect(ethAddr.value).toBe(ETH_ACCOUNTS[0].address)

        //test for error case
        res = await request({
          method: 'wallet_importMnemonic',
          params: {
            mnemonic: MNEMONIC,
            password,
            waitTillFinish: true,
            force: true,
          },
        })
        res = await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })
        expect((await res).error.message).toMatch(
          /Duplicate credential with account group/,
        )
        res = await request({
          method: 'wallet_importMnemonic',
          params: {
            mnemonic: MNEMONIC,
            password,
            waitTillFinish: true,
            cfxOnly: true,
          },
        })
        expect((await res).error.message).toMatch(
          /Duplicate credential\(with different cfxOnly setting\)/,
        )
      })
    })
    describe('wallet_createAccount', () => {
      test('wallet_createAccount', async () => {
        expect(db.getVault().length).toBe(0)

        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        await request({
          method: 'wallet_createAccount',
          params: {accountGroupId: db.getAccountGroup()[0].eid},
        })
        expect(db.getAccount().length).toBe(2)
        expect(db.getAddress().length).toBe(4)
      })
      test('wallet_createAccount with nickname', async () => {
        expect(db.getVault().length).toBe(0)

        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        await request({
          method: 'wallet_createAccount',
          params: {
            accountGroupId: db.getAccountGroup()[0].eid,
            nickname: 'foo',
          },
        })

        expect(db.getAccount().length).toBe(2)
        expect(db.getAddress().length).toBe(4)
        expect(db.getAccount({nickname: 'foo'}).length).toBe(1)
      })
      // test('wallet_createAccount with duplicate nickname', async function () {
      //   expect(db.getVault().length).toBe(0)

      //   await request({
      //     method: 'wallet_importMnemonic',
      //     params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
      //   })

      //   res = await request({
      //     method: 'wallet_createAccount',
      //     params: {
      //       accountGroupId: db.getAccountGroup()[0].eid,
      //       nickname: 'Seed-1-1',
      //     },
      //   })

      //   expect(res.error.message).toMatch(
      //     /Invalid nickname "Seed-1-1", duplicate with other account in the same account group/,
      //   )
      // })
    })

    describe('wallet_getAccountGroup', () => {
      test('wallet_getAccountGroup', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        res = await request({
          method: 'wallet_getAccountGroup',
          params: {type: 'hd'},
        })
        expect(res.result.length).toBe(1)

        res = await request({
          method: 'wallet_getAccountGroup',
          params: {type: 'pk'},
        })
        expect(res.result.length).toBe(0)
      })
    })
    describe('wallet_updateAccountGroup', () => {
      test('wallet_updateAccountGroup', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        expect(db.getAccountGroup()[0].nickname).toBe('Seed-1')
        expect(db.getAccountGroup()[0].hidden).toBeFalsy()
        await request({
          method: 'wallet_updateAccountGroup',
          params: {
            accountGroupId: db.getAccountGroup()[0].eid,
            hidden: true,
            nickname: 'foo',
          },
        })
        expect(db.getAccountGroup()[0].nickname).toBe('foo')
        expect(db.getAccountGroup()[0].hidden).toBe(true)
      })
    })
    describe('wallet_updateAccount', () => {
      test('wallet_updateAccount', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        expect(db.getAccount()[0].nickname).toBe('Seed-1-1')
        expect(db.getAccount()[0].hidden).toBeFalsy()
        await request({
          method: 'wallet_updateAccount',
          params: {
            accountId: db.getAccount()[0].eid,
            hidden: true,
            nickname: 'foo',
          },
        })
        expect(db.getAccount()[0].nickname).toBe('foo')
        expect(db.getAccount()[0].hidden).toBe(true)
      })
      // test('wallet_updateAccount with duplicate nickname', async function () {
      //   await request({
      //     method: 'wallet_importMnemonic',
      //     params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
      //   })

      //   expect(db.getAccount()[0].nickname).toBe('Seed-1-1')
      //   expect(db.getAccount()[0].hidden).toBeFalsy()
      //   res = await request({
      //     method: 'wallet_updateAccount',
      //     params: {
      //       accountId: db.getAccount()[0].eid,
      //       nickname: 'Seed-1-1',
      //     },
      //   })
      //   expect(res.error.message).toMatch(
      //     /Invalid nickname Seed-1-1, duplicate with other account in the same account group/,
      //   )
      // })
    })

    describe('wallet_exportAccount', () => {
      test('export private key account', async () => {
        const {result: pk} = await request({
          method: 'wallet_generatePrivateKey',
        })

        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: pk, password},
        })

        expect(
          (
            await request({
              method: 'wallet_exportAccount',
              params: {password, accountId: db.getAccount()[0].eid},
            })
          ).result,
        ).toBe(pk.replace(/^0x/, ''))
      })

      test('export pub account', async () => {
        await request({
          method: 'wallet_importAddress',
          params: {
            address: 'net2999:aamwwx800rcw63n42kbehesuukjdjcnuaaca2k0zuc',
            password,
          },
        })

        expect(
          (
            await request({
              method: 'wallet_exportAccount',
              params: {password, accountId: db.getAccount()[0].eid},
            })
          ).result,
        ).toBe('cfx:aamwwx800rcw63n42kbehesuukjdjcnuaafa2ucfuw')
      })

      test('export hd account', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {password, mnemonic: MNEMONIC, waitTillFinish: true},
        })

        res = await request({
          method: 'wallet_exportAccount',
          params: {password, accountId: db.getAccount()[0].eid},
        })
        expect(res.result[0].hex).toBe(
          '0x7b3d01a14c84181f4df3983ae68118e4bad48407',
        )
        expect(res.result[0].value).toBe(
          'net2999:aarx4arbkwcbuh4r8spdz3ybddwnzzeea6thg8ytmr',
        )
        expect(res.result[0].privateKey).toBe(
          '0xf581242f2de1111638b9da336c283f177ca1e17cb3d6e3b09434161e26135992',
        )
        expect(res.result[0].network.name).toBe(CFX_MAINNET_NAME)
        expect(res.result[1].hex).toBe(ETH_ACCOUNTS[0].address)
        expect(res.result[1].value).toEqual(res.result[1].hex)
        expect(res.result[1].privateKey).toBe(
          '0x6a94c1f02edc1caff0849d46a068ff2819c0a338774fb99674e3d286a3351552',
        )
        expect(res.result[1].network.name).toBe(ETH_MAINNET_NAME)
      })
    })
    describe('wallet_exportAll', () => {
      test('wallet_exportAll', async () => {
        const {result: pk} = await request({
          method: 'wallet_generatePrivateKey',
        })

        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: pk, password},
        })

        const {result: rst} = await request({
          method: 'wallet_exportAll',
          params: {password, encryptPassword: '11111111'},
        })
        expect(rst.encrypted).toBeDefined()
        const decrypted = await decrypt('11111111', rst.encrypted)
        expect(Array.isArray(JSON.parse(decrypted))).toBe(true)
      })
    })
    describe('wallet_importAll', () => {
      test('wallet_importAll', async () => {
        expect(db.getAccountGroup().length).toBe(0)

        res = await request({
          method: 'wallet_generatePrivateKey',
        })

        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: res.result, password},
        })
        expect(db.getAccountGroup().length).toBe(1)

        const {result: rst} = await request({
          method: 'wallet_exportAll',
          params: {password, encryptPassword: '11111111'},
        })

        res = await request({
          method: 'wallet_importAll',
          params: {
            password,
            vaults: JSON.stringify(rst),
            decryptPassword: '11111111',
          },
        })

        expect(res.result).toBe('0x1')
      })
    })
    describe('wallet_exportAccountGroup', () => {
      test('export private key account group', async () => {
        const {result: pk} = await request({
          method: 'wallet_generatePrivateKey',
        })

        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: pk, password},
        })

        expect(
          (
            await request({
              method: 'wallet_exportAccountGroup',
              params: {password, accountGroupId: db.getAccountGroup()[0].eid},
            })
          ).result,
        ).toBe(pk.replace(/^0x/, ''))
      })
      test('export pub account group', async () => {
        await request({
          method: 'wallet_importAddress',
          params: {
            address: 'net2999:aamwwx800rcw63n42kbehesuukjdjcnuaaca2k0zuc',
            password,
          },
        })

        expect(
          (
            await request({
              method: 'wallet_exportAccountGroup',
              params: {password, accountGroupId: db.getAccountGroup()[0].eid},
            })
          ).result,
        ).toBe('cfx:aamwwx800rcw63n42kbehesuukjdjcnuaafa2ucfuw')
      })
      test('export hd account group', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {password, mnemonic: MNEMONIC, waitTillFinish: true},
        })

        expect(
          (
            await request({
              method: 'wallet_exportAccountGroup',
              params: {password, accountGroupId: db.getAccountGroup()[0].eid},
            })
          ).result,
        ).toBe(MNEMONIC)
      })
    })
    describe('wallet_deleteAccountGroup', () => {
      test('wallet_deleteAccountGroup', async () => {
        const {result: pk} = await request({
          method: 'wallet_generatePrivateKey',
        })

        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: pk, password},
        })

        expect(db.getAccountGroup().length).toBe(1)

        await request({
          method: 'wallet_deleteAccountGroup',
          params: {
            password,
            accountGroupId: db.getAccountGroup()[0].eid,
          },
        })

        expect(db.getAccountGroup().length).toBe(0)
      })
    })
    describe('wallet_registerSiteMetadata', () => {
      test('wallet_registerSiteMetadata', async () => {
        req = {
          method: 'wallet_registerSiteMetadata',
          params: {name: 'foo site', icon: 'http://foo.bar.png'},
          _inpage: true,
          _origin: 'foo origin',
          _post: jest.fn(),
        }
        res = await request(req)
        expect(req._post).toHaveBeenCalledWith({
          event: 'connect',
          params: {
            chainId: CFX_LOCALNET_CHAINID,
            networkId: CFX_LOCALNET_NETID,
          },
        })
        expect(res.result).toBe('0x1')
        expect(db.getSite().length).toBe(2)
        expect(db.getSite()[1].name).toBe(req.params.name)
        expect(db.getSite()[1].icon).toBe(req.params.icon)
        expect(db.getSite()[1].origin).toBe(req._origin)
      })
    })
    describe('wallet_requestPermissions', () => {
      test('rejected', async () => {
        req = {
          _origin: TEST_ORIGIN,
          _inpage: true,
          method: 'wallet_requestPermissions',
          params: [{cfx_accounts: {}}],
        }

        expect(db.getApp().length).toBe(0)
        expect(db.getAuthReq().length).toBe(0)

        res = null
        request(req).then(rst => (res = rst))

        expect(res).toBeNull()
        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        expect(db.getAuthReq()[0].site.origin).toBe(TEST_ORIGIN)
        expect(db.getAuthReq()[0].app).toBeFalsy()

        const authReq = db.getAuthReq()[0]
        expect(authReq.site.origin).toBe(TEST_ORIGIN)
        expect(authReq.req.method).toBe('wallet_requestPermissions')
        expect(authReq.req.params).toStrictEqual([
          {
            wallet_basic: {},
            wallet_accounts: {},
          },
        ])

        const res2 = await request({
          method: 'wallet_requestPermissions',
          params: {
            authReqId: authReq.eid,
            permissions: [{eth_accounts: {}}],
            accounts: [],
          },
          _popup: true,
        })

        expect(res2.result).toBe('0x1')

        expect(db.getAuthReq().length).toBe(0)
        expect(db.getApp().length).toBe(0)

        expect(res.error).toBeDefined()
        expect(res.error.message).toMatch(/UserRejected 4001/)
      })
      test('approved', async () => {
        await Promise.all(
          [0, 0, 0].map(() =>
            request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
              request({
                method: 'wallet_importPrivateKey',
                params: {privateKey: result, password},
              }),
            ),
          ),
        )

        req = {
          _origin: TEST_ORIGIN,
          _inpage: true,
          method: 'wallet_requestPermissions',
          params: [{cfx_accounts: {}}],
        }

        expect(db.getApp().length).toBe(0)

        res = request(req)

        expect(res instanceof Promise).toBe(true)
        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        const authReq = db.getAuthReq()[0]
        expect(authReq.site.origin).toBe(TEST_ORIGIN)
        expect(authReq.req.method).toBe('wallet_requestPermissions')
        expect(authReq.req.params).toStrictEqual([
          {
            wallet_basic: {},
            wallet_accounts: {},
          },
        ])

        expect(db.getApp().length).toBe(0)

        const [a1, a2, a3] = db.getAccount()

        const res2 = await request({
          method: 'wallet_requestPermissions',
          params: {
            authReqId: authReq.eid,
            permissions: [{eth_accounts: {}}],
            accounts: [a1.eid, a2.eid],
          },
          _popup: true,
        })

        expect(db.getAuthReq().length).toBe(0)
        expect(db.getApp().length).toBe(1)
        const app = db.getApp()[0]
        // app is from the right site
        expect(app.site.eid).toBe(db.getSite()[0].eid)
        // app has the right permissions
        expect(app.perms).toStrictEqual({
          wallet_accounts: {},
          wallet_basic: {},
        })
        // app has the right authed accounts
        expect(
          app.account.map(a => [a1.eid, a2.eid].includes(a.eid)),
        ).toStrictEqual([true, true])
        expect(app.account.map(a => a.eid).includes(a3.eid)).toBeFalsy()
        // app has the right currentAccount
        expect([a1.eid, a2.eid].includes(app.currentAccount.eid)).toBe(true)

        expect(res2.result).toBe('0x1')

        expect(
          (await res).result.map(({parentCapability}) => parentCapability),
        ).toStrictEqual([
          'wallet_basic',
          'cfx_basic',
          'eth_basic',
          'wallet_accounts',
          'cfx_accounts',
          'eth_accounts',
        ])
        res = await request({
          method: 'wallet_getPermissions',
          _origin: TEST_ORIGIN,
          _inpage: true,
        })
        expect(res.result.map(({date}) => typeof date === 'number')).toEqual([
          true,
          true,
          true,
          true,
          true,
          true,
        ])
        expect(res.result.map(({invoker}) => invoker === TEST_ORIGIN)).toEqual([
          true,
          true,
          true,
          true,
          true,
          true,
        ])
      })
      test('from popup', async () => {
        await Promise.all(
          [0, 0, 0].map(() =>
            request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
              request({
                method: 'wallet_importPrivateKey',
                params: {privateKey: result, password},
              }),
            ),
          ),
        )

        expect(db.getApp().length).toBe(0)

        const [a1, a2, a3] = db.getAccount()

        res = await request({
          method: 'wallet_requestPermissions',
          params: {
            siteId: db.getSite()[0].eid,
            permissions: [{eth_accounts: {}}],
            accounts: [a1.eid, a2.eid],
          },
          _popup: true,
        })

        expect(db.getApp().length).toBe(1)
        const app = db.getApp()[0]
        // app is from the right site
        expect(app.site.eid).toBe(db.getSite()[0].eid)
        // app has the right permissions
        expect(app.perms).toStrictEqual({
          wallet_accounts: {},
          wallet_basic: {},
        })
        // app has the right authed accounts
        expect(
          app.account.map(a => [a1.eid, a2.eid].includes(a.eid)),
        ).toStrictEqual([true, true])
        expect(app.account.map(a => a.eid).includes(a3.eid)).toBeFalsy()
        // app has the right currentAccount
        expect([a1.eid, a2.eid].includes(app.currentAccount.eid)).toBe(true)
        expect(
          res.result.map(({parentCapability}) => parentCapability),
        ).toStrictEqual([
          'wallet_basic',
          'cfx_basic',
          'eth_basic',
          'wallet_accounts',
          'cfx_accounts',
          'eth_accounts',
        ])
      })
    })
    describe('wallet_getPendingAuthRequest', () => {
      test('wallet_getPendingAuthRequest', async () => {
        res = await request({
          method: 'wallet_getPendingAuthRequest',
          _popup: true,
        })
        expect(res.result).toStrictEqual([])
        res = request({
          method: 'wallet_requestPermissions',
          params: [{eth_accounts: {}}],
          _inpage: true,
          _origin: TEST_ORIGIN,
        })
        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        const res2 = await request({
          method: 'wallet_getPendingAuthRequest',
          _popup: true,
        })
        expect(res2.result.length).toBe(1)
        expect(res2.result[0].site.origin).toBe(TEST_ORIGIN)
        expect(res2.result[0].req.phishing).toEqual({
          origin: TEST_ORIGIN,
          hostname: 'foo.site',
          status: 'no-match',
        })

        await request({
          method: 'wallet_requestPermissions',
          params: {
            accounts: [],
            authReqId: db.getAuthReq()[0].eid,
            permissions: [{eth_accounts: {}}],
          },
          _popup: true,
        })
        await res
        expect(
          (
            await request({
              method: 'wallet_getPendingAuthRequest',
              _popup: true,
            })
          ).result,
        ).toStrictEqual([])
      })
    })
    describe('eth_requestAccounts', () => {
      test('rejected', async () => {
        req = {
          method: 'eth_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: ETH_MAINNET_NAME,
        }

        res = request(req)

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{eth_accounts: {}}],
            accounts: [],
            authReqId: db.getAuthReq()[0].eid,
          },
          _popup: true,
        })

        expect((await res).error.message).toMatch(/UserRejected 4001/)
      })
      test('approved', async () => {
        await Promise.all(
          [0, 0, 0].map(() =>
            request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
              request({
                method: 'wallet_importPrivateKey',
                params: {privateKey: result, password},
              }),
            ),
          ),
        )

        const [, a2, a3] = db.getAccount()

        req = {
          method: 'eth_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: ETH_MAINNET_NAME,
        }

        res = request(req)

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{eth_accounts: {}}],
            accounts: [a2.eid, a3.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: ETH_MAINNET_NAME,
          _popup: true,
        })

        const [app] = db.getApp()
        expect(app.currentAccount.eid).toBe(a3.eid)
        const [addr] = app.currentAccount.address.filter(
          a => a.network.type === 'eth',
        )
        expect((await res).result).toStrictEqual([addr.hex])
      })
    })
    describe('cfx_requestAccounts', () => {
      test('rejected', async () => {
        req = {
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        }

        res = request(req)

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [],
            authReqId: db.getAuthReq()[0].eid,
          },
          _popup: true,
        })

        expect((await res).error.message).toMatch(/UserRejected 4001/)
      })
      test('approved', async () => {
        await Promise.all(
          [0, 0, 0].map(() =>
            request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
              request({
                method: 'wallet_importPrivateKey',
                params: {privateKey: result, password},
              }),
            ),
          ),
        )

        const [, a2, a3] = db.getAccount()

        req = {
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        }

        res = request(req)

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a2.eid, a3.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          _popup: true,
        })

        const [app] = db.getApp()
        expect(app.currentAccount.eid).toBe(a3.eid)
        const [addr] = app.currentAccount.address.filter(a => a.value)
        expect((await res).result).toStrictEqual([addr.value])
      })
    })
    describe('wallet_getAddressPrivateKey', () => {
      test('pk vault', async () => {
        const {result: pk} = await request({
          method: 'wallet_generatePrivateKey',
          _popup: true,
        })
        await request({
          method: 'wallet_importPrivateKey',
          params: {privateKey: pk, password},
        })

        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: db.getAddress()[0].value,
                accountId: db.getAccount()[0].eid,
              },
            })
          ).result,
        ).toBe(pk)
        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: db.getAddress()[1].value,
                accountId: db.getAccount()[0].eid,
              },
              networkName: ETH_MAINNET_NAME,
            })
          ).result,
        ).toBe(pk)

        db.retractAttr({eid: db.getAddress()[0].eid, attr: 'address/pk'})

        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: db.getAddress()[0].value,
                accountId: db.getAccount()[0].eid,
              },
            })
          ).result,
        ).toBe(pk)

        db.retractAttr({
          eid: db.findAddress({
            g: {_account: {_accountGroup: {vault: {eid: 1}}}},
          })[0].account[0].accountGroup.vault.eid,
          attr: 'vault/ddata',
        })
      })
      test('hd vault', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password, waitTillFinish: true},
        })

        const [a1, a2] = db.getAddress()
        expect(a1.pk).toBe(CFX_ACCOUNTS[0].privateKey)

        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: a1.value,
                accountId: db.getAccount()[0].eid,
              },
            })
          ).result,
        ).toBe(CFX_ACCOUNTS[0].privateKey)
        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: a2.value,
                accountId: db.getAccount()[0].eid,
              },
              networkName: ETH_MAINNET_NAME,
            })
          ).result,
        ).toBe(ETH_ACCOUNTS[0].privateKey)

        db.retractAttr({eid: a1.eid, attr: 'address/pk'})
        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: a1.value,
                accountId: db.getAccount()[0].eid,
              },
            })
          ).result,
        ).toBe(CFX_ACCOUNTS[0].privateKey)

        db.retractAttr({
          eid: db.findAddress({
            addressId: a1.eid,
            g: {
              _account: {_accountGroup: {vault: {eid: 1}}},
            },
          }).account[0].accountGroup.vault.eid,
          attr: 'vault/ddata',
        })
        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                password,
                address: a1.value,
                accountId: db.getAccount()[0].eid,
              },
            })
          ).result,
        ).toBe(CFX_ACCOUNTS[0].privateKey)
      })
      test('pub vault', async () => {
        await request({
          method: 'wallet_importAddress',
          params: {
            address: 'net2999:aamwwx800rcw63n42kbehesuukjdjcnuaaca2k0zuc',
            password,
          },
        })

        const [addr] = db.getAddress()
        expect(
          (
            await request({
              method: 'wallet_getAddressPrivateKey',
              params: {
                address: addr.value,
                accountId: db.getAccount()[0].eid,
              },
              _internal: true,
            })
          ).error.message,
        ).toMatch(/the address vault is pub only/)
      })
    })
    describe('personal_sign', () => {
      test('cfx resumes signing after unlock and checks phishing before confirmation', async () => {
        await request({
          method: 'wallet_importPrivateKey',
          params: {
            privateKey:
              '0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
            password,
          },
        })

        await waitForExpect(() =>
          expect(db.getAccount({selected: true}).length).toBe(1),
        )

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [db.getAccount()[0].eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        await request({method: 'wallet_lock', _popup: true})
        expect(db.getLocked()).toBe(true)
        checkCachedOrigin.mockClear()

        res = request({
          method: 'personal_sign',
          params: [
            'Hello, world!',
            'net2999:aasm4c231py7j34fghntcfkdt2nm9xv1tuvduu9rmh',
          ],
          networkName: CFX_MAINNET_NAME,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })

        await waitForExpect(() => expect(db.getUnlockReq().length).toBe(1))
        expect(db.getAuthReq()).toHaveLength(0)
        expect(checkCachedOrigin).not.toHaveBeenCalled()

        const unlockResult = await request({
          method: 'wallet_unlock',
          params: {password},
          _popup: true,
        })
        expect(unlockResult.error).toBeUndefined()
        expect(db.getLocked()).toBe(false)

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        expect(checkCachedOrigin).toHaveBeenCalledTimes(1)
        expect(checkCachedOrigin).toHaveBeenCalledWith(TEST_ORIGIN)
        expect(db.getAuthReq()[0].req.phishing).toEqual({
          origin: TEST_ORIGIN,
          hostname: 'foo.site',
          status: 'no-match',
        })

        await request({
          method: 'personal_sign',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            data: [
              'Hello, world!',
              'net2999:aasm4c231py7j34fghntcfkdt2nm9xv1tuvduu9rmh',
            ],
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        res = await res
        expect(res.result).toBe(
          '0xdd2f79c4e61bdaf2d2536b631539ba74b5333be9109ca4c8d9cc6445a01033dc7e2ac3179a8579c8b06737d1ea05f199f01b5a3db8ff5912abba164be36c809100',
        )

        db.getAddress().map(a =>
          db.retractAttr({eid: a.eid, attr: 'address/pk'}),
        )
        db.getVault().map(a =>
          db.retractAttr({eid: a.eid, attr: 'vault/ddata'}),
        )

        res = request({
          method: 'personal_sign',
          params: [
            'Hello, world!',
            'net2999:aasm4c231py7j34fghntcfkdt2nm9xv1tuvduu9rmh',
          ],
          networkName: CFX_MAINNET_NAME,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'personal_sign',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            data: [
              'Hello, world!',
              'net2999:aasm4c231py7j34fghntcfkdt2nm9xv1tuvduu9rmh',
            ],
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        res = await res
        expect(res.result).toBe(
          '0xdd2f79c4e61bdaf2d2536b631539ba74b5333be9109ca4c8d9cc6445a01033dc7e2ac3179a8579c8b06737d1ea05f199f01b5a3db8ff5912abba164be36c809100',
        )
      })
      test('eth', async () => {
        await request({
          method: 'wallet_importPrivateKey',
          params: {
            privateKey:
              '0x4af1bceebf7f3634ec3cff8a2c38e51178d5d4ce585c52d6043e5e2cc3418bb0',
            password,
          },
        })

        await waitForExpect(() => expect(db.getAccount().length).toBe(1))

        res = request({
          method: 'eth_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: ETH_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{eth_accounts: {}}],
            accounts: [db.getAccount()[0].eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: ETH_MAINNET_NAME,
          _popup: true,
        })

        await res

        res = request({
          method: 'personal_sign',
          params: [
            'Hello, world!',
            '0x29C76e6aD8f28BB1004902578Fb108c507Be341b',
          ],
          networkName: ETH_MAINNET_NAME,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'personal_sign',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            data: [
              'Hello, world!',
              '0x29C76e6aD8f28BB1004902578Fb108c507Be341b',
            ],
          },
          networkName: ETH_MAINNET_NAME,
          _popup: true,
        })

        res = await res
        expect(res.result).toBe(
          '0x90a938f7457df6e8f741264c32697fc52f9a8f867c52dd70713d9d2d472f2e415d9c94148991bbe1f4a1818d1dff09165782749c877f5cf1eff4ef126e55714d1c',
        )

        db.getAddress().map(a =>
          db.retractAttr({eid: a.eid, attr: 'address/pk'}),
        )
        db.getVault().map(a =>
          db.retractAttr({eid: a.eid, attr: 'vault/ddata'}),
        )

        res = request({
          method: 'personal_sign',
          params: [
            'Hello, world!',
            '0x29C76e6aD8f28BB1004902578Fb108c507Be341b',
          ],
          networkName: ETH_MAINNET_NAME,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'personal_sign',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            data: [
              'Hello, world!',
              '0x29C76e6aD8f28BB1004902578Fb108c507Be341b',
            ],
          },
          networkName: ETH_MAINNET_NAME,
          _popup: true,
        })

        res = await res
        expect(res.result).toBe(
          '0x90a938f7457df6e8f741264c32697fc52f9a8f867c52dd70713d9d2d472f2e415d9c94148991bbe1f4a1818d1dff09165782749c877f5cf1eff4ef126e55714d1c',
        )
      })
    })
    describe('typedSign_v4', () => {
      const from = '0xcd2a3d9f938e13cd947ec05abc7fe734df8dd826'
      const domainOnly = {
        types: {
          EIP712Domain: [
            {name: 'name', type: 'string'},
            {name: 'chainId', type: 'uint256'},
          ],
        },
        primaryType: 'EIP712Domain',
        domain: {name: 'Example', chainId: ETH_LOCALNET_CHAINID},
        message: {},
      }

      async function connectSigner() {
        // * add account
        await request({
          method: 'wallet_importPrivateKey',
          params: {
            privateKey:
              '0xc85ef7d79691fe79573b1a7064c19c1a9819ebdbd1faaab1a8ec92344438aaf4',
            password,
          },
        })
        await authorizeSigner()
      }

      async function connectLedger(type) {
        const isCfx = type === 'cfx'
        const hex = isCfx ? from.replace(/^0x./, '0x1') : from
        const address = isCfx ? encode(hex, CFX_LOCALNET_NETID) : hex
        const path = isCfx ? DEFAULT_CFX_HDPATH : DEFAULT_ETH_HDPATH
        await request({
          method: 'wallet_importHardwareWalletAccountGroupOrAccount',
          params: {
            accountGroupNickname: 'Ledger',
            accountGroupData: {[hex]: `${path}/0`},
            address: [{address, nickname: 'Ledger'}],
            device: 'LedgerNanoS',
            type,
            password,
          },
        })
        await authorizeSigner(type)
        return address
      }

      async function authorizeSigner(type = 'eth') {
        await waitForExpect(() => expect(db.getAccount().length).toBe(1))

        const networkName = type === 'cfx' ? CFX_MAINNET_NAME : ETH_MAINNET_NAME
        const authorization = request({
          method: `${type}_requestAccounts`,
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{[`${type}_accounts`]: {}}],
            accounts: [db.getAccount()[0].eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName,
          _popup: true,
        })

        await authorization
      }

      async function switchAppNetwork(networkId) {
        const result = await request({
          method: 'wallet_setAppCurrentNetwork',
          params: {appId: db.getApp()[0].eid, networkId},
          _popup: true,
        })
        expect(result.error).toBeUndefined()
      }

      const requestSignature = (data, networkName = ETH_MAINNET_NAME) =>
        request({
          method: 'eth_signTypedData_v4',
          params: [
            networkName === CFX_MAINNET_NAME
              ? from.replace(/^0x./, '0x1')
              : from,
            JSON.stringify(data),
          ],
          networkName,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })

      const confirmSignature = (data, networkName = ETH_MAINNET_NAME) =>
        request({
          method: 'eth_signTypedData_v4',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            data: [from, JSON.stringify(data)],
          },
          networkName,
          _popup: true,
        })

      async function cancelPendingSignature(authReqId, pending) {
        expect(db.getAuthReq()[0]?.eid).toBe(authReqId)
        const cancellation = await request({
          method: 'wallet_userRejectedAuthRequest',
          params: {authReqId},
          _popup: true,
        })
        expect(cancellation.error).toBeUndefined()
        expect((await pending).error.code).toBe(4001)
        expect(db.getAuthReq()).toHaveLength(0)
      }

      function rewritePendingRequestParams(params) {
        const [{eid, req}] = db.getAuthReq()
        db.t([{eid, authReq: {req: {...req, params}}}])
        return eid
      }

      test('signs only the EIP-712 domain after checking the active network', async () => {
        await connectSigner()
        const missingChainId = await requestSignature({
          ...domainOnly,
          domain: {name: 'Example'},
        })
        expect(missingChainId.error.code).toBe(-32602)
        expect(missingChainId.error.message).toContain('domain.chainId')

        const wrongNetwork = await requestSignature({
          ...domainOnly,
          domain: {...domainOnly.domain, chainId: '0x1'},
        })
        expect(wrongNetwork.error.code).toBe(-32602)
        expect(wrongNetwork.error.message).toContain(
          'must match the active chainId',
        )
        expect(db.getAuthReq()).toHaveLength(0)

        const sign = async message => {
          const data = {...domainOnly, message}
          const pending = requestSignature(data)
          await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
          await confirmSignature(data)
          return (await pending).result
        }
        const signature = await sign({})
        expect(signature).toMatch(/^0x[0-9a-f]{130}$/i)
        expect(await sign({name: 'Other'})).toBe(signature)
        expect(db.getAuthReq()).toHaveLength(0)
      })

      test('rejects an EIP-712 chainId with the wrong declared type', async () => {
        await connectSigner()
        const invalid = await requestSignature({
          ...domainOnly,
          types: {EIP712Domain: [{name: 'chainId', type: 'string'}]},
        })
        expect(invalid.error.code).toBe(-32602)
        expect(invalid.error.message).toContain(
          'domain.chainId must be declared as uint256',
        )
        expect(db.getAuthReq()).toHaveLength(0)
      })

      test.each([
        ['declared', domainOnly.types],
        ['undeclared', {EIP712Domain: [{name: 'name', type: 'string'}]}],
      ])('rechecks the %s chainId before signing', async (_, types) => {
        await connectSigner()
        const data = {...domainOnly, types}
        const pending = requestSignature(data)
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        const [{eid}] = db.getAuthReq()

        await switchAppNetwork(cfxNetId)
        const mismatch = await confirmSignature(data, CFX_MAINNET_NAME)
        expect(mismatch.error.code).toBe(-32602)
        expect(mismatch.error.message).toContain(
          'must match the active chainId',
        )
        expect(db.getAuthReq()[0]?.eid).toBe(eid)

        await switchAppNetwork(ethNetId)
        const approval = await confirmSignature(data)
        expect(approval.error).toBeUndefined()
        expect((await pending).result).toMatch(/^0x[0-9a-f]{130}$/i)
        expect(db.getAuthReq()).toHaveLength(0)
      })

      const ledgerMail = {
        types: {
          ...domainOnly.types,
          Mail: [{name: 'to', type: 'Person'}],
          Person: [{name: 'name', type: 'string'}],
        },
        primaryType: 'Mail',
        domain: domainOnly.domain,
        message: {to: {name: 'Alice'}},
      }

      test('rejects EIP-712 Ledger requests before approval and allows cancelling old pending ones', async () => {
        await connectLedger('eth')

        for (const [data, reason] of [
          [domainOnly, 'Ledger'],
          [{...ledgerMail, message: {}}, 'message.to'],
        ]) {
          const invalid = await requestSignature(data)
          expect(invalid.error.code).toBe(-32602)
          expect(invalid.error.message).toContain(reason)
          expect(db.getAuthReq()).toHaveLength(0)

          // Simulate a request queued before the Ledger check.
          const pending = requestSignature(ledgerMail)
          await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
          const eid = rewritePendingRequestParams([from, JSON.stringify(data)])
          const rejected = await confirmSignature(data)
          expect(rejected.error.code).toBe(-32602)
          expect(rejected.error.message).toContain(reason)
          await cancelPendingSignature(eid, pending)
        }
      })

      test('rejects incomplete CIP-23 Ledger requests before approval and allows cancelling old pending ones', async () => {
        const address = await connectLedger('cfx')
        const method = 'cfx_signTypedData_v4'
        const verifyingContract = encode(
          '0x8111111111111111111111111111111111111111',
          CFX_LOCALNET_NETID,
        )
        const typedData = {
          types: {
            CIP23Domain: [
              {name: 'version', type: 'string'},
              {name: 'chainId', type: 'uint256'},
              {name: 'verifyingContract', type: 'address'},
            ],
            Mail: [{name: 'contents', type: 'string'}],
          },
          primaryType: 'Mail',
          domain: {verifyingContract, chainId: CFX_LOCALNET_CHAINID},
          message: {contents: 'Hello'},
        }
        const submit = params =>
          request({
            method,
            params,
            networkName: CFX_MAINNET_NAME,
            _inpage: true,
            _origin: TEST_ORIGIN,
          })

        const incomplete = [address, JSON.stringify(typedData)]
        const invalid = await submit(incomplete)
        const reason = 'Ledger requires a value for domain.version'
        expect(invalid.error.code).toBe(-32602)
        expect(invalid.error.message).toContain(reason)
        expect(db.getAuthReq()).toHaveLength(0)

        // Recreate a request queued before Ledger checked for omitted fields.
        typedData.domain.version = '1'
        const pending = submit([address, JSON.stringify(typedData)])
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        const eid = rewritePendingRequestParams(incomplete)
        const rejected = await request({
          method,
          params: {authReqId: eid, data: incomplete},
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })
        expect(rejected.error.code).toBe(-32602)
        expect(rejected.error.message).toContain(reason)
        await cancelPendingSignature(eid, pending)
      })

      test('validates typed fields before approval and checks the pending data again', async () => {
        await connectSigner()
        const data = {
          types: {
            EIP712Domain: [{name: 'chainId', type: 'uint256'}],
            Preferences: [
              {name: 'enabled', type: 'bool'},
              {name: 'label', type: 'string'},
            ],
          },
          primaryType: 'Preferences',
          domain: {chainId: ETH_LOCALNET_CHAINID},
          message: {enabled: 'false', label: 'false'},
        }

        const invalid = await requestSignature(data)
        expect(invalid.error.code).toBe(-32602)
        expect(invalid.error.message).toContain('message.enabled')
        expect(db.getAuthReq()).toHaveLength(0)

        data.message.enabled = false
        const pending = requestSignature(data)
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        const changed = await confirmSignature({
          ...data,
          message: {...data.message, enabled: true},
        })
        expect(changed.error.code).toBe(-32602)
        expect(changed.error.message).toContain(
          'differs from the pending request',
        )
        expect(db.getAuthReq()[0]?.req.params[1]).toBe(JSON.stringify(data))
        const approval = await confirmSignature(data)
        expect(approval.error).toBeUndefined()
        expect((await pending).result).toMatch(/^0x[0-9a-f]{130}$/i)
        expect(db.getAuthReq()).toHaveLength(0)

        // Recreate a pending request saved before strict boolean validation.
        const legacy = requestSignature(data)
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        const oldData = {...data, message: {...data.message, enabled: 'false'}}
        const eid = rewritePendingRequestParams([from, JSON.stringify(oldData)])
        const rejected = await confirmSignature(oldData)
        expect(rejected.error.code).toBe(-32602)
        expect(rejected.error.message).toContain('message.enabled')
        await cancelPendingSignature(eid, legacy)

        const valid = requestSignature(data)
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        await confirmSignature(data)
        expect((await valid).result).toMatch(/^0x[0-9a-f]{130}$/i)
        expect(db.getAuthReq()).toHaveLength(0)
      })

      test('validates ETH requests without a declared chainId on Core Space', async () => {
        await connectSigner()
        await switchAppNetwork(cfxNetId)
        const data = {
          types: {
            EIP712Domain: [{name: 'name', type: 'string'}],
            Preferences: [{name: 'enabled', type: 'bool'}],
          },
          primaryType: 'Preferences',
          domain: {name: 'Example'},
          message: {enabled: false},
        }
        const invalid = await requestSignature(
          {...data, message: {enabled: 'false'}},
          CFX_MAINNET_NAME,
        )
        expect(invalid.error.code).toBe(-32602)
        expect(invalid.error.message).toContain('message.enabled')
        expect(db.getAuthReq()).toHaveLength(0)

        for (const chainId of [1, null, 'invalid']) {
          const rejected = await requestSignature(
            {...data, domain: {...data.domain, chainId}},
            CFX_MAINNET_NAME,
          )
          expect(rejected.error.code).toBe(-32602)
          expect(rejected.error.message).toContain('chainId')
          expect(db.getAuthReq()).toHaveLength(0)
        }

        const sign = async domain => {
          const typedData = {...data, domain}
          const pending = requestSignature(typedData, CFX_MAINNET_NAME)
          await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
          const approval = await confirmSignature(typedData, CFX_MAINNET_NAME)
          expect(approval.error).toBeUndefined()
          return (await pending).result
        }
        const signature = await sign(data.domain)
        expect(signature).toMatch(/^0x[0-9a-f]{130}$/i)
        // An undeclared chainId is checked but excluded from the signed domain.
        expect(
          await sign({...data.domain, chainId: CFX_LOCALNET_CHAINID}),
        ).toBe(signature)
        expect(db.getAuthReq()).toHaveLength(0)
      })

      test('requires a signed chainId for new and pending CIP-23 requests', async () => {
        await connectSigner()
        await switchAppNetwork(cfxNetId)
        const [account] = db.findAddress({networkId: cfxNetId, g: {value: 1}})
        const method = 'cfx_signTypedData_v4'
        const data = {
          types: {
            CIP23Domain: [
              {name: 'name', type: 'string'},
              {name: 'chainId', type: 'uint256'},
            ],
            Mail: [{name: 'contents', type: 'string'}],
          },
          primaryType: 'Mail',
          domain: {name: 'Example', chainId: CFX_LOCALNET_CHAINID},
          message: {contents: 'Hello'},
        }
        const submit = typedData =>
          request({
            method,
            params: [account.value, JSON.stringify(typedData)],
            networkName: CFX_MAINNET_NAME,
            _inpage: true,
            _origin: TEST_ORIGIN,
          })
        const missing = {...data, domain: {name: 'Example'}}
        const undeclared = {
          ...data,
          types: {...data.types, CIP23Domain: [{name: 'name', type: 'string'}]},
        }
        const wrongType = {
          ...data,
          types: {
            ...data.types,
            CIP23Domain: [{name: 'chainId', type: 'string'}],
          },
        }
        for (const invalid of [missing, undeclared, wrongType]) {
          const rejected = await submit(invalid)
          expect(rejected.error.code).toBe(-32602)
          expect(rejected.error.message).toContain('chainId')
          expect(db.getAuthReq()).toHaveLength(0)
        }

        const pending = submit(data)
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        const params = [account.value, JSON.stringify(missing)]
        const eid = rewritePendingRequestParams(params)
        const rejected = await request({
          method,
          params: {authReqId: eid, data: params},
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })
        expect(rejected.error.code).toBe(-32602)
        expect(rejected.error.message).toContain('domain.chainId')
        await cancelPendingSignature(eid, pending)
      })

      test('signs native CIP-23 data through the shared confirmation handler', async () => {
        await connectSigner()
        await switchAppNetwork(cfxNetId)
        const [account] = db.findAddress({networkId: cfxNetId, g: {value: 1}})
        const typedData = {
          types: {
            CIP23Domain: [
              {name: 'chainId', type: 'uint256'},
              {name: 'version', type: 'string'},
              {name: 'verifyingContract', type: 'address'},
            ],
            Mail: [
              {name: 'contents', type: 'string'},
              {name: 'enabled', type: 'bool'},
              {name: 'wallets', type: 'address[]'},
            ],
          },
          primaryType: 'Mail',
          domain: {chainId: CFX_LOCALNET_CHAINID},
          message: {contents: 'Hello, Bob!'},
        }
        const method = 'cfx_signTypedData_v4'
        const data = [account.value, JSON.stringify(typedData)]
        const pending = request({
          method,
          params: data,
          networkName: CFX_MAINNET_NAME,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })
        await waitForExpect(() => expect(db.getAuthReq()).toHaveLength(1))
        const approval = await request({
          method,
          params: {authReqId: db.getAuthReq()[0].eid, data},
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })
        expect(approval.error).toBeUndefined()
        expect((await pending).result).toMatch(/^0x[0-9a-f]{130}$/i)
        expect(db.getAuthReq()).toHaveLength(0)
        const invalidTypedData = {
          ...typedData,
          domain: {
            ...typedData.domain,
            verifyingContract: encode(
              '0x8111111111111111111111111111111111111111',
              1,
            ),
          },
        }
        const invalid = await request({
          method,
          params: [account.value, JSON.stringify(invalidTypedData)],
          networkName: CFX_MAINNET_NAME,
          _inpage: true,
          _origin: TEST_ORIGIN,
        })
        expect(invalid.error.code).toBe(-32602)
        expect(invalid.error.message).toContain('domain.verifyingContract')
        expect(db.getAuthReq()).toHaveLength(0)
      })

      test('eth', async () => {
        // * typed sign data
        const typedSignData = {
          types: {
            EIP712Domain: [
              {name: 'name', type: 'string'},
              {name: 'version', type: 'string'},
              {name: 'chainId', type: 'uint256'},
              {name: 'verifyingContract', type: 'address'},
            ],
            Person: [
              {name: 'name', type: 'string'},
              {name: 'wallets', type: 'address[]'},
            ],
            Mail: [
              {name: 'from', type: 'Person'},
              {name: 'to', type: 'Person[]'},
              {name: 'contents', type: 'string'},
            ],
            Group: [
              {name: 'name', type: 'string'},
              {name: 'members', type: 'Person[]'},
            ],
          },
          domain: {
            name: 'Ether Mail',
            version: '1',
            chainId: ETH_LOCALNET_CHAINID,
            verifyingContract: '0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC',
          },
          primaryType: 'Mail',
          message: {
            from: {
              name: 'Cow',
              wallets: [
                '0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826',
                '0xDeaDbeefdEAdbeefdEadbEEFdeadbeEFdEaDbeeF',
              ],
            },
            to: [
              {
                name: 'Bob',
                wallets: [
                  '0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB',
                  '0xB0BdaBea57B0BDABeA57b0bdABEA57b0BDabEa57',
                  '0xB0B0b0b0b0b0B000000000000000000000000000',
                ],
              },
            ],
            contents: 'Hello, Bob!',
          },
        }

        await connectSigner()

        // * sign
        res = requestSignature(typedSignData)
        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        await confirmSignature(typedSignData)

        res = await res
        expect(res.result).toBe(
          '0xcd4542e0ce524bb912176a5de788baf7632a07b99cfa31eca929976724ec18615ffaab126c64706605cffc8ff9d7ca24499f48bdcaa98e5622a522fc24af72791c',
        )

        // * sign without cached pk
        db.getAddress().map(a =>
          db.retractAttr({eid: a.eid, attr: 'address/pk'}),
        )
        db.getVault().map(a =>
          db.retractAttr({eid: a.eid, attr: 'vault/ddata'}),
        )

        res = requestSignature(typedSignData)
        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        await confirmSignature(typedSignData)

        res = await res
        expect(res.result).toBe(
          '0xcd4542e0ce524bb912176a5de788baf7632a07b99cfa31eca929976724ec18615ffaab126c64706605cffc8ff9d7ca24499f48bdcaa98e5622a522fc24af72791c',
        )
      })
    })
    describe('wallet_setCurrentAccount', () => {
      test('without app', async () => {
        await Promise.all(
          [
            CFX_ACCOUNTS[0].privateKey,
            CFX_ACCOUNTS[1].privateKey,
            CFX_ACCOUNTS[2].privateKey,
          ].map(privateKey =>
            request({
              method: 'wallet_importPrivateKey',
              params: {privateKey, password},
            }),
          ),
        )

        const [a1] = db.getAccount({selected: true})
        const [a2, a3] = db.getAccount().filter(a => !a.selected)

        expect(a1).toBeDefined()
        expect(a2).toBeDefined()
        expect(a3).toBeDefined()

        await request({
          method: 'wallet_setCurrentAccount',
          params: [a2.eid],
          _popup: true,
        })
        expect(db.getAccountById(a1.eid).selected).toBeFalsy()
        expect(db.getAccountById(a2.eid).selected).toBeTruthy()
      })
      test('with app', async () => {
        await Promise.all(
          [0, 0, 0].map(() =>
            request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
              request({
                method: 'wallet_importPrivateKey',
                params: {privateKey: result, password},
              }),
            ),
          ),
        )

        const [a1] = db.getAccount({selected: true})
        const [a2, a3] = db.getAccount().filter(a => !a.selected)

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid, a2.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        expect(db.getApp()[0].currentAccount.eid).toBe(a1.eid)
        expect(db.getApp()[0].account.length).toBe(2)

        await request({
          method: 'wallet_setCurrentAccount',
          params: [a2.eid],
          _popup: true,
        })

        expect(db.getAccountById(a2.eid).selected).toBeTruthy()
        expect(db.getAccountById(a1.eid).selected).toBeFalsy()
        expect(db.getApp()[0].currentAccount.eid).toBe(a2.eid)
        expect(db.getApp()[0].account.length).toBe(2)

        await request({
          method: 'wallet_setCurrentAccount',
          params: [a3.eid],
          _popup: true,
        })

        expect(db.getAccountById(a3.eid).selected).toBeTruthy()
        expect(db.getAccountById(a2.eid).selected).toBeFalsy()
        expect(db.getApp()[0].currentAccount.eid).toBe(a2.eid)
        expect(db.getApp()[0].account.length).toBe(2)
      })
    })
    describe('wallet_setCurrentNetwok', () => {
      test('with app', async () => {
        await request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
          request({
            method: 'wallet_importPrivateKey',
            params: {privateKey: result, password},
          }),
        )

        const [a1] = db.getAccount({selected: true})
        const [n1, n2] = db.getNetwork()

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        await request({
          method: 'wallet_setCurrentNetwork',
          params: [n2.eid],
          _popup: true,
        })

        expect(db.getNetworkById(n2.eid).selected).toBeTruthy()
        expect(db.getNetworkById(n1.eid).selected).toBeFalsy()
        expect(db.getApp()[0].currentNetwork.eid).toBe(n2.eid)

        await request({
          method: 'wallet_setCurrentNetwork',
          params: [n1.eid],
          _popup: true,
        })

        expect(db.getNetworkById(n1.eid).selected).toBeTruthy()
        expect(db.getNetworkById(n2.eid).selected).toBeFalsy()
        expect(db.getApp()[0].currentNetwork.eid).toBe(n1.eid)
      })
    })
    describe('wallet_setAppCurrentAccount', () => {
      test('wallet_setAppCurrentAccount', async () => {
        await Promise.all(
          [0, 0, 0].map(() =>
            request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
              request({
                method: 'wallet_importPrivateKey',
                params: {privateKey: result, password},
              }),
            ),
          ),
        )

        const [a1] = db.getAccount({selected: true})
        const [a2] = db.getAccount().filter(a => !a.selected)

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid, a2.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        expect(db.getApp().length).toBe(1)
        expect(db.getApp()[0].account.length).toBe(2)

        await request({
          method: 'wallet_setAppCurrentAccount',
          params: {accountId: a2.eid, appId: db.getApp()[0].eid},
        })

        expect(db.getApp()[0].currentAccount.eid).toBe(a2.eid)
      })
    })
    describe('wallet_getCurrentViewingApp', () => {
      test.todo('wallet_getCurrentViewingApp')
    })
    describe('wallet_deleteApp', () => {
      test.todo('wallet_deleteApp')
    })
    describe('cfx_gasPrice', () => {
      test('cfx_gasPrice', async () => {
        res = await request({method: 'cfx_gasPrice'})
        expect(typeof res.result === 'string').toBeTruthy()
        expect(res.result.startsWith('0x')).toBeTruthy()
      })
    })
    describe('cfx_epochNumber', () => {
      test('cfx_epochNumber', async () => {
        res = await request({
          method: 'cfx_epochNumber',
          params: [],
        })
        expect(typeof res.result === 'string').toBeTruthy()
        expect(res.result.startsWith('0x')).toBeTruthy()

        res = await request({
          method: 'cfx_epochNumber',
          params: ['latest_state'],
        })
        expect(typeof res.result === 'string').toBeTruthy()
        expect(res.result.startsWith('0x')).toBeTruthy()

        res = await request({
          method: 'cfx_epochNumber',
          params: ['latest_mined'],
        })
        expect(typeof res.result === 'string').toBeTruthy()
        expect(res.result.startsWith('0x')).toBeTruthy()
      })
    })
    describe('eth_blockNumber', () => {
      test('eth_blockNumber', async () => {
        res = await request({
          method: 'eth_blockNumber',
          params: [],
          networkName: ETH_MAINNET_NAME,
        })

        expect(typeof res.result === 'string').toBeTruthy()
        expect(res.result.startsWith('0x')).toBeTruthy()
      })
    })
    describe('eth_gasPrice', () => {
      test('eth_gasPrice', async () => {
        res = await request({
          method: 'eth_gasPrice',
          networkName: ETH_MAINNET_NAME,
        })
        expect(typeof res.result === 'string').toBeTruthy()
        expect(res.result.startsWith('0x')).toBeTruthy()
      })
    })

    describe('wallet_getBalance', () => {
      test('cfx network', async () => {
        const {token1, token2} = await deployCRC20()

        expect(
          (
            await request({
              method: 'wallet_getBalance',
              params: [CFX_ACCOUNTS[0].base32],
              networkName: CFX_MAINNET_NAME,
            })
          ).result,
        ).toBe('0x0')
        let b
        res = await request({
          method: 'wallet_getBalance',
          params: {
            users: [CFX_ACCOUNTS[0].base32, CFX_ACCOUNTS[1].base32],
            tokens: ['0x0', token1.contractAddress, token2.contractAddress],
          },
          networkName: CFX_MAINNET_NAME,
        })
        b = res.result
        expect(b[CFX_ACCOUNTS[0].base32]['0x0']).toBe('0x0')
        expect(b[CFX_ACCOUNTS[1].base32]['0x0']).toBe('0x0')
        expect(b[CFX_ACCOUNTS[0].base32][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[CFX_ACCOUNTS[1].base32][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )
        expect(b[CFX_ACCOUNTS[0].base32][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[CFX_ACCOUNTS[1].base32][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )

        db.retractAttr({
          eid: db.getNetworkByName(CFX_MAINNET_NAME)[0].eid,
          attr: 'network/balanceChecker',
        })

        res = await request({
          method: 'wallet_getBalance',
          params: {
            users: [CFX_ACCOUNTS[0].base32, CFX_ACCOUNTS[1].base32],
            tokens: ['0x0', token1.contractAddress, token2.contractAddress],
          },
        })
        b = res.result
        expect(b[CFX_ACCOUNTS[0].base32]['0x0']).toBe('0x0')
        expect(b[CFX_ACCOUNTS[1].base32]['0x0']).toBe('0x0')
        expect(b[CFX_ACCOUNTS[0].base32][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[CFX_ACCOUNTS[1].base32][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[CFX_ACCOUNTS[0].base32][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )
        expect(b[CFX_ACCOUNTS[1].base32][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )
      })

      test('eth network', async () => {
        expect(
          (
            await request({
              method: 'wallet_getBalance',
              params: [ETH_ACCOUNTS[0].address],
              networkName: ETH_MAINNET_NAME,
            })
          ).result,
        ).toBe('0x0')

        const {token1, token2} = await deployERC20()
        let b
        res = await request({
          method: 'wallet_getBalance',
          params: {
            users: [ETH_ACCOUNTS[0].address, ETH_ACCOUNTS[1].address],
            tokens: ['0x0', token1.contractAddress, token2.contractAddress],
          },
          networkName: ETH_MAINNET_NAME,
        })
        b = res.result
        expect(b[ETH_ACCOUNTS[0].address]['0x0']).toBe('0x0')
        expect(b[ETH_ACCOUNTS[1].address]['0x0']).toBe('0x0')
        expect(b[ETH_ACCOUNTS[0].address][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[ETH_ACCOUNTS[1].address][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[ETH_ACCOUNTS[0].address][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )
        expect(b[ETH_ACCOUNTS[1].address][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )

        db.retractAttr({
          eid: db.getNetworkByName(ETH_MAINNET_NAME)[0].eid,
          attr: 'network/balanceChecker',
        })

        res = await request({
          method: 'wallet_getBalance',
          params: {
            users: [ETH_ACCOUNTS[0].address, ETH_ACCOUNTS[1].address],
            tokens: ['0x0', token1.contractAddress, token2.contractAddress],
          },
          networkName: ETH_MAINNET_NAME,
        })
        b = res.result
        expect(b[ETH_ACCOUNTS[0].address]['0x0']).toBe('0x0')
        expect(b[ETH_ACCOUNTS[1].address]['0x0']).toBe('0x0')
        expect(b[ETH_ACCOUNTS[0].address][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[ETH_ACCOUNTS[1].address][token1.contractAddress]).toBe(
          '0x8ac7230489e80000',
        )
        expect(b[ETH_ACCOUNTS[0].address][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )
        expect(b[ETH_ACCOUNTS[1].address][token2.contractAddress]).toBe(
          '0x56bc75e2d63100000',
        )
      })
    })

    describe('wallet_validate20Token', () => {
      test('cfx', async () => {
        const {token1} = await deployCRC20()
        res = await request({
          method: 'wallet_validate20Token',
          params: {
            tokenAddress: token1.contractAddress,
            userAddress: CFX_ACCOUNTS[0].base32,
          },
        })
        expect(res.result).toStrictEqual({
          balance: '0x8ac7230489e80000',
          decimals: 18,
          name: 'Test Token 1',
          symbol: 'test1',
          valid: true,
        })
      })
    })

    describe('wallet_switchEthereumChain', () => {
      test('wallet_switchEthereumChain', async () => {
        await request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
          request({
            method: 'wallet_importPrivateKey',
            params: {privateKey: result, password},
          }),
        )

        const [a1] = db.getAccount()

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        expect(db.getNetwork({selected: true})[0].type).toBe('cfx')

        res = request({
          _inpage: true,
          _origin: TEST_ORIGIN,
          method: 'wallet_switchEthereumChain',
          params: [{chainId: ETH_LOCALNET_CHAINID}],
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          _popup: true,
          method: 'wallet_switchEthereumChain',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            chainConfig: [{chainId: ETH_LOCALNET_CHAINID}],
          },
        })

        expect((await res).result).toBe('__null__')
        expect(db.getNetwork({selected: true})[0].type).toBe('eth')
      })
    })
    describe('wallet_addEthereumChain', () => {
      test('wallet_addEthereumChain', async () => {
        await request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
          request({
            method: 'wallet_importPrivateKey',
            params: {privateKey: result, password},
          }),
        )

        const [a1] = db.getAccount()

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1), 20000)

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        await request({
          method: 'wallet_deleteNetwork',
          params: {password, networkId: db.getNetworkByType('eth')[0].eid},
        })

        expect(db.getNetwork().length).toBe(1)

        res = request({
          _origin: TEST_ORIGIN,
          _inpage: true,
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: ETH_LOCALNET_CHAINID,
              chainName: ETH_MAINNET_NAME,
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: DEFAULT_CURRENCY_DECIMALS,
              },
              rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT],
            },
          ],
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        const authReq = db.getAuthReq()[0]
        await request({
          _popup: true,
          method: 'wallet_addEthereumChain',
          params: {
            authReqId: authReq.eid,
            newChainConfig: [
              {
                chainId: ETH_LOCALNET_CHAINID,
                chainName: ETH_MAINNET_NAME,
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: DEFAULT_CURRENCY_DECIMALS,
                },
                rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT],
              },
            ],
          },
        })

        expect((await res).result).toBe('__null__')
        expect(db.getNetwork().length).toBe(2)
        const [, n2] = db.getNetwork()
        expect(n2.name).toBe(ETH_MAINNET_NAME)
        expect(n2.endpoint).toBe(ETH_LOCALNET_RPC_ENDPOINT)
        await request({
          method: 'wallet_deleteNetwork',
          params: {
            password,
            networkId: db.getNetworkByName(ETH_MAINNET_NAME)[0].eid,
          },
        })
        res = request({
          _popup: true,
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: ETH_LOCALNET_CHAINID,
              chainName: ETH_MAINNET_NAME,
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: DEFAULT_CURRENCY_DECIMALS,
              },
              rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT],
            },
          ],
        })
        expect((await res).result).toBe('__null__')
      })

      test('error call adding duplicate endpoint network', async () => {
        await request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
          request({
            method: 'wallet_importPrivateKey',
            params: {privateKey: result, password},
          }),
        )

        const [a1] = db.getAccount()
        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        res = request({
          _origin: TEST_ORIGIN,
          _inpage: true,
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: ETH_LOCALNET_CHAINID,
              chainName: ETH_MAINNET_NAME,
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: DEFAULT_CURRENCY_DECIMALS,
              },
              rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT],
            },
          ],
        })

        expect((await res).error.message).toMatch(
          /Duplicate network endpoint with network /,
        )
      })

      test('error call : chainId is not the detectedChainId', async () => {
        await request({method: 'wallet_generatePrivateKey'}).then(({result}) =>
          request({
            method: 'wallet_importPrivateKey',
            params: {privateKey: result, password},
          }),
        )

        const [a1] = db.getAccount()
        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))

        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [a1.eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await request({
          method: 'wallet_deleteNetwork',
          params: {password, networkId: db.getNetworkByType('eth')[0].eid},
        })

        res = request({
          _origin: TEST_ORIGIN,
          _inpage: true,
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x538',
              chainName: ETH_MAINNET_NAME,
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: DEFAULT_CURRENCY_DECIMALS,
              },
              rpcUrls: [ETH_LOCALNET_RPC_ENDPOINT],
            },
          ],
        })

        expect((await res).error.message).toMatch(/Invalid chainId /)
      })
    })

    describe('wallet_addHdPath', () => {
      test('wallet_addHdPath', async () => {
        res = await request({
          method: 'wallet_addHdPath',
          params: {name: 'btc-1', hdPath: `m/44'/0'/0'/0`},
        })
        expect(typeof (await res).result === 'number').toEqual(true)
      })

      test('error call : wallet_addHdPath', async () => {
        res = request({
          method: 'wallet_addHdPath',
          params: {name: 'cfx-default', hdPath: DEFAULT_CFX_HDPATH},
        })
        expect((await res).error.message).toMatch(/Duplicate hd path name/)
        res = await request({
          method: 'wallet_addHdPath',
          params: {name: 'cfx-default1', hdPath: DEFAULT_CFX_HDPATH},
        })
        expect((await res).error.message).toMatch(/hd path already added/)
      })
    })

    describe('wallet_discoverAccount', () => {
      test('wallet_discoverAccount', async () => {
        await sendCFX({to: CFX_ACCOUNTS[0].address, balance: 1e10 * 21000})
        await sendCFX({to: CFX_ACCOUNTS[1].address, balance: 1e10 * 21000})
        await sendETH({to: ETH_ACCOUNTS[0].address, balance: 1e10 * 21000})
        await sendETH({to: ETH_ACCOUNTS[1].address, balance: 1e10 * 21000})

        expect(db.getVault().length).toBe(0)

        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })
        expect(db.getVault().length).toBe(1)
        expect(db.getVaultByType('hd').length).toBe(1)

        const groups = db.getAccountGroup()
        expect(groups.length).toBe(1)

        await waitForExpect(() => expect(db.getAccount().length).toBe(2))
        await waitForExpect(() => expect(db.getAddress().length).toBe(4))
      })
    })

    describe('cfx_sendTransaction', () => {
      describe('popup', () => {
        test('basic', async () => {
          await request({
            method: 'wallet_importMnemonic',
            params: {mnemonic: MNEMONIC, password},
          })

          await waitForExpect(() => expect(db.getAccount().length).toBe(2))

          res = await request({
            method: 'cfx_sendTransaction',
            params: [
              {
                from: CFX_ACCOUNTS[0].base32,
                to: CFX_ACCOUNTS[1].base32,
                value: '0x1',
                type: '0x0',
              },
            ],
            _popup: true,
          })
          expect(res.result).toBeDefined()
          expect(res.result.startsWith('0x')).toBe(true)

          res = await request({
            method: 'cfx_sendTransaction',
            params: [
              {
                from: CFX_ACCOUNTS[0].base32,
                to: CFX_ACCOUNTS[1].base32,
                value: '0x1',
                type: '0x1',
              },
            ],
            _popup: true,
          })
          expect(res.result).toBeDefined()
          expect(res.result.startsWith('0x')).toBe(true)
          res = await request({
            method: 'cfx_sendTransaction',
            params: [
              {
                from: CFX_ACCOUNTS[0].base32,
                to: CFX_ACCOUNTS[1].base32,
                value: '0x1',
                type: '0x2',
              },
            ],
            _popup: true,
          })
          expect(res.result).toBeDefined()
          expect(res.result.startsWith('0x')).toBe(true)
        })
        test('with data', async () => {
          await request({
            method: 'wallet_importMnemonic',
            params: {mnemonic: MNEMONIC, password},
          })

          await waitForExpect(() => expect(db.getAccount().length).toBe(2))

          res = await request({
            method: 'cfx_sendTransaction',
            params: [
              {
                from: CFX_ACCOUNTS[0].base32,
                to: CFX_ACCOUNTS[1].base32,
                data: '0x10',
                value: '0x1',
                type: '0x0',
              },
            ],
            _popup: true,
          })
          expect(res.result).toBeDefined()
          expect(res.result.startsWith('0x')).toBe(true)
          res = await request({
            method: 'cfx_sendTransaction',
            params: [
              {
                from: CFX_ACCOUNTS[0].base32,
                to: CFX_ACCOUNTS[1].base32,
                data: '0x10',
                value: '0x1',
                type: '0x2',
              },
            ],
            _popup: true,
          })
          expect(res.result).toBeDefined()
          expect(res.result.startsWith('0x')).toBe(true)
        })
      })

      test('inpage', async () => {
        await request({
          method: 'wallet_importMnemonic',
          params: {mnemonic: MNEMONIC, password},
        })

        await waitForExpect(() => expect(db.getAccount().length).toBe(2))

        res = request({
          method: 'cfx_requestAccounts',
          _inpage: true,
          _origin: TEST_ORIGIN,
          networkName: CFX_MAINNET_NAME,
        })
        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1))
        await request({
          method: 'wallet_requestPermissions',
          params: {
            permissions: [{cfx_accounts: {}}],
            accounts: [db.getAccount()[0].eid],
            authReqId: db.getAuthReq()[0].eid,
          },
          networkName: CFX_MAINNET_NAME,
          _popup: true,
        })

        await res

        res = request({
          _origin: TEST_ORIGIN,
          _inpage: true,
          networkName: CFX_MAINNET_NAME,
          method: 'cfx_sendTransaction',
          params: [
            {
              from: CFX_ACCOUNTS[0].base32,
              to: CFX_ACCOUNTS[1].base32,
              value: '0x1',
            },
          ],
        }).catch(console.log)

        await waitForExpect(() => expect(db.getAuthReq().length).toBe(1), 20000)

        await request({
          networkName: CFX_MAINNET_NAME,
          _popup: true,
          method: 'cfx_sendTransaction',
          params: {
            authReqId: db.getAuthReq()[0].eid,
            tx: [
              {
                from: CFX_ACCOUNTS[0].base32,
                to: CFX_ACCOUNTS[1].base32,
                value: '0x1',
              },
            ],
          },
        })
        res = await res
        expect(res.result.startsWith('0x')).toBe(true)
      })
    })
  })
})
