import {describe, expect, test} from 'vitest'
import {encode} from '@fluent-wallet/base32-address'
import {toUnsignedBN} from '@fluent-wallet/utils'
import {prepareTypedData} from './index.js'

const makeExample = (network, type, value) => {
  const domainType = network === 'cfx' ? 'CIP23Domain' : 'EIP712Domain'
  return {
    types: {
      [domainType]: [{name: 'chainId', type: 'uint256'}],
      Example: [{name: 'value', type}],
    },
    primaryType: 'Example',
    domain: {chainId: 1},
    message: {value},
  }
}

const makePreferences = (enabled = true) => ({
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
  domain: {
    name: 'Example',
    verifyingContract: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  },
  message: {enabled, label: 'false', limit: '9007199254740993'},
})

describe('integer and byte validation', () => {
  test('checks the exact bounds of every signed and unsigned width', () => {
    for (let bits = 8; bits <= 256; bits += 8) {
      const signBit = toUnsignedBN(1).ushln(bits - 1)
      for (const [type, min, max] of [
        [`int${bits}`, signBit.neg(), signBit.subn(1)],
        [`uint${bits}`, toUnsignedBN(0), signBit.muln(2).subn(1)],
      ]) {
        for (const value of [
          min.toString(),
          max.toString(),
          `0x${max.toString(16)}`,
        ]) {
          const data = makeExample('eth', type, value)
          expect(prepareTypedData('eth', data).message.value).toBe(value)
        }
        const below = min.isZero() ? -1 : min.subn(1).toString()
        for (const value of [below, max.addn(1).toString()]) {
          const data = makeExample('eth', type, value)
          expect(() => prepareTypedData('eth', data)).toThrow(
            `message.value is out of range for ${type}`,
          )
        }
      }
    }
  })

  test.each(['uint256', 'int256'])(
    'rejects lossy or ambiguous %s values',
    type => {
      for (const value of [
        1.5,
        Number.MAX_SAFE_INTEGER + 1,
        Number.MIN_SAFE_INTEGER - 1,
        '1.5',
        '1e18',
        '',
        ' 1',
        '0x',
        '0xgg',
        '0b11',
        true,
        false,
        null,
        [1],
        {},
      ]) {
        expect(() =>
          prepareTypedData('eth', makeExample('eth', type, value)),
        ).toThrow(
          new RegExp(
            `message\\.value must be a safe integer or an integer string`,
          ),
        )
      }
    },
  )

  test('accepts dynamic bytes and checks every fixed byte length', () => {
    for (const value of ['0x', '0xaB', '0x' + '00'.repeat(33)]) {
      expect(
        prepareTypedData('eth', makeExample('eth', 'bytes', value)).message
          .value,
      ).toBe(value)
    }
    for (let length = 1; length <= 32; length++) {
      const type = `bytes${length}`
      const value = '0x' + 'ab'.repeat(length)
      expect(
        prepareTypedData('eth', makeExample('eth', type, value)).message.value,
      ).toBe(value)
      for (const invalid of [value.slice(0, -2), value + '00']) {
        expect(() =>
          prepareTypedData('eth', makeExample('eth', type, invalid)),
        ).toThrow(new RegExp(`message\\.value must be a ${length}-byte`))
      }
    }
    for (const value of ['hello', '0xf', '0xgg', 'ab', '', 1, null, [1]]) {
      expect(() =>
        prepareTypedData('eth', makeExample('eth', 'bytes', value)),
      ).toThrow(/message\.value must be an even-length 0x-prefixed hex string/)
    }
  })

  test('rejects invalid declared widths even for empty arrays', () => {
    for (const type of [
      'int',
      'uint',
      'uint0',
      'int7',
      'uint264',
      'int08',
      'bytes0',
      'bytes01',
      'bytes33',
    ]) {
      const data = makeExample('eth', `${type}[]`, [])
      expect(() => prepareTypedData('eth', data)).toThrow(type)
    }
  })
})

