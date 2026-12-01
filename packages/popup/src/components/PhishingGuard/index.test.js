// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createInstance} from 'i18next'
import {I18nextProvider, initReactI18next} from 'react-i18next'
import DappFooter from '../DappFooter'
import PhishingGuard from './index'
import resources from '../../locales'
import {RPC_METHODS} from '../../constants'

const mocks = vi.hoisted(() => ({
  pending: [],
  request: vi.fn(),
  setLoading: vi.fn(),
}))
vi.mock('../../hooks/useApi', () => ({
  usePendingAuthReq: () => mocks.pending,
  useCurrentAddress: () => ({
    data: {
      account: {accountGroup: {vault: {type: 'hd'}}},
      network: {type: 'eth'},
    },
  }),
}))
vi.mock('../../hooks', () => ({useLedgerBindingApi: () => null}))
vi.mock('../../hooks/useLoading', () => ({
  default: () => ({setLoading: mocks.setLoading}),
}))
vi.mock('../../utils', () => ({
  request: mocks.request,
  setEffectiveCurrentAccount: vi.fn(),
}))
vi.mock('@fluent-wallet/component-message', () => ({
  default: {error: vi.fn()},
}))

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  resources,
  lng: 'zh',
  fallbackLng: 'en',
  interpolation: {escapeValue: false},
})
const origin = 'https://web3-lido.lol'
const blockedRequest = (eid = 1) => ({
  eid,
  req: {
    method: RPC_METHODS.PERSONAL_SIGN,
    params: ['0x1234', '0xaccount'],
    phishing: {status: 'blocklisted', origin, hostname: 'web3-lido.lol'},
  },
})
const wrap = children => (
  <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
)
const footer = props =>
  wrap(<DappFooter cancelText="取消" confirmText="签名" {...props} />)

