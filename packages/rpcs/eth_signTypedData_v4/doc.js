export default {
  metadata: {
    provider: true,
  },
  en: `Ask the user to sign EIP-712 typed data and return the signature on approval.

Pass \`[address, JSON.stringify(typedData)]\` using the signing account’s hex address. Include \`types\`, \`primaryType\`, \`domain\`, and \`message\` in \`typedData\`. Define \`EIP712Domain\` and the primary type in \`types\`.

Fluent checks any supplied \`domain.chainId\` against the active network. To include it in the signature, declare \`chainId\` as \`uint256\` in \`EIP712Domain\` and supply its value. If you declare \`verifyingContract\`, use type \`address\` and a 20-byte hex address.

Only declared fields contribute to the signature. Match their types throughout nested structs and arrays. For a \`bool\` field such as \`allowed\`, send \`true\` or \`false\`. Fluent rejects the strings \`"true"\` and \`"false"\` for that field. Pass large integers as decimal or \`0x\`-prefixed hex strings.

When \`primaryType\` is \`EIP712Domain\`, software accounts sign only the domain. Ledger accounts require a separate message type and complete struct values.

Fluent returns \`-32602\` (invalid params) before requesting approval if the typed data fails validation.`,
}
