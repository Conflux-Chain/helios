import {or, optParam, enums, map, truep, booleanp} from '@fluent-wallet/spec'

export const NAME = 'wallet_refetchBalance'

export const schemas = {
  input: [
    or,
    optParam,
    [
      map,
      {closed: true},
      [
        'type',
        {
          optional: true,
          doc: 'all for fetch balance all accounts rather than selected account',
        },
        [enums, 'all'],
      ],
      [
        'nativeOnly',
        {optional: true, doc: 'Refresh native balances without token queries'},
        booleanp,
      ],
      [
        'strict',
        {
          optional: true,
          doc: 'During fallback, save successful balances and retain cached balances for failed tokens. If any native balance call fails or all calls fail, reject the refresh before writing balances.',
        },
        booleanp,
      ],
      [
        'allNetwork',
        {optional: true, doc: 'true to refetch balance of all network'},
        truep,
      ],
    ],
  ],
}

export const permissions = {
  external: ['popup'],
  locked: true,
  methods: ['wallet_getBalance'],
  db: ['getSingleCallBalanceParams', 'upsertBalances'],
}

export const main = async ({
  db: {getSingleCallBalanceParams, upsertBalances},
  params,
  rpcs: {wallet_getBalance},
  network,
}) => {
  const refetchBalanceParams = getSingleCallBalanceParams({
    type: params?.type,
    allNetwork: Boolean(params?.allNetwork),
    networkId: network.eid,
    nativeOnly: params?.nativeOnly === true,
  })

  const promises = refetchBalanceParams.map(([, [users, tokens, network]]) =>
    wallet_getBalance(
      {
        network,
        networkName: network.name,
        errorFallThrough: true,
        strictBalance: Boolean(params?.strict),
      },
      {users, tokens},
    )
      .then(rst => {
        if (params?.strict) {
          if (!rst) throw new Error('Balance query returned no data')
          return {data: rst, networkId: network.id}
        }
        return rst && upsertBalances({data: rst, networkId: network.id})
      })
      .catch(err => {
        if (params?.strict) throw err
        console.warn('refetchBalance error', err)
      }),
  )

  const results = await Promise.all(promises)
  if (params?.strict) results.forEach(result => upsertBalances(result))
  return true
}