beforeEach(async () => {
  vi.resetAllMocks()
  vi.spyOn(window, 'close').mockImplementation(() => {})
  mocks.pending = [blockedRequest()]
  mocks.request.mockResolvedValue('done')
  await i18n.changeLanguage('zh')
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function review() {
  fireEvent.click(
    screen.getByRole('button', {name: i18n.t('phishingReviewAlert')}),
  )
}
function acknowledge() {
  review()
  fireEvent.click(screen.getByRole('checkbox'))
  fireEvent.click(
    screen.getByRole('button', {name: i18n.t('phishingContinueAnyway')}),
  )
}

describe('DApp phishing interception', () => {
  it('requires a checked acknowledgement, discards it on close, and never signs from the modal', async () => {
    render(footer())
    expect(screen.queryByRole('button', {name: '签名'})).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      i18n.t('phishingRequestWarning'),
    )

    review()
    expect(screen.getByRole('dialog')).toHaveTextContent(origin)
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-checked',
      'false',
    )
    const proceed = screen.getByRole('button', {
      name: i18n.t('phishingContinueAnyway'),
    })
    expect(proceed).toBeDisabled()
    fireEvent.click(proceed)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(mocks.request).not.toHaveBeenCalled()

    // Closing without checking still leaves the request blocked.
    fireEvent.click(screen.getByTestId('modal-close-wrapper'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    review()
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-checked',
      'false',
    )

    fireEvent.click(screen.getByRole('checkbox'))
    expect(
      screen.getByRole('button', {name: i18n.t('phishingContinueAnyway')}),
    ).toBeEnabled()
    fireEvent.click(screen.getByTestId('modal-close-wrapper'))
    review()
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-checked',
      'false',
    )
    expect(
      screen.getByRole('button', {name: i18n.t('phishingContinueAnyway')}),
    ).toBeDisabled()

    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('checkbox'))
    expect(
      screen.getByRole('button', {name: i18n.t('phishingContinueAnyway')}),
    ).toBeDisabled()
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(
      screen.getByRole('button', {name: i18n.t('phishingContinueAnyway')}),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      i18n.t('phishingSiteWarning'),
    )
    expect(mocks.request).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', {name: '签名'}))
    await waitFor(() =>
      expect(mocks.request).toHaveBeenCalledExactlyOnceWith(
        RPC_METHODS.PERSONAL_SIGN,
        {authReqId: 1, data: ['0x1234', '0xaccount']},
      ),
    )
  })

  it('rejects a blocked request through the original cancel flow', async () => {
    render(footer())
    fireEvent.click(screen.getByRole('button', {name: '取消'}))
    await waitFor(() =>
      expect(mocks.request).toHaveBeenCalledExactlyOnceWith(
        RPC_METHODS.WALLET_REJECT_PENDING_AUTH_REQUEST,
        {authReqId: 1},
      ),
    )
    expect(window.close).toHaveBeenCalledOnce()
  })

  it('keeps the existing signature risk review after acknowledging the blocklist', () => {
    const reviewSignatureRisk = vi.fn()
    const SignatureRiskButton = () => (
      <button onClick={reviewSignatureRisk}>核对签名域名</button>
    )
    render(footer({confirmComponent: SignatureRiskButton}))
    expect(
      screen.queryByRole('button', {name: '核对签名域名'}),
    ).not.toBeInTheDocument()
    acknowledge()
    fireEvent.click(screen.getByRole('button', {name: '核对签名域名'}))
    expect(reviewSignatureRisk).toHaveBeenCalledOnce()
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it('keeps acknowledgement on refresh and resets it for the next request, even for the same site', () => {
    const {rerender} = render(footer())
    acknowledge()
    mocks.pending = [blockedRequest()]
    rerender(footer())
    expect(screen.getByRole('button', {name: '签名'})).toBeInTheDocument()

    mocks.pending = [blockedRequest(2)]
    rerender(footer())
    expect(screen.queryByRole('button', {name: '签名'})).not.toBeInTheDocument()
    review()
    fireEvent.click(screen.getByRole('checkbox'))
    mocks.pending = [blockedRequest(3)]
    rerender(footer())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    review()
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-checked',
      'false',
    )
  })

  it('uses the custom pending request and preserves the original disabled condition', () => {
    render(footer({pendingAuthReq: [blockedRequest(9)], confirmDisabled: true}))
    acknowledge()
    expect(screen.getByRole('button', {name: '签名'})).toBeDisabled()
    fireEvent.click(screen.getByRole('button', {name: '签名'}))
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it.each(['allowlisted', 'no-match', undefined])(
    'leaves the original flow for status %s',
    status => {
      mocks.pending[0].req.phishing = status ? {status, origin} : undefined
      render(footer())
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('button', {name: '签名'})).toBeEnabled()
      expect(
        screen.queryByRole('button', {name: i18n.t('phishingReviewAlert')}),
      ).not.toBeInTheDocument()
    },
  )

  it.each([
    [RPC_METHODS.WALLET_REQUEST_PERMISSIONS, {permissions: ['accounts']}],
    [RPC_METHODS.ETH_SEND_TRANSACTION, {tx: ['transaction']}],
    [
      RPC_METHODS.WALLET_SWITCH_ETHEREUM_CHAIN,
      {chainConfig: [{chainId: '0x1'}]},
    ],
  ])(
    'blocks %s until review and preserves its original submission',
    async (method, payload) => {
      mocks.pending[0].req.method = method
      mocks.pending[0].req.params = Object.values(payload)[0]
      render(footer({confirmText: '执行', targetNetwork: {type: 'eth'}}))
      expect(
        screen.queryByRole('button', {name: '执行'}),
      ).not.toBeInTheDocument()
      acknowledge()
      expect(mocks.request).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', {name: '执行'}))
      await waitFor(() =>
        expect(mocks.request).toHaveBeenCalledExactlyOnceWith(method, {
          authReqId: 1,
          ...payload,
        }),
      )
    },
  )

  it.each(Object.keys(resources))(
    'translates the warning and acknowledgement in %s',
    async language => {
      await i18n.changeLanguage(language)
      render(footer())
      review()
      expect(
        screen.getByRole('dialog', {
          name: resources[language].translation.phishingWarningTitle,
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('checkbox', {
          name: resources[language].translation.phishingKnownRisk,
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', {
          name: resources[language].translation.phishingContinueAnyway,
        }),
      ).toBeDisabled()
    },
  )

  it('supports independent confirmation buttons such as batch transactions', async () => {
    const submit = vi.fn()
    render(
      wrap(
        <PhishingGuard
          authReq={{
            ...blockedRequest(),
            req: {
              ...blockedRequest().req,
              method: RPC_METHODS.WALLET_SEND_CALLS,
            },
          }}
        >
          {({requiresReview, onReview}) => (
            <button onClick={requiresReview ? onReview : submit}>
              {requiresReview ? i18n.t('phishingReviewAlert') : '确认批量交易'}
            </button>
          )}
        </PhishingGuard>,
      ),
    )
    acknowledge()
    expect(submit).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', {name: '确认批量交易'}))
    expect(submit).toHaveBeenCalledOnce()
  })

  it('updates the language while the risk modal is open without acknowledging it', async () => {
    render(footer())
    review()
    await act(() => i18n.changeLanguage('en'))
    expect(
      screen.getByRole('dialog', {name: 'Suspicious website request'}),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Continue anyway'})).toBeDisabled()
  })
})