describe('typed data identifiers', () => {
  const network = 'eth'

  test.each(['Item-v2', 'Item.v2', 'Item v2', '2Item'])(
    'rejects a referenced struct named %j',
    name => {
      const data = makeExample(network, name, {price: 1})
      data.types.Item = [{name: 'label', type: 'string'}]
      data.types[name] = [{name: 'price', type: 'uint256'}]
      expect(() => prepareTypedData(network, data)).toThrow(
        `Invalid struct name ${name}`,
      )
    },
  )

  test.each(['', 'unit-price', 'unit.price', 'unit price', '2price'])(
    'rejects a field named %j even when its value is present',
    name => {
      const data = makeExample(network, 'Item', {[name]: 1})
      data.types.Item = [{name, type: 'uint256'}]
      expect(() => prepareTypedData(network, data)).toThrow(
        'Invalid field name in Item',
      )
    },
  )

  test('accepts underscores, trailing digits and empty string values', () => {
    const data = makeExample(network, 'Item_v2[]', [{_owner: ''}])
    data.types.Item_v2 = [{name: '_owner', type: 'string'}]
    expect(prepareTypedData(network, data)).toStrictEqual(data)
  })
})

describe('domain declarations', () => {
  const network = 'eth'
  const domainType = 'EIP712Domain'

  test.each([
    ['name', 'bool'],
    ['version', 'uint256'],
  ])('rejects domain.%s declared as %s', (name, type) => {
    const data = makeExample(network, 'bool', true)
    data.types[domainType].push({name, type})
    expect(() => prepareTypedData(network, data)).toThrow(
      `domain.${name} must be declared as string`,
    )
  })

  test.each(['string', 'uint32', 'int256'])(
    'rejects domain.chainId declared as %s',
    type => {
      const data = makeExample(network, 'bool', true)
      data.types[domainType] = [{name: 'chainId', type}]
      data.domain.chainId = '1'
      expect(() => prepareTypedData(network, data)).toThrow(
        'domain.chainId must be declared as uint256',
      )
    },
  )

  test('allows message fields to use different types from domain fields', () => {
    const data = makeExample(network, 'bool', true)
    data.types[domainType] = [
      {name: 'name', type: 'string'},
      {name: 'version', type: 'string'},
    ]
    data.domain = {name: 'Example', version: '0'}
    data.types.Example = [
      {name: 'name', type: 'bool'},
      {name: 'version', type: 'uint256'},
      {name: 'chainId', type: 'string'},
    ]
    data.message = {name: false, version: 0, chainId: 'example'}
    expect(prepareTypedData(network, data)).toStrictEqual(data)
  })
})

describe('nested primitive validation', () => {
  const network = 'eth'

  test.each([
    ['uint8', -1, 'is out of range for uint8'],
    ['uint256', 1.5, 'must be a safe integer or an integer string'],
    ['int8', -129, 'is out of range for int8'],
    ['int8', 128, 'is out of range for int8'],
    ['bytes', '0xf', 'must be an even-length 0x-prefixed hex string'],
    ['bytes2', '0x010203', 'must be a 2-byte 0x-prefixed hex string'],
  ])('rejects invalid nested %s values', (type, value, reason) => {
    const data = makeExample(network, `${type}[1][]`, [[value]])
    expect(() => prepareTypedData(network, data)).toThrow(
      `message.value[0][0] ${reason}`,
    )
  })

  test.each(['false', 'true', '', 0, 1, null, undefined, {}, []])(
    'rejects %p as a nested bool',
    value => {
      const data = makeExample(network, 'bool[1][]', [[value]])
      expect(() => prepareTypedData(network, data)).toThrow(
        'message.value[0][0] must be a boolean',
      )
    },
  )
})

