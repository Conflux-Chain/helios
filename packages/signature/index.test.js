import {expect, describe, test} from 'vitest'
// eslint-disable-next-line no-unused-vars
import waitForExpect from 'wait-for-expect'
import {Mainnet, Hardfork, createCustomCommon} from '@ethereumjs/common'
import {createTxFromRLP} from '@ethereumjs/tx'
import {bytesToHex, hexToBytes} from '@ethereumjs/util'
import {keccak256} from '@ethersproject/keccak256'
import ethSigUtil from 'eth-sig-util'
import {fromPrivate} from '@fluent-wallet/account'
import {prepareTypedData} from '@fluent-wallet/typed-data-spec'
import {
  assertLedgerTypedDataSupported,
  getLedgerTypedDataPayload,
  hashTypedData,
  ethEncodeEip7702Transaction,
  ethSignTransaction,
  ethSignEip7702Transaction,
  personalSign,
  hashEip7702Authorization,
  signEip7702AuthorizationList,
  signTypedData_v4,
  signEip7702Authorization,
  recoverTypedSignature_v4,
  recoverPersonalSignature,
  getTxHashFromRawTx,
  decodeEthRawTransaction,
} from './'
import txhash1820 from './1820-txhash'

const testSigner = {
  address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  privateKey:
    '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
}

