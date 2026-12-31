import {decode, validateBase32Address} from '@fluent-wallet/base32-address'
import {
  isArray,
  isBoolean,
  isNil,
  isPlainObject,
  isString,
  isUndefined,
} from '@fluent-wallet/checks'
import {isHexString, toUnsignedBN} from '@fluent-wallet/utils'

// Both software encoders stop reading type dependencies at non-word characters.
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/
const ARRAY_SUFFIX = /\[(\d*)\]$/
const FIELD_TYPE = /^([^[\]]+)(?:\[\d*\])*$/
const ATOMIC_TYPE = /^(?:address|bool|string|bytes\d*|u?int\d*)$/
const MAX_DEPTH = 100

const PRIMITIVE_TYPES = new Set(['address', 'bool', 'string', 'bytes'])
for (let size = 1; size <= 32; size++) {
  PRIMITIVE_TYPES.add(`uint${size * 8}`)
  PRIMITIVE_TYPES.add(`int${size * 8}`)
  PRIMITIVE_TYPES.add(`bytes${size}`)
}

const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object, key)

export function getDomainType(type) {
  if (type === 'eth') return 'EIP712Domain'
  if (type === 'cfx') return 'CIP23Domain'
  throw new Error(`Invalid type ${type}`)
}

function checkDomainField(network, {name, type}) {
  if ((name === 'name' || name === 'version') && type !== 'string') {
    throw new Error(`domain.${name} must be declared as string`)
  }
  if (name === 'chainId' && type !== 'uint256') {
    throw new Error('domain.chainId must be declared as uint256')
  }
  if (network === 'eth' && name === 'verifyingContract' && type !== 'address') {
    throw new Error('domain.verifyingContract must be declared as address')
  }
}

function projectAddress(value, path, {isCfx, preserveAddressFormat, netId}) {
  if (isHexString(value, 20)) return value
  if (!isCfx) {
    if (path === 'domain.verifyingContract') {
      throw new Error(`${path} must be a 20-byte hex address`)
    }
    if (!isHexString(value) || value === '0x' || value.length > 42) {
      throw new Error(`${path} must be a hex address of up to 20 bytes`)
    }
    // Permit lookups and Ledger need the same 20 bytes the EIP-712 encoder signs.
    return `0x${value.slice(2).padStart(40, '0')}`
  }
  if (!isString(value) || !validateBase32Address(value, netId)) {
    throw new Error(`${path} must be a 20-byte hex or Base32 address`)
  }
  // CIP-23 domain encoding and Ledger both require the 20 address bytes.
  return preserveAddressFormat ? value : decode(value).hexAddress
}

function checkInteger(type, value, path) {
  const signed = type.startsWith('int')
  const decimal = signed ? /^-?\d+$/ : /^\d+$/
  const validString =
    isString(value) &&
    (decimal.test(value) || (value.length > 2 && isHexString(value)))
  if (!Number.isSafeInteger(value) && !validString) {
    throw new Error(
      `${path} must be a safe integer or an integer string for ${type}`,
    )
  }

  const bits = Number(type.slice(signed ? 3 : 4))
  const limit = toUnsignedBN(1).ushln(signed ? bits - 1 : bits)
  const text = String(value)
  const negative = text.startsWith('-')
  const magnitude = toUnsignedBN(negative ? text.slice(1) : value)
  // Only the negative end of a signed range includes the limit.
  const inRange = negative
    ? signed && magnitude.lte(limit)
    : magnitude.lt(limit)
  if (!inRange) {
    throw new Error(`${path} is out of range for ${type}`)
  }
}

function checkBytes(type, value, path) {
  if (type === 'bytes') {
    if (isHexString(value) && value.length % 2 === 0) return
    throw new Error(
      `${path} must be an even-length 0x-prefixed hex string for ${type}`,
    )
  }
  const size = Number(type.slice(5))
  if (!isHexString(value, size)) {
    throw new Error(
      `${path} must be a ${size}-byte 0x-prefixed hex string for ${type}`,
    )
  }
}

function checkPrimitive(type, value, path, context) {
  if (type === 'bool' && !isBoolean(value)) {
    throw new Error(`${path} must be a boolean (bool)`)
  }
  if (type === 'string' && !isString(value)) {
    throw new Error(`${path} must be a string`)
  }
  if (type === 'address') return projectAddress(value, path, context)
  if (isUndefined(value)) {
    throw new Error(`Missing field ${path}`)
  }
  if (type.startsWith('uint') || type.startsWith('int')) {
    checkInteger(type, value, path)
  }
  if (type.startsWith('bytes')) checkBytes(type, value, path)
  return value
}