describe('typed data projection and declarations', () => {
  test('requires CFX Base32 addresses to match the supplied network', () => {
    const hexAddress = '0x8111111111111111111111111111111111111111'
    const testnetAddress = encode(hexAddress, 1)
    const data = {
      types: {
        CIP23Domain: [{name: 'verifyingContract', type: 'address'}],
        Message: [{name: 'wallet', type: 'address'}],
      },
      primaryType: 'Message',
      domain: {verifyingContract: testnetAddress},
      message: {wallet: testnetAddress},
    }

    expect(() => prepareTypedData('cfx', data, {netId: 1029})).toThrow(
      'domain.verifyingContract',
    )
    expect(
      prepareTypedData('cfx', data, {
        netId: 1,
        preserveAddressFormat: true,
      }),
    ).toStrictEqual(data)
  })

  test('rejects invalid CFX netId options before checking addresses', () => {
    const address = encode('0x8111111111111111111111111111111111111111', 1)
    const data = makeExample('cfx', 'address', address)
    for (const netId of [
      '1',
      'contract',
      null,
      1.5,
      Number.MAX_SAFE_INTEGER + 1,
    ]) {
      expect(() => prepareTypedData('cfx', data, {netId})).toThrow(
        'netId must be a safe integer',
      )
    }
  })

  test('validates primitive values in the domain and message', () => {
    const data = makePreferences(false)
    data.message.label = false
    expect(() => prepareTypedData('eth', data)).toThrow(
      'message.label must be a string',
    )
    data.message.label = 'false'
    data.domain.name = 1
    expect(() => prepareTypedData('eth', data)).toThrow(
      'domain.name must be a string',
    )
    data.domain.name = 'Example'
    data.types.Preferences.push({name: 'wallet', type: 'address'})
    for (const address of [1, 'abc', '0x', '0xgg', '0x' + 'f'.repeat(41)]) {
      data.domain.verifyingContract = address
      expect(() => prepareTypedData('eth', data)).toThrow(
        /domain\.verifyingContract/,
      )
      data.domain.verifyingContract =
        '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
      data.message.wallet = address
      expect(() => prepareTypedData('eth', data)).toThrow('message.wallet')
    }
  })

  test('validates CFX addresses, strings and fixed array lengths', () => {
    const address = '0x8111111111111111111111111111111111111111'
    const base32 = encode(address, 1)
    const data = {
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
    }

    for (const value of ['0x1', base32.slice(0, -1), 1]) {
      data.message.members[0].wallet = value
      expect(() => prepareTypedData('cfx', data)).toThrow(
        'message.members[0].wallet must be a 20-byte hex or Base32 address',
      )
    }

    data.message.members[0].wallet = address
    data.message.members[0].label = false
    expect(() => prepareTypedData('cfx', data)).toThrow(
      'message.members[0].label must be a string',
    )

    data.message.members[0].label = 'false'
    data.message.members[0].flags.pop()
    expect(() => prepareTypedData('cfx', data)).toThrow(
      'message.members[0].flags must contain 2 items',
    )
  })

  test('checks booleans in the signed domain', () => {
    const data = makePreferences(true)
    data.types.EIP712Domain.push({name: 'enabled', type: 'bool'})
    data.domain.enabled = 'false'
    expect(() => prepareTypedData('eth', data)).toThrow(
      'domain.enabled must be a boolean',
    )
  })

  test.each(['bool', 'uint256', 'string', 'address[]', 'ContractRef'])(
    'rejects a domain verifyingContract declared as %s',
    type => {
      const data = makePreferences(true)
      data.types.EIP712Domain = [{name: 'verifyingContract', type}]
      data.types.ContractRef = [{name: 'label', type: 'string'}]
      data.domain = {verifyingContract: 'Example'}
      expect(() => prepareTypedData('eth', data)).toThrow(
        'domain.verifyingContract must be declared as address',
      )
    },
  )

  test('allows a message field named verifyingContract with its own type', () => {
    const data = makePreferences(true)
    data.types.Preferences.push({name: 'verifyingContract', type: 'bool'})
    data.message.verifyingContract = false
    expect(prepareTypedData('eth', data)).toStrictEqual(data)
  })

  test('preserves explicit nulls and validates missing required fields', () => {
    const data = makePreferences(false)
    data.types.Preferences.push({name: 'next', type: 'Preferences'})
    data.message.next = null
    expect(prepareTypedData('eth', data).message).toStrictEqual(data.message)
    delete data.message.enabled
    expect(() => prepareTypedData('eth', data)).toThrow('message.enabled')
  })

  test('keeps an omitted struct from resolving to an inherited property', () => {
    const data = makePreferences(false)
    data.types.Preferences.push({name: 'constructor', type: 'Preferences'})
    const {message} = prepareTypedData('eth', data)
    expect(Object.keys(message)).toEqual(Object.keys(data.message))
    expect(message.constructor).toBeUndefined()
  })

  test('requires an object message for domain-only EIP-712 data', () => {
    const data = {
      types: {EIP712Domain: [{name: 'name', type: 'string'}]},
      primaryType: 'EIP712Domain',
      domain: {name: 'Example'},
      message: {},
    }

    for (const message of [undefined, null, [], 0, 'text']) {
      expect(() => prepareTypedData('eth', {...data, message})).toThrow(
        'message must be a struct',
      )
    }
  })

  test('limits nested values while allowing recursive types to terminate', () => {
    const data = makePreferences(true)
    data.types.Preferences.push({name: 'next', type: 'Preferences'})
    data.message.next = null
    for (let depth = 1; depth < 100; depth++) {
      data.message = {...data.message, next: data.message}
    }
    expect(prepareTypedData('eth', data)).toEqual(data)
    data.message = {...data.message, next: data.message}
    expect(() => prepareTypedData('eth', data)).toThrow('nested too deeply')
  })

  test('walks nested structs and fixed and dynamic arrays in declaration order', () => {
    const data = makePreferences(false)
    data.types.Group = [
      {name: 'members', type: 'Preferences[]'},
      {name: 'flags', type: 'bool[2][]'},
    ]
    data.primaryType = 'Group'
    const member = {...data.message, extra: 'ignored'}
    data.message = {flags: [[false, true]], members: [member]}
    const reviewed = prepareTypedData('eth', data)
    expect(Object.keys(reviewed.message)).toEqual(['members', 'flags'])
    expect(reviewed.message.members).toEqual([makePreferences(false).message])

    member.enabled = 'false'
    expect(() => prepareTypedData('eth', data)).toThrow(
      'message.members[0].enabled',
    )
    member.enabled = true
    data.message.flags[0][1] = 'false'
    expect(() => prepareTypedData('eth', data)).toThrow('message.flags[0][1]')
    data.message.flags[0] = [false]
    expect(() => prepareTypedData('eth', data)).toThrow(
      'message.flags[0] must contain 2 items',
    )
  })

  test('rejects null and undefined typed data values', () => {
    for (const value of [null, undefined]) {
      expect(() => prepareTypedData('eth', value)).toThrow(
        'Typed data must be an object',
      )
    }
  })

  test('rejects empty and ambiguous struct definitions', () => {
    const data = makePreferences(true)
    data.types[''] = [{name: 'label', type: 'string'}]
    expect(() => prepareTypedData('eth', data)).toThrow('Invalid struct name')

    const duplicate = makePreferences(true)
    duplicate.types.Preferences.push({name: 'enabled', type: 'string'})
    expect(() => prepareTypedData('eth', duplicate)).toThrow(/Invalid fields/)

    const atomicName = makePreferences(true)
    atomicName.types.bool = [{name: 'value', type: 'string'}]
    expect(() => prepareTypedData('eth', atomicName)).toThrow(
      'Invalid struct name bool',
    )
  })

  test('keeps omitted CIP-23 fields out of the domain and nested messages', () => {
    const data = makeExample('cfx', 'Member[]', [
      {wallet: '0x8111111111111111111111111111111111111111', label: 'false'},
    ])
    data.types = {
      CIP23Domain: [
        {name: 'verifyingContract', type: 'address'},
        {name: 'chainId', type: 'uint256'},
      ],
      Member: [
        {name: 'wallet', type: 'address'},
        {name: 'label', type: 'string'},
        {name: 'count', type: 'uint256'},
      ],
      Example: [{name: 'value', type: 'Member[]'}],
    }
    data.domain = {
      verifyingContract: '0x8111111111111111111111111111111111111111',
    }
    expect(prepareTypedData('cfx', data)).toStrictEqual(data)
  })

  test.each([
    ['name', 'string'],
    ['verifyingContract', 'address'],
  ])('allows an omitted CIP-23 domain.%s but rejects null', (name, type) => {
    const data = makeExample('cfx', 'bool', false)
    data.types.CIP23Domain = [{name, type}]
    data.domain = {}
    expect(prepareTypedData('cfx', data)).toStrictEqual(data)
    data.domain[name] = null
    expect(() => prepareTypedData('cfx', data)).toThrow(
      `domain.${name} must not be null`,
    )
  })

  test('preserves omitted and null CIP-23 message fields', () => {
    const data = {
      types: {
        CIP23Domain: [{name: 'version', type: 'string'}],
        Message: [
          {name: 'enabled', type: 'bool'},
          {name: 'wallets', type: 'address[]'},
          {name: 'salt', type: 'bytes32'},
          {name: 'label', type: 'string'},
          {name: 'wallet', type: 'address'},
          {name: 'flags', type: 'bool[2]'},
          {name: 'payload', type: 'bytes32[]'},
          {name: 'nested', type: 'Nested'},
        ],
        Nested: [{name: 'value', type: 'uint256'}],
      },
      primaryType: 'Message',
      domain: {},
      message: {},
    }

    expect(prepareTypedData('cfx', data)).toStrictEqual(data)

    const withNulls = {
      ...data,
      message: {
        enabled: null,
        wallets: null,
        salt: null,
        label: null,
        wallet: null,
        flags: null,
        payload: null,
        nested: null,
      },
    }
    expect(prepareTypedData('cfx', withNulls)).toStrictEqual(withNulls)
  })
})
