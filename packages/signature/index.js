import {
  addHexPrefix,
  stripHexPrefix,
  prepareEip7702AuthorizationRequests,
  toBuffer,
  toHexQuantity,
} from '@fluent-wallet/utils'
import {encode as encodeCfxAddress} from '@fluent-wallet/base32-address'
import {prepareTypedData} from '@fluent-wallet/typed-data-spec'
import {Mainnet, Hardfork, createCustomCommon} from '@ethereumjs/common'
import {hashMessage as ethHashPersonalMessage} from '@ethersproject/hash'
import {
  bytesToHex,
  eoaCode7702AuthorizationHashedMessageToSign,
  hexToBytes,
} from '@ethereumjs/util'
import {createTx, createTxFromRLP} from '@ethereumjs/tx'
import {recoverPublicKey as ethRecoverPublicKey} from '@ethersproject/signing-key'
import {signDigest} from './sign-digest.js'
import {
  Transaction as CfxTransaction,
  PersonalMessage as CfxPersonalMessage,
  Message as CfxMessage,
  sign as cfxSDKSign,
} from 'js-conflux-sdk'
import {joinSignature} from '@ethersproject/bytes'
import {
  // Wallet as EthWallet,
  verifyMessage as verifyEthPersonalSign,
} from '@ethersproject/wallet'
import {
  recoverAddress as recoverEthAddress,
  computeAddress as ethComputeAddress,
  serialize as serializeETHTransaction,
} from '@ethersproject/transactions'
import {getMessage as cip23GetMessage, getStructHash} from 'cip-23'
import {keccak256} from '@ethersproject/keccak256'
import ethSigUtil from 'eth-sig-util'

export {prepareEip7702AuthorizationRequests, signDigest}

export const hashPersonalMessage = (type, message) =>
  type === 'cfx'
    ? CfxPersonalMessage.personalHash(message)
    : ethHashPersonalMessage(message)

export async function personalSign(type, privateKey, message) {
  return type === 'cfx'
    ? CfxPersonalMessage.sign(addHexPrefix(privateKey), message)
    : (await import('eth-sig-util')).default.personalSign(
        toBuffer(addHexPrefix(privateKey)),
        {
          data: message,
        },
      )
}

export function recoverPersonalSignature(type, signature, message, netId) {
  if (type === 'cfx') {
    const pub = CfxPersonalMessage.recover(signature, message)
    const addr = cfxSDKSign.publicKeyToAddress(toBuffer(pub))
    return encodeCfxAddress(addr, netId)
  }

  return verifyEthPersonalSign(message, signature)
}

export function hashTypedData(type, typedData, options) {
  const data = options?.forLedger
    ? assertLedgerTypedDataSupported(type, typedData, options)
    : prepareTypedData(type, typedData, options)
  if (type === 'cfx') {
    return keccak256(cip23GetMessage(data, false, 'CIP23Domain'))
  }

  return addHexPrefix(
    ethSigUtil.TypedDataUtils.sign(data, true).toString('hex'),
  )
}

// v4
export async function signTypedData_v4(type, privateKey, typedData, options) {
  const digest = hashTypedData(type, typedData, options)
  if (type === 'cfx') {
    return CfxMessage.sign(addHexPrefix(privateKey), digest)
  }

  const signature = signDigest(addHexPrefix(privateKey), digest)
  return joinSignature(signature)
}

/**
 * For CFX, netId sets the network prefix of the recovered address.
 * Pass options.netId to validate Base32 addresses in the input typed data.
 */
export async function recoverTypedSignature_v4(
  type,
  signature,
  typedData,
  netId,
  options,
) {
  const digest = hashTypedData(type, typedData, options)
  if (type === 'cfx') {
    return encodeCfxAddress(
      cfxSDKSign.publicKeyToAddress(
        toBuffer(CfxMessage.recover(signature, digest)),
      ),
      netId,
    )
  }

  const pub = ethRecoverPublicKey(digest, signature)
  return ethComputeAddress(pub)
}

