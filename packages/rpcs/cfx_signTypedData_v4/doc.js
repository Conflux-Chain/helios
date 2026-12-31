export default {
  metadata: {
    provider: true,
  },
  en: `Ask the user to sign CIP-23 typed data and return the signature on approval.

Pass \`[address, JSON.stringify(typedData)]\` using the signing account’s Base32 address. Include \`types\`, \`primaryType\`, \`domain\`, and \`message\` in \`typedData\`. Define \`CIP23Domain\` and the primary type in \`types\`.

Declare \`chainId\` as \`uint256\` in \`types.CIP23Domain\` and set \`domain.chainId\` to the active network’s chain ID. For fields of type \`address\`, use a Base32 address for that network or a 20-byte hex address.

Only declared fields contribute to the signature. Match their types throughout nested structs and arrays. Use JSON booleans (\`true\` or \`false\`) for \`bool\` fields. Fluent rejects the strings \`"true"\` and \`"false"\` for those fields. Pass large integers as decimal or \`0x\`-prefixed hex strings.

Ledger accounts require a value for every declared field, including fields in nested structs.

Fluent returns \`-32602\` (invalid params) before requesting approval if the typed data fails validation.`,
}
