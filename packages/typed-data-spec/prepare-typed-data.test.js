import {describe, expect, test} from 'vitest'
import {encode} from '@fluent-wallet/base32-address'
import {prepareTypedData} from './index.js'

const example = (type, value) => ({
  types: {
    EIP712Domain: [{name: 'chainId', type: 'uint256'}],
    Example: [{name: 'value', type}],
  },
  primaryType: 'Example',
  domain: {chainId: 1},
  message: {value},
})

describe('typed data values', () => {
  test.each([
    ['uint8', 255],
    ['int8', -128],
    ['uint256', '0x' + 'ff'.repeat(32)],
    ['bytes2', '0xabcd'],
  ])('preserves valid %s value', (type, value) => {
    expect(prepareTypedData('eth', example(type, value)).message.value).toBe(
      value,
    )
  })

  test.each([
    ['uint8', -1, 'out of range'],
    ['int8', 128, 'out of range'],
    ['uint256', Number.MAX_SAFE_INTEGER + 1, 'safe integer'],
    ['uint256', '1e18', 'integer string'],
    ['string', false, 'must be a string'],
    ['bool', 'false', 'must be a boolean'],
    ['bytes', '0xf', 'even-length'],
    ['bytes2', '0xab', '2-byte'],
    ['address', '0x', 'hex address'],
    ['uint256', undefined, 'Missing field message.value'],
  ])('rejects invalid %s value %p', (type, value, reason) => {
    expect(() => prepareTypedData('eth', example(type, value))).toThrow(reason)
  })

  test('projects nested fields in declaration order and validates arrays', () => {
    const member = {extra: true, flags: [false, true], label: ''}
    const data = example('Member[]', [member])
    data.types.Member = [
      {name: 'label', type: 'string'},
      {name: 'flags', type: 'bool[2]'},
    ]
    const [reviewed] = prepareTypedData('eth', data).message.value
    expect(Object.keys(reviewed)).toEqual(['label', 'flags'])

    member.flags[1] = 'false'
    expect(() => prepareTypedData('eth', data)).toThrow(
      'message.value[0].flags[1]',
    )
    member.flags.pop()
    expect(() => prepareTypedData('eth', data)).toThrow(
      'message.value[0].flags must contain 2 items',
    )
  })

  test('enforces recursion depth limit', () => {
    const data = example('Example', null)
    for (let depth = 1; depth < 100; depth++) {
      data.message = {value: data.message}
    }
    expect(prepareTypedData('eth', data)).toEqual(data)
    data.message = {value: data.message}
    expect(() => prepareTypedData('eth', data)).toThrow('nested too deeply')
  })
})

describe('typed data declarations', () => {
  test.each(['uint0', 'Unknown'])(
    'rejects invalid type %s even in an empty array',
    type => {
      expect(() => prepareTypedData('eth', example(`${type}[]`, []))).toThrow(
        `Invalid type ${type}[]`,
      )
    },
  )

  test('rejects invalid struct names and invalid or duplicate fields', () => {
    for (const name of ['bad-name', 'bool']) {
      const data = example('string', 'value')
      data.types[name] = []
      expect(() => prepareTypedData('eth', data)).toThrow('Invalid struct name')
    }
    for (const [name, reason] of [
      ['2value', 'Invalid field name'],
      ['value', 'Invalid fields'],
    ]) {
      const data = example('bool', true)
      data.types.Example.push({name, type: 'string'})
      expect(() => prepareTypedData('eth', data)).toThrow(reason)
    }
  })

  test.each([
    ['name', 'bool', 'string'],
    ['chainId', 'string', 'uint256'],
    ['verifyingContract', 'string', 'address'],
  ])(
    'requires standard declared type for domain.%s',
    (name, type, expected) => {
      const data = example('bool', true)
      data.types.EIP712Domain = [{name, type}]
      expect(() => prepareTypedData('eth', data)).toThrow(
        `domain.${name} must be declared as ${expected}`,
      )
    },
  )
})

describe('typed data addresses', () => {
  test('requires 20-byte Ethereum verifyingContract and pads short message addresses', () => {
    const data = example('address', '0x1')
    data.types.EIP712Domain.push({name: 'verifyingContract', type: 'address'})
    data.domain.verifyingContract = '0x1'
    expect(() => prepareTypedData('eth', data)).toThrow(
      'domain.verifyingContract',
    )
    data.domain.verifyingContract = '0x' + 'ab'.repeat(20)
    expect(prepareTypedData('eth', data).message.value).toBe(
      '0x' + '1'.padStart(40, '0'),
    )
    expect(data.message.value).toBe('0x1')
  })

  test('validates CFX Base32 network and null/omitted field rules', () => {
    const hex = '0x8111111111111111111111111111111111111111'
    const address = encode(hex, 1)
    const data = {
      types: {
        CIP23Domain: [{name: 'verifyingContract', type: 'address'}],
        Mail: [
          {name: 'to', type: 'address'},
          {name: 'label', type: 'string'},
        ],
      },
      primaryType: 'Mail',
      domain: {verifyingContract: address},
      message: {to: null},
    }
    expect(
      prepareTypedData('cfx', data, {netId: 1, preserveAddressFormat: true}),
    ).toStrictEqual(data)
    expect(
      prepareTypedData('cfx', data, {netId: 1}).domain.verifyingContract,
    ).toBe(hex)
    expect(() => prepareTypedData('cfx', data, {netId: 1029})).toThrow(
      'domain.verifyingContract',
    )
    data.domain.verifyingContract = null
    expect(() => prepareTypedData('cfx', data)).toThrow(
      'domain.verifyingContract must not be null',
    )
  })
})