// Return the validated projection so preflight and device encoding use the same fields.
export function assertLedgerTypedDataSupported(type, typedData, options) {
  const data = prepareTypedData(type, typedData, {...options, forLedger: true})
  // Ledger's typed data APIs require a message hash in addition to the domain.
  if (type === 'eth' && data.primaryType === 'EIP712Domain') {
    throw new Error(
      'Domain-only EIP-712 signing is currently unsupported for Ledger accounts',
    )
  }
  return data
}

export async function getLedgerTypedDataPayload(type, typedData, options) {
  const data = assertLedgerTypedDataSupported(type, typedData, options)
  if (type === 'eth') {
    const {TypedDataUtils} = ethSigUtil
    const sanitized = TypedDataUtils.sanitizeData(data)
    const domainHash = TypedDataUtils.hashStruct(
      'EIP712Domain',
      sanitized.domain,
      sanitized.types,
      true,
    )
    const messageHash = TypedDataUtils.hashStruct(
      sanitized.primaryType,
      sanitized.message,
      sanitized.types,
      true,
    )
    return {
      typedDataJSON: sanitized,
      domainHashHex: stripHexPrefix(domainHash.toString('hex')),
      messageHashHex: stripHexPrefix(messageHash.toString('hex')),
    }
  }

  const domainHash = getStructHash(data, 'CIP23Domain', data.domain)
  const messageHash = getStructHash(data, data.primaryType, data.message)
  return {
    typedDataJSON: data,
    domainHashHex: stripHexPrefix(domainHash.toString('hex')),
    messageHashHex: stripHexPrefix(messageHash.toString('hex')),
  }
}

export const ethEcdsaSign = (hash, pk) =>
  signDigest(addHexPrefix(pk), addHexPrefix(hash))
export const cfxEcdsaSign = (hash, pk) =>
  CfxMessage.sign(toBuffer(addHexPrefix(pk)), toBuffer(hash))

export const ecdsaSign = (type, hash, privateKey) =>
  type === 'cfx'
    ? cfxEcdsaSign(hash, privateKey)
    : ethEcdsaSign(hash, privateKey)

export const ethEcdsaRecover = (hash, signature) =>
  ethRecoverPublicKey(addHexPrefix(hash), signature)
export const cfxEcdsaRecover = (hash, signature, netId) =>
  encodeCfxAddress(
    cfxSDKSign.publicKeyToAddress(
      toBuffer(CfxMessage.recover(hash, signature)),
    ),
    netId,
  )

export const ecdsaRecover = (type, hash, sig, netId) =>
  type === 'cfx'
    ? cfxEcdsaRecover(hash, sig, netId)
    : ethEcdsaRecover(hash, sig)

// https://github.com/ethereum/EIPs/blob/master/EIPS/eip-7702.md#behavior
export const hashEip7702Authorization = ({chainId, contractAddress, nonce}) => {
  return bytesToHex(
    eoaCode7702AuthorizationHashedMessageToSign({
      chainId: toHexQuantity(chainId),
      address: addHexPrefix(contractAddress).toLowerCase(),
      nonce: toHexQuantity(nonce),
    }),
  )
}

export const signEip7702Authorization = (authorization, privateKey) => {
  const authorizationHash = hashEip7702Authorization(authorization)
  const signature = signDigest(addHexPrefix(privateKey), authorizationHash)

  return {
    r: signature.r.toLowerCase(),
    s: signature.s.toLowerCase(),
    yParity: `0x${signature.recoveryParam}`,
  }
}

export const signEip7702AuthorizationList = (authorizationList, privateKey) => {
  return authorizationList.map(authorization => {
    const signature = signEip7702Authorization(
      {
        chainId: authorization.chainId,
        contractAddress: authorization.address,
        nonce: authorization.nonce,
      },
      privateKey,
    )
    return {
      ...authorization,
      chainId: toHexQuantity(authorization.chainId),
      nonce: toHexQuantity(authorization.nonce),
      yParity: toHexQuantity(signature.yParity),
      r: toHexQuantity(signature.r),
      s: toHexQuantity(signature.s),
    }
  })
}

