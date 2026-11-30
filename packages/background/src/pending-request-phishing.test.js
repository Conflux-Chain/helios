import {beforeEach, expect, it, vi} from 'vitest'
import {createdb} from '@fluent-wallet/db'
import {main as addPending} from '@fluent-wallet/wallet_add-pending-user-auth-request'
import schema from './db-schema.js'

const {checkCachedOrigin, popup} = vi.hoisted(() => ({
  checkCachedOrigin: vi.fn(),
  popup: {show: vi.fn(), onRemoved: vi.fn()},
}))
vi.mock('@fluent-wallet/wallet_refetch-phishing-list/service.js', () => ({
  checkCachedOrigin,
}))
vi.mock('@fluent-wallet/webextension', () => ({popup}))

const origin = 'https://frame.test'
const blocked = {
  status: 'blocklisted',
  hostname: 'frame.test',
  matchedDomain: 'frame.test',
}
let db, siteId, appId
beforeEach(() => {
  vi.resetAllMocks()
  db = createdb(schema)
  db.setPassword('test-only')
  siteId = db.createSite({origin})
  appId = db.createApp({site: siteId})
  checkCachedOrigin.mockResolvedValue(blocked)
  popup.show.mockResolvedValue({id: 1})
})

function open(method, owner, overrides) {
  return addPending({
    db,
    _inpage: true,
    _origin: origin,
    MODE: {isProd: false},
    Err: {DuplicateId: m => new Error(m)},
    rpcs: {},
    params: {
      req: {method, params: [42], phishing: {status: 'allowlisted'}},
      ...owner,
    },
    ...overrides,
  })
}
function finish(authReq, result) {
  authReq.c.write(result)
  db.retract(authReq.eid)
}

it.each(['site', 'app'])(
  'attaches the verdict before opening the original %s confirmation without changing its params',
  async owner => {
    const method =
      owner === 'site' ? 'wallet_requestPermissions' : 'personal_sign'
    const result = open(method, owner === 'site' ? {siteId} : {appId})
    await vi.waitFor(() => expect(popup.show).toHaveBeenCalledTimes(1))
    const [request] = db.getPendingAuthReq()
    expect(request.req).toEqual({
      method,
      params: [42],
      phishing: {origin, ...blocked},
    })
    expect(checkCachedOrigin).toHaveBeenCalledExactlyOnceWith(origin)
    finish(request, 'done')
    expect(await result).toBe('done')
  },
)

it('preserves bundle deduplication across simultaneous cached lookups', async () => {
  const first = open('wallet_sendCalls', {appId, bundleId: 'same'})
  await expect(
    open('wallet_sendCalls', {appId, bundleId: 'same'}),
  ).rejects.toThrow('Duplicate bundle id')
  expect(db.getPendingAuthReq()).toHaveLength(1)
  const [req] = db.getPendingAuthReq()
  finish(req, 'done')
  expect(await first).toBe('done')
  expect(popup.show).toHaveBeenCalledOnce()
})

it('does not attach DApp phishing metadata to an internal request', async () => {
  const result = open(
    'personal_sign',
    {appId},
    {_inpage: false, _origin: undefined},
  )
  await vi.waitFor(() => expect(popup.show).toHaveBeenCalledOnce())
  const [request] = db.getPendingAuthReq()
  expect(request.req).not.toHaveProperty('phishing')
  expect(checkCachedOrigin).not.toHaveBeenCalled()
  finish(request, 'done')
  expect(await result).toBe('done')
})