describe('cfx', () => {
  describe('personal sign', () => {
    test('personal sign and recover', async () => {
      const pk =
        '0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
      const address = 'cfxtest:aasm4c231py7j34fghntcfkdt2nm9xv1tu6jd3r1s7'
      const netid = 1
      const message = 'Hello, world!'
      const signature = await personalSign('cfx', pk, message)
      const recovered = recoverPersonalSignature(
        'cfx',
        signature,
        message,
        netid,
      )
      expect(recovered).toEqual(address)
    })
  })

  describe('v4', () => {
    test('signTypedData_v4', async () => {
      const typedData = {
        types: {
          CIP23Domain: [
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
          chainId: 1,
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

      const pk =
        '0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
      const address = 'cfxtest:aasm4c231py7j34fghntcfkdt2nm9xv1tu6jd3r1s7'
      const netid = 1

      const sig = await signTypedData_v4('cfx', pk, typedData)
      expect(sig).toEqual(
        '0x3404e089c443cbe853e35d53670ae074860731930fa4ac87f2f6e10d7f2337270ac970680c7d609b5bb2f05b50398aee323ddac925e9e9ead5accc3fd2fb849001',
      )

      expect(
        await recoverTypedSignature_v4(
          'cfx',
          '0x3404e089c443cbe853e35d53670ae074860731930fa4ac87f2f6e10d7f2337270ac970680c7d609b5bb2f05b50398aee323ddac925e9e9ead5accc3fd2fb849001',
          typedData,
          netid,
        ),
      ).toBe(address)
    })

    test('signTypedData_v4 with recursive types', async () => {
      const typedData = {
        types: {
          CIP23Domain: [
            {name: 'name', type: 'string'},
            {name: 'version', type: 'string'},
            {name: 'chainId', type: 'uint256'},
            {name: 'verifyingContract', type: 'address'},
          ],
          Person: [
            {name: 'name', type: 'string'},
            {name: 'mother', type: 'Person'},
            {name: 'father', type: 'Person'},
          ],
        },
        domain: {
          name: 'Family Tree',
          version: '1',
          chainId: 1,
          verifyingContract: '0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC',
        },
        primaryType: 'Person',
        message: {
          name: 'Jon',
          mother: {name: 'Lyanna', father: {name: 'Rickard'}},
          father: {name: 'Rhaegar', father: {name: 'Aeris II'}},
        },
      }

      const pk =
        '0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
      const address = 'cfxtest:aasm4c231py7j34fghntcfkdt2nm9xv1tu6jd3r1s7'
      const netid = 1

      const sig = await signTypedData_v4('cfx', pk, typedData)
      expect(sig).toEqual(
        '0xa5d4de96227cb8d7b6e3d44c8ca3f66f6361d81530e7c386c4fbaa55a8fa3df0229807250407e0c500803f1efd095d2a24554b520be9e88ee1e79a13efc4379101',
      )

      expect(
        await recoverTypedSignature_v4(
          'cfx',
          '0xa5d4de96227cb8d7b6e3d44c8ca3f66f6361d81530e7c386c4fbaa55a8fa3df0229807250407e0c500803f1efd095d2a24554b520be9e88ee1e79a13efc4379101',
          typedData,
          netid,
        ),
      ).toBe(address)
    })
  })
})

describe('eth', () => {
  test('signs the published EIP-155 example byte for byte', () => {
    const raw = ethSignTransaction(
      {
        chainId: 1,
        nonce: 9,
        gasPrice: 20000000000,
        gasLimit: 21000,
        to: `0x${'35'.repeat(20)}`,
        value: '0x0de0b6b3a7640000',
      },
      `0x${'46'.repeat(32)}`,
    )
    expect(raw).toBe(
      '0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83',
    )
  })

  describe('personal sign', () => {
    test('personalSign and recover', async () => {
      const address = '0x29C76e6aD8f28BB1004902578Fb108c507Be341b'
      const privKeyHex =
        '4af1bceebf7f3634ec3cff8a2c38e51178d5d4ce585c52d6043e5e2cc3418bb0'
      const privKey = Buffer.from(privKeyHex, 'hex')
      const message = 'Hello, world!'
      const signature = await personalSign('eth', privKey, message)
      const recovered = recoverPersonalSignature('eth', signature, message)

      expect(recovered).toEqual(address)
    })
  })

  describe('v4', () => {
    test('signTypedData_v4', async () => {
      const typedData = {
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
          chainId: 1,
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

      const {privateKey, address} = fromPrivate(
        '0xc85ef7d79691fe79573b1a7064c19c1a9819ebdbd1faaab1a8ec92344438aaf4',
      )
      expect(address.toLowerCase()).toEqual(
        '0xcd2a3d9f938e13cd947ec05abc7fe734df8dd826',
      )

      const sig = await signTypedData_v4('eth', privateKey, typedData)
      expect(sig).toEqual(
        '0x65cbd956f2fae28a601bebc9b906cea0191744bd4c4247bcd27cd08f8eb6b71c78efdf7a31dc9abee78f492292721f362d296cf86b4538e07b51303b67f749061b',
      )
    })
    test('signTypedData_v4 with recursive types', async () => {
      const typedData = {
        types: {
          EIP712Domain: [
            {name: 'name', type: 'string'},
            {name: 'version', type: 'string'},
            {name: 'chainId', type: 'uint256'},
            {name: 'verifyingContract', type: 'address'},
          ],
          Person: [
            {name: 'name', type: 'string'},
            {name: 'mother', type: 'Person'},
            {name: 'father', type: 'Person'},
          ],
        },
        domain: {
          name: 'Family Tree',
          version: '1',
          chainId: 1,
          verifyingContract: '0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC',
        },
        primaryType: 'Person',
        message: {
          name: 'Jon',
          mother: {
            name: 'Lyanna',
            father: {
              name: 'Rickard',
            },
          },
          father: {
            name: 'Rhaegar',
            father: {
              name: 'Aeris II',
            },
          },
        },
      }

      const {privateKey, address} = fromPrivate(
        '0xd11570f3bf2c8bc97826cfcdf149860362b355201eae78794a34eb06351e601f',
      )
      expect(address.toLowerCase()).toEqual(
        '0x065a687103c9f6467380bee800ecd70b17f6b72f',
      )

      const sig = await signTypedData_v4('eth', privateKey, typedData)

      expect(sig).toEqual(
        '0xf2ec61e636ff7bb3ac8bc2a4cc2c8b8f635dd1b2ec8094c963128b358e79c85c5ca6dd637ed7e80f0436fe8fce39c0e5f2082c9517fe677cc2917dcd6c84ba881c',
      )

      expect(
        await recoverTypedSignature_v4(
          'eth',
          '0xf2ec61e636ff7bb3ac8bc2a4cc2c8b8f635dd1b2ec8094c963128b358e79c85c5ca6dd637ed7e80f0436fe8fce39c0e5f2082c9517fe677cc2917dcd6c84ba881c',
          typedData,
        ),
      ).toBe('0x065a687103C9F6467380beE800ecD70B17f6b72F')
    })
  })
})

describe.each(['eth', 'cfx'])('%s typed data signing integration', network => {
  const domainType = network === 'eth' ? 'EIP712Domain' : 'CIP23Domain'
  const example = (type, value) => ({
    types: {
      [domainType]: [{name: 'chainId', type: 'uint256'}],
      Example: [{name: 'value', type}],
    },
    primaryType: 'Example',
    domain: {chainId: 1},
    message: {value},
  })

  test('propagates a nested validation error through every signing path', async () => {
    const type = network === 'eth' ? 'uint256' : 'bool'
    const value = network === 'eth' ? 1.5 : 'false'
    const data = example(`${type}[1][]`, [[value]])
    const reason =
      network === 'eth'
        ? 'must be a safe integer or an integer string'
        : 'must be a boolean'
    const error = `message.value[0][0] ${reason}`

    expect(() => hashTypedData(network, data)).toThrow(error)
    await expect(
      signTypedData_v4(network, testSigner.privateKey, data),
    ).rejects.toThrow(error)
    await expect(
      recoverTypedSignature_v4(network, '0x', data, 1),
    ).rejects.toThrow(error)
    await expect(getLedgerTypedDataPayload(network, data)).rejects.toThrow(
      error,
    )
  })

  test('preserves valid values through review, software hashing and Ledger', async () => {
    const data = example('int8', -128)
    data.types[domainType].push({name: 'salt', type: 'bytes32'})
    data.domain.salt = '0x' + 'ab'.repeat(32)
    data.types.Example.push(
      {name: 'limit', type: 'uint256'},
      {name: 'payload', type: 'bytes'},
      {name: 'tag', type: 'bytes2'},
    )
    data.message = {
      ...data.message,
      limit: '0x20000000000001',
      payload: '0x',
      tag: '0xaB00',
    }
    const reviewed = prepareTypedData(network, data, {
      preserveAddressFormat: true,
    })
    expect(reviewed).toStrictEqual(data)
    const ledger = await getLedgerTypedDataPayload(network, data)
    expect(ledger.typedDataJSON).toEqual(reviewed)
    expect(
      keccak256(`0x1901${ledger.domainHashHex}${ledger.messageHashHex}`),
    ).toBe(hashTypedData(network, reviewed))
    data.domain.salt = '0x01'
    expect(() => hashTypedData(network, data)).toThrow('domain.salt')
  })
})

describe('CIP-23 validation and review', () => {
  const hex = '0x8111111111111111111111111111111111111111'
  const base32 = 'cfxtest:acavcejvcejvcejvcejvcejvcejvcejvce9b4z9cck'
  const preferences = address => ({
    types: {
      CIP23Domain: [{name: 'verifyingContract', type: 'address'}],
      Group: [{name: 'members', type: 'Member[]'}],
      Member: [
        {name: 'wallet', type: 'address'},
        {name: 'label', type: 'string'},
        {name: 'flags', type: 'bool[2]'},
      ],
    },
    primaryType: 'Group',
    domain: {verifyingContract: address},
    message: {
      members: [{wallet: address, label: 'false', flags: [false, true]}],
    },
  })

  test.each(['false', 'true', 0, 1, null])(
    'rejects %p as a nested bool before signing or building a Ledger payload',
    async value => {
      const data = preferences(hex)
      data.message.members[0].flags[0] = value
      const reason = 'message.members[0].flags[0] must be a boolean'
      expect(() => hashTypedData('cfx', data)).toThrow(reason)
      await expect(
        signTypedData_v4('cfx', testSigner.privateKey, data),
      ).rejects.toThrow(reason)
      await expect(
        recoverTypedSignature_v4('cfx', '0x', data, 1),
      ).rejects.toThrow(reason)
      await expect(getLedgerTypedDataPayload('cfx', data)).rejects.toThrow(
        reason,
      )
    },
  )

  test('hashes null fields in nested CIP-23 messages as omitted fields', () => {
    const data = preferences(hex)
    data.message.members = [{}]
    const digest = hashTypedData('cfx', data)
    data.message.members = [{wallet: null, label: null, flags: null}]
    expect(hashTypedData('cfx', data)).toBe(digest)
  })

  test.each([
    [
      'domain.version',
      data => {
        data.types.CIP23Domain.push({name: 'version', type: 'string'})
      },
    ],
    [
      'message.members',
      data => {
        delete data.message.members
      },
    ],
    [
      'message.members[1].label',
      data => {
        data.message.members.push({wallet: base32, flags: [false, true]})
      },
    ],
    [
      'message.members[0][0].flags',
      data => {
        data.types.Group[0].type = 'Member[1][]'
        data.message.members = [[{wallet: base32, label: 'Test', flags: null}]]
      },
    ],
  ])('requires %s only for CIP-23 Ledger signing', async (path, change) => {
    const data = preferences(base32)
    change(data)
    expect(hashTypedData('cfx', data)).toMatch(/^0x[0-9a-f]{64}$/i)
    const reason = `Ledger requires a value for ${path}`
    expect(() => hashTypedData('cfx', data, {forLedger: true})).toThrow(reason)
    await expect(getLedgerTypedDataPayload('cfx', data)).rejects.toThrow(reason)
  })

  test('reports the position of a null struct in a CIP-23 Ledger array', () => {
    const data = preferences(hex)
    data.message.members = [null]
    expect(() => assertLedgerTypedDataSupported('cfx', data)).toThrow(
      'message.members[0] must be a struct',
    )
  })

  test('accepts explicit zero, false and empty values on a CIP-23 Ledger', async () => {
    const data = preferences(hex)
    data.types.Group.push(
      {name: 'count', type: 'uint256'},
      {name: 'enabled', type: 'bool'},
      {name: 'title', type: 'string'},
    )
    data.message = {members: [], count: 0, enabled: false, title: ''}
    const payload = await getLedgerTypedDataPayload('cfx', data)
    expect(payload.typedDataJSON).toStrictEqual(data)
  })

  test('uses the field path when the domain and message both use CIP23Domain', async () => {
    const data = {
      types: {CIP23Domain: [{name: 'version', type: 'string'}]},
      primaryType: 'CIP23Domain',
      domain: {},
      message: {},
    }
    const digest = hashTypedData('cfx', data)
    data.message.version = null
    expect(hashTypedData('cfx', data)).toBe(digest)
    data.domain.version = '1'
    await expect(getLedgerTypedDataPayload('cfx', data)).rejects.toThrow(
      'Ledger requires a value for message.version',
    )

    data.domain.version = null
    const reason = 'domain.version must not be null'
    expect(() => hashTypedData('cfx', data)).toThrow(reason)
    await expect(getLedgerTypedDataPayload('cfx', data)).rejects.toThrow(reason)
  })

  test('still signs the message when the CIP-23 primary type is CIP23Domain', () => {
    const data = {
      types: {CIP23Domain: [{name: 'name', type: 'string'}]},
      primaryType: 'CIP23Domain',
      domain: {name: 'Example'},
      message: {name: 'First'},
    }
    const digest = hashTypedData('cfx', data)
    data.message.name = 'Second'
    expect(hashTypedData('cfx', data)).not.toBe(digest)
  })

  test('keeps Base32 for review and signs the same bytes as hex without requiring chainId', async () => {
    const data = preferences(base32)
    data.message.members[0].extra = 'unsigned'
    const reviewed = prepareTypedData('cfx', data, {
      preserveAddressFormat: true,
    })
    expect(reviewed).toEqual(preferences(base32))
    const ledger = await getLedgerTypedDataPayload('cfx', data)
    expect(ledger.typedDataJSON).toEqual(preferences(hex))
    const digest = hashTypedData('cfx', preferences(hex))
    expect(hashTypedData('cfx', reviewed)).toBe(digest)
    expect(
      keccak256(`0x1901${ledger.domainHashHex}${ledger.messageHashHex}`),
    ).toBe(digest)
    expect(data.message.members[0].wallet).toBe(base32)
  })

  test('uses netId for the recovered address and options.netId for input validation', async () => {
    const data = preferences(base32)
    const signature = await signTypedData_v4(
      'cfx',
      testSigner.privateKey,
      data,
      {
        netId: 1,
      },
    )
    const mainnetAddress = await recoverTypedSignature_v4(
      'cfx',
      signature,
      data,
      1029,
    )
    expect(mainnetAddress).toMatch(/^cfx:/)
    await expect(
      recoverTypedSignature_v4('cfx', signature, data, 1029, {netId: 1}),
    ).resolves.toBe(mainnetAddress)
    await expect(
      recoverTypedSignature_v4('cfx', signature, data, 1029, {netId: 1029}),
    ).rejects.toThrow('domain.verifyingContract')
  })
})

describe('EIP-712 validation and review', () => {
  const domainOnly = {
    types: {
      EIP712Domain: [
        {name: 'name', type: 'string'},
        {name: 'salt', type: 'bytes32'},
      ],
    },
    primaryType: 'EIP712Domain',
    domain: {name: 'Example', salt: '0x' + 'ab'.repeat(32)},
    message: {},
  }

  test('reviews and signs only the domain when the primary type is EIP712Domain', async () => {
    const data = {
      ...domainOnly,
      domain: {...domainOnly.domain, extra: 'unsigned'},
      message: {name: 'Other', salt: 'ignored', extra: true},
    }
    const reviewed = prepareTypedData('eth', data, {
      preserveAddressFormat: true,
    })
    expect(reviewed).toStrictEqual(domainOnly)
    expect(data.message.name).toBe('Other')
    const digest = bytesToHex(ethSigUtil.TypedDataUtils.sign(domainOnly, true))
    expect(hashTypedData('eth', data)).toBe(digest)
    expect(hashTypedData('eth', reviewed)).toBe(digest)
    const signature = await signTypedData_v4('eth', testSigner.privateKey, data)
    expect(await recoverTypedSignature_v4('eth', signature, reviewed)).toBe(
      testSigner.address,
    )
    await expect(getLedgerTypedDataPayload('eth', data)).rejects.toThrow(
      /domain-only.*Ledger/i,
    )
  })

  const preferences = enabled => ({
    types: {
      EIP712Domain: [
        {name: 'name', type: 'string'},
        {name: 'verifyingContract', type: 'address'},
      ],
      Preferences: [
        {name: 'enabled', type: 'bool'},
        {name: 'label', type: 'string'},
        {name: 'limit', type: 'uint256'},
      ],
    },
    primaryType: 'Preferences',
    domain: {name: 'Example', verifyingContract: testSigner.address},
    message: {enabled, label: 'false', limit: '9007199254740993'},
  })

  test('review, Ledger and software signing use only declared fields', async () => {
    const data = preferences(false)
    data.domain.extra = 'not signed'
    data.message = {extra: true, ...data.message}
    const reviewed = prepareTypedData('eth', data)
    expect(reviewed).toEqual(preferences(false))
    expect(data.message.extra).toBe(true)
    const ledger = await getLedgerTypedDataPayload('eth', data)
    expect(ledger.typedDataJSON).toEqual(reviewed)
    const originalDigest = bytesToHex(
      ethSigUtil.TypedDataUtils.sign(data, true),
    )
    expect(hashTypedData('eth', reviewed)).toBe(originalDigest)
    expect(
      keccak256(`0x1901${ledger.domainHashHex}${ledger.messageHashHex}`),
    ).toBe(originalDigest)
    expect(hashTypedData('eth', preferences(true))).not.toBe(originalDigest)
    const signature = await signTypedData_v4('eth', testSigner.privateKey, data)
    expect(await recoverTypedSignature_v4('eth', signature, reviewed)).toBe(
      testSigner.address,
    )
  })

  test('preserves equivalent integer strings in the typed-data hash', () => {
    const data = preferences(true)
    data.message.limit = '0x20000000000001'
    expect(hashTypedData('eth', data)).toBe(
      hashTypedData('eth', {
        ...data,
        message: {...data.message, limit: '9007199254740993'},
      }),
    )
  })

  test('requires a full verifyingContract and expands short message addresses', async () => {
    const data = preferences(true)
    data.domain.verifyingContract = '0x1'
    expect(() => hashTypedData('eth', data)).toThrow('domain.verifyingContract')

    data.domain.verifyingContract = testSigner.address
    data.types.Preferences.push(
      {name: 'spender', type: 'address'},
      {name: 'group', type: 'Group'},
    )
    data.types.Group = [{name: 'wallets', type: 'address[]'}]
    data.message.spender = '0x1'
    data.message.group = {wallets: [testSigner.address, '0xabcdef']}
    const digest = bytesToHex(ethSigUtil.TypedDataUtils.sign(data, true))
    const reviewed = prepareTypedData('eth', data, {
      preserveAddressFormat: true,
    })
    expect(reviewed.message.spender).toBe('0x' + '1'.padStart(40, '0'))
    expect(reviewed.message.group.wallets).toEqual([
      testSigner.address,
      '0x' + 'abcdef'.padStart(40, '0'),
    ])
    expect(data.message.spender).toBe('0x1')
    expect(data.message.group.wallets[1]).toBe('0xabcdef')
    expect(hashTypedData('eth', reviewed)).toBe(digest)
    const ledger = await getLedgerTypedDataPayload('eth', data)
    expect(ledger.typedDataJSON).toEqual(reviewed)
    expect(
      keccak256(`0x1901${ledger.domainHashHex}${ledger.messageHashHex}`),
    ).toBe(digest)
  })

  test('keeps an omitted struct from resolving to an inherited property', () => {
    const data = preferences(false)
    data.types.Preferences.push({name: 'constructor', type: 'Preferences'})
    const digest = hashTypedData('eth', data)
    data.message.constructor = null
    expect(hashTypedData('eth', data)).toBe(digest)
  })

  test.each([
    ['Preferences', undefined, 'message.next'],
    ['Preferences', null, 'message.next'],
    ['Preferences[]', [null], 'message.next[0]'],
  ])(
    'rejects %s with value %j only for Ledger signing',
    async (type, next, path) => {
      const data = preferences(false)
      data.types.Preferences.push({name: 'next', type})
      if (next !== undefined) data.message.next = next

      expect(hashTypedData('eth', data)).toMatch(/^0x[0-9a-f]{64}$/i)
      const reason = `${path} must be a struct`
      expect(() => hashTypedData('eth', data, {forLedger: true})).toThrow(
        reason,
      )
      await expect(getLedgerTypedDataPayload('eth', data)).rejects.toThrow(
        reason,
      )
    },
  )
})

describe('getTxHashFromRawTx', () => {
  test('getTxHashFromRawTx', async () => {
    expect(getTxHashFromRawTx(txhash1820)).toBe(
      '0xfefb2da535e927b85fe68eb81cb2e4a5827c905f78381a01ef2322aa9b0aee8e',
    )
  })
})
describe('raw Ethereum transaction decoding', () => {
  test('decodes an Ethereum transaction', () => {
    const transaction = decodeEthRawTransaction(txhash1820, '0x1')

    expect(transaction).toMatchObject({
      type: '0x0',
      chainId: '0x1',
      nonce: '0x0',
      from: '0xa990077c3205cbdf861e17fa532eeb069ce9ff96',
    })
  })
})

describe('eth eip-7702 authorization', () => {
  const authorization = {
    chainId: 1,
    contractAddress: '0xFBA3912Ca04dd458c843e2EE08967fC04f3579c2',
    nonce: 0,
  }
  const signedAuthorization = {
    r: '0xff5d79daa56d5aae2657e8950af71377f8c2860255a9c915948c071ef9286def',
    s: '0x17318a10ff56f0000a350a210fdb312ba22260a64f38dddc135912a6c4795c1d',
    yParity: '0x0',
  }

  test('hashEip7702Authorization', () => {
    expect(hashEip7702Authorization(authorization)).toBe(
      '0xa357bcb1f69e88d2c170904a18bc5bb8fe25872923a8d0a92f3e57c2d6df35cb',
    )
  })

  test('hashEip7702Authorization encodes zero values canonically', () => {
    expect(
      hashEip7702Authorization({
        chainId: 0,
        contractAddress: '0xbe95c3f554e9fc85ec51be69a3d807a0d55bcf2c',
        nonce: 0,
      }),
    ).toBe('0x70f22b957bc18cbaa757a12cc3e5fa5268b98b24afe15a35a76e6874748a8bfa')
  })

  test('signEip7702Authorization', () => {
    expect(
      signEip7702Authorization(authorization, testSigner.privateKey),
    ).toEqual(signedAuthorization)
  })

  test('signEip7702AuthorizationList', () => {
    expect(
      signEip7702AuthorizationList(
        [
          {
            address: authorization.contractAddress.toLowerCase(),
            chainId: '0x1',
            nonce: '0x0',
          },
        ],
        testSigner.privateKey,
      ),
    ).toEqual([
      {
        address: authorization.contractAddress.toLowerCase(),
        chainId: '0x1',
        nonce: '0x0',
        ...signedAuthorization,
      },
    ])
  })
})

describe('eth eip-7702 transaction', () => {
  const createSignedAuthorizationEntry = ({
    chainId,
    contractAddress,
    nonce,
  }) => ({
    chainId: `0x${chainId.toString(16)}`,
    address: contractAddress.toLowerCase(),
    nonce: `0x${nonce.toString(16)}`,
    ...signEip7702Authorization(
      {
        chainId,
        contractAddress,
        nonce,
      },
      testSigner.privateKey,
    ),
  })

  const referenceUnsignedTx = {
    type: 4,
    chainId: '0x1',
    nonce: '0x311',
    maxPriorityFeePerGas: '0x0',
    maxFeePerGas: '0x0',
    to: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
    value: '0xde0b6b3a7640000',
    data: '0x',
    accessList: [],
    authorizationList: [
      {
        address: '0xfba3912ca04dd458c843e2ee08967fc04f3579c2',
        chainId: '0x1',
        nonce: '0x1a4',
        yParity: '0x0',
        r: '0x60fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fe',
        s: '0x60fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fe',
      },
      {
        address: '0x0000000000000000000000000000000000000000',
        chainId: '0xa',
        nonce: '0x45',
        yParity: '0x1',
        r: '0x60fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fe',
        s: '0x60fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fe',
      },
    ],
  }
  const locallySignedAuthorizationTx = {
    ...referenceUnsignedTx,
    authorizationList: [
      createSignedAuthorizationEntry({
        chainId: 1,
        contractAddress: '0xFBA3912Ca04dd458c843e2EE08967fC04f3579c2',
        nonce: 420,
      }),
      createSignedAuthorizationEntry({
        chainId: 10,
        contractAddress: '0xFBA3912Ca04dd458c843e2EE08967fC04f3579c2',
        nonce: 69,
      }),
    ],
    gas: '0x5208',
  }
  const privateKey =
    '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
  const common = createCustomCommon({chainId: 1}, Mainnet, {
    hardfork: Hardfork.Prague,
    eips: [7702],
  })

  test('ethEncodeEip7702Transaction', () => {
    expect(ethEncodeEip7702Transaction(referenceUnsignedTx)).toBe(
      '0x04f8e3018203118080809470997970c51812dc3a010c7d01b50e0d17dc79c8880de0b6b3a764000080c0f8baf85c0194fba3912ca04dd458c843e2ee08967fc04f3579c28201a480a060fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fea060fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fef85a0a9400000000000000000000000000000000000000004501a060fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fea060fdd29ff912ce880cd3edaf9f932dc61d3dae823ea77e0323f94adb9f6a72fe',
    )
  })

  test('ethSignEip7702Transaction', () => {
    const rawTx = ethSignEip7702Transaction(
      locallySignedAuthorizationTx,
      privateKey,
    )

    expect(rawTx).toBe(
      '0x04f901280182031180808252089470997970c51812dc3a010c7d01b50e0d17dc79c8880de0b6b3a764000080c0f8baf85c0194fba3912ca04dd458c843e2ee08967fc04f3579c28201a401a0f6beafe7507f0c98ae9bc8d9e15d6b53c2f0714ccfc01663f658cb9f29caced4a00dc4dfc53537f8b09047eceb674c454acba020ce786d9004175f41669304dee0f85a0a94fba3912ca04dd458c843e2ee08967fc04f3579c24501a0c3fea6e0bd0f5743d6e2f2df8f1aa63ff262a6636ca96ac572da3ea5cd33344ca02a4f006f9a0cf7cd5f5528af86524c984b05a8446c8c124aede1d3531e91de9101a0e620bf170eeec7d7feff500d6711093beafe4815ebefbb29577deef610ecdb97a0752b16af4943b578a4a9d691499ec9aeab85daa350fb50e385379b7e94cfceed',
    )

    const tx = createTxFromRLP(hexToBytes(rawTx), {common})

    expect(tx.getSenderAddress().toString()).toBe(
      testSigner.address.toLowerCase(),
    )
  })
  test('decodes transaction and authorization nonces', () => {
    const rawTx = ethSignEip7702Transaction(
      locallySignedAuthorizationTx,
      privateKey,
    )

    const transaction = decodeEthRawTransaction(rawTx, '0x1')

    expect(transaction).toMatchObject({
      type: '0x4',
      nonce: '0x311',
      from: testSigner.address.toLowerCase(),
    })
    expect(transaction.authorizationList.map(({nonce}) => nonce)).toEqual([
      '0x01a4',
      '0x45',
    ])
  })
})