export const ethSignEip7702Transaction = (tx, privateKey) => {
  const unsignedTransaction = createEip7702Transaction(tx)
  const signedTransaction = unsignedTransaction.sign(
    hexToBytes(addHexPrefix(privateKey)),
  )

  return addHexPrefix(bytesToHex(signedTransaction.serialize()))
}

export const ethEncodeEip7702Transaction = tx => {
  return addHexPrefix(
    bytesToHex(createEip7702Transaction(tx).getMessageToSign()),
  )
}

export const cfxSignTransaction = (tx, pk, netId) => {
  const transaction = new CfxTransaction(tx)
  return transaction.sign(pk, netId).serialize()
}

/**
 * Decodes a signed raw Ethereum transaction.
 *
 * @param {string} rawTx
 * @param {string} chainId
 * @returns {Object} Decoded transaction.
 */
export const decodeEthRawTransaction = (rawTx, chainId) => {
  const common = createCustomCommon({chainId}, Mainnet, {
    hardfork: Hardfork.Prague,
    eips: [7702],
  })
  const transaction = createTxFromRLP(hexToBytes(rawTx), {common})

  return {
    ...transaction.toJSON(),
    from: transaction.getSenderAddress().toString(),
  }
}

export const ethSignTransaction = (tx, pk) => {
  pk = addHexPrefix(pk)
  const signature = signDigest(pk, keccak256(serializeETHTransaction(tx)))
  return serializeETHTransaction(tx, signature)
}

export const cfxRecoverTransactionToAddress = (tx, {r, s, v}, netId) => {
  const transaction = new CfxTransaction({
    ...tx,
    r: addHexPrefix(r),
    s: addHexPrefix(s),
    v: addHexPrefix(v),
  })

  let pub = transaction.recover()

  return encodeCfxAddress(
    '0x' + cfxSDKSign.publicKeyToAddress(toBuffer(pub)).toString('hex'),
    netId,
  )
}

export const ethRecoverTransactionToAddress = (tx, {r, s, v}) => {
  const addr = recoverEthAddress(keccak256(serializeETHTransaction(tx)), {
    r: addHexPrefix(r),
    s: addHexPrefix(s),
    v: addHexPrefix(v),
  })
  return addr
}

export const cfxEncodeTx = (tx, shouldStripHexPrefix = false) => {
  const transaction = new CfxTransaction(tx)
  const encoded = transaction.encode(false).toString('hex')
  if (shouldStripHexPrefix) return encoded
  return `0x${encoded}`
}

export const ethEncodeTx = (tx, shouldStripHexPrefix = false) => {
  tx = serializeETHTransaction(tx)
  if (shouldStripHexPrefix) return stripHexPrefix(tx)
  return tx
}

export const cfxJoinTransactionAndSignature = ({tx, signature: [r, s, v]}) => {
  const transaction = new CfxTransaction({
    ...tx,
    r: addHexPrefix(r),
    s: addHexPrefix(s),
    v: addHexPrefix(v),
  })
  return transaction.serialize()
}

export const ethJoinTransactionAndSignature = ({tx, signature: [r, s, v]}) => {
  return serializeETHTransaction(
    tx,
    joinSignature({r: addHexPrefix(r), s: addHexPrefix(s), v: addHexPrefix(v)}),
  )
}

export const getTxHashFromRawTx = txhash => {
  return keccak256(txhash)
}

function createEip7702Transaction(tx) {
  const {gas, gasLimit, ...restTx} = tx
  const common = createCustomCommon(
    {chainId: parseInt(tx.chainId, 16)},
    Mainnet,
    {
      hardfork: Hardfork.Prague,
      eips: [7702],
    },
  )

  return createTx(
    {
      ...restTx,
      gasLimit: gasLimit ?? gas,
      type: 4,
    },
    {common},
  )
}