// Traverse values so recursive V4 structs can end in a missing or null member.
// Ledger reads each struct's fields directly, including inside arrays.
function projectValue(context, type, value, path, depth) {
  if (depth > MAX_DEPTH) throw new Error('Typed data is nested too deeply')

  const array = ARRAY_SUFFIX.exec(type)
  if (array) {
    if (!isArray(value)) throw new Error(`${path} must be an array`)
    if (array[1] && value.length !== Number(array[1])) {
      throw new Error(`${path} must contain ${array[1]} items`)
    }
    const itemType = type.slice(0, array.index)
    return value.map((item, index) =>
      projectValue(context, itemType, item, `${path}[${index}]`, depth + 1),
    )
  }

  const {types} = context
  if (!hasOwn(types, type)) return checkPrimitive(type, value, path, context)
  if (depth > 0 && isNil(value) && !context.forLedger) return value
  if (!isPlainObject(value)) throw new Error(`${path} must be a struct`)

  const fields = types[type]
  // Encoders read by name. An omitted field like "constructor" must stay absent.
  const projected = fields.some(({name}) => hasOwn(Object.prototype, name))
    ? Object.create(null)
    : {}
  for (const {name, type: fieldType} of fields) {
    const present = hasOwn(value, name)
    const fieldValue = present ? value[name] : undefined
    if (context.isCfx && isNil(fieldValue)) {
      if (path === 'domain' && fieldValue === null) {
        throw new Error(`domain.${name} must not be null`)
      }
      // Only the software CIP-23 encoder supplies a zero word for absent fields.
      if (context.forLedger) {
        throw new Error(`Ledger requires a value for ${path}.${name}`)
      }
      if (present) projected[name] = fieldValue
      continue
    }
    const field = projectValue(
      context,
      fieldType,
      fieldValue,
      `${path}.${name}`,
      depth + 1,
    )
    if (present) projected[name] = field
  }
  return projected
}

/**
 * Build the same declared fields for review, software signing and Ledger.
 * Never coerce a JSON value to repair a mismatch with the signed type.
 */
export function prepareTypedData(
  type,
  typedData,
  {preserveAddressFormat = false, netId, forLedger = false} = {},
) {
  if (!isPlainObject(typedData)) throw new Error('Typed data must be an object')
  const {types, primaryType, domain, message} = typedData
  const domainType = getDomainType(type)
  if (type === 'cfx' && netId !== undefined && !Number.isSafeInteger(netId)) {
    throw new Error('netId must be a safe integer')
  }
  if (!isPlainObject(types) || !hasOwn(types, domainType)) {
    throw new Error(`Missing ${domainType} definition`)
  }
  if (!isString(primaryType) || !hasOwn(types, primaryType)) {
    throw new Error('Missing primary type definition')
  }
  for (const [name, fields] of Object.entries(types)) {
    if (
      !IDENTIFIER.test(name) ||
      name === '__proto__' ||
      ATOMIC_TYPE.test(name)
    ) {
      throw new Error(`Invalid struct name ${name || '""'}`)
    }
    if (!isArray(fields)) throw new Error(`Invalid fields for ${name}`)
    const names = new Set()
    for (const field of fields) {
      if (
        !isString(field?.name) ||
        !isString(field.type) ||
        names.has(field.name)
      ) {
        throw new Error(`Invalid fields for ${name}`)
      }
      if (!IDENTIFIER.test(field.name)) {
        throw new Error(`Invalid field name in ${name}`)
      }
      // Validate the declaration even when an array has no elements to visit.
      const baseType = FIELD_TYPE.exec(field.type)?.[1]
      if (
        !baseType ||
        (!PRIMITIVE_TYPES.has(baseType) && !hasOwn(types, baseType))
      ) {
        throw new Error(`Invalid type ${field.type} for ${name}.${field.name}`)
      }
      if (name === domainType) checkDomainField(type, field)
      names.add(field.name)
    }
  }

  const context = {
    types,
    isCfx: type === 'cfx',
    forLedger,
    preserveAddressFormat,
    netId,
  }
  // eth-sig-util omits the message hash when the domain is the primary type.
  const domainOnly = type === 'eth' && primaryType === domainType
  if (domainOnly && !isPlainObject(message)) {
    throw new Error('message must be a struct')
  }

  return {
    types,
    primaryType,
    domain: projectValue(context, domainType, domain, 'domain', 0),
    message: domainOnly
      ? {}
      : projectValue(context, primaryType, message, 'message', 0),
  }
}
