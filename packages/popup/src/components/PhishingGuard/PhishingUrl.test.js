// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import {cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, expect, it, vi} from 'vitest'
import {createInstance} from 'i18next'
import {I18nextProvider, initReactI18next} from 'react-i18next'
import resources from '../../locales'
import PhishingUrl from './PhishingUrl'
import {SignInSign} from '../../pages/RequestSignature/components/SignInSign'
import {TypedDataSign} from '../../pages/RequestSignature/components/TypedDataSign'
import {PersonalSign} from '../../pages/RequestSignature/components/PersonalSign'

vi.mock('../../components', async () => ({
  CompWithLabel: (await import('../CompWithLabel')).default,
  CurrentNetworkDisplay: () => null,
  CopyButton: () => null,
}))
vi.mock('../../utils', () => ({
  hexToString: value =>
    new TextDecoder().decode(
      Uint8Array.from(value.slice(2).match(/../g), byte => parseInt(byte, 16)),
    ),
}))

const i18n = createInstance()
await i18n.use(initReactI18next).init({resources, lng: 'en', fallbackLng: 'en'})
const origin = 'https://test.metamask-phishing.io'
const phishing = {
  status: 'blocklisted',
  origin,
  hostname: 'test.metamask-phishing.io',
}
const warningName = resources.en.translation.phishingSiteWarning
const wrap = children => (
  <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
)
afterEach(cleanup)

it('decorates a blocked URL with the existing warning color and icon, without adding a link', () => {
  const {container} = render(
    wrap(<PhishingUrl value={origin} phishing={phishing} />),
  )
  expect(screen.getByRole('img', {name: warningName})).toBeInTheDocument()
  expect(screen.getByText(origin).parentElement).toHaveClass('text-warning')
  expect(container.textContent).toBe(origin)
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

it.each(['allowlisted', 'no-match', undefined])(
  'leaves URL text unchanged for status %s',
  status => {
    render(
      wrap(
        <PhishingUrl
          value={origin}
          phishing={status ? {...phishing, status} : undefined}
        />,
      ),
    )
    expect(screen.getByText(origin)).toBeInTheDocument()
    expect(
      screen.queryByRole('img', {name: warningName}),
    ).not.toBeInTheDocument()
  },
)

it('normalizes host casing and a trailing dot without changing the displayed value', () => {
  const value = 'HTTPS://TEST.METAMASK-PHISHING.IO.:8443/login'
  render(wrap(<PhishingUrl value={value} phishing={phishing} />))
  expect(screen.getByRole('img', {name: warningName})).toBeInTheDocument()
  expect(screen.getByText(value)).toBeInTheDocument()
})

it('marks the SIWE URL even when its domain matches, and preserves the existing domain mismatch flow', () => {
  const onConfirmationToggle = vi.fn()
  const {container} = render(
    wrap(
      <SignInSign
        parsedMessage={{
          domain: 'example.com',
          statement: `Sign in at ${origin}/login`,
          uri: origin,
          address: '0x1234',
          version: '1',
          chainId: 1030,
          nonce: '12345678',
        }}
        phishing={phishing}
        errors={{
          domain: {
            title: 'Domain mismatch',
            content: 'Review this domain',
            knownRisk: 'I understand',
            isUserConfirmed: false,
            onConfirmationToggle,
          },
        }}
      />,
    ),
  )
  expect(container.querySelector('#uri')).toHaveTextContent(origin)
  expect(container.querySelector('#message')).toHaveTextContent(
    `Sign in at ${origin}/login`,
  )
  expect(container.querySelector('#message svg')).not.toBeInTheDocument()
  expect(screen.getByRole('img', {name: warningName})).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', {name: 'example.com'}))
  expect(screen.getByText('Domain mismatch')).toBeInTheDocument()
})

it.each(['EIP712Domain', 'CIP23Domain'])(
  'marks the %s request origin while leaving nested message fields unchanged',
  domainTypeName => {
    const typedData = {
      domain: {name: 'Example', version: '1', chainId: 1030},
      types: {[domainTypeName]: [{name: 'name'}, {name: 'chainId'}]},
      message: {nested: {urls: [origin, 'https://example.com']}, amount: 1},
    }
    const before = JSON.stringify(typedData)
    const {container} = render(
      wrap(
        <TypedDataSign
          typedData={typedData}
          requestOrigin={origin}
          domainTypeName={domainTypeName}
          phishing={phishing}
        />,
      ),
    )
    expect(container.querySelector('#requestOrigin')).toHaveTextContent(origin)
    expect(screen.getAllByRole('img', {name: warningName})).toHaveLength(1)
    expect(container.querySelector('#plaintext svg')).not.toBeInTheDocument()
    expect(screen.getByText('https://example.com')).toBeInTheDocument()
    expect(JSON.stringify(typedData)).toBe(before)
  },
)

it('preserves hex-encoded personal_sign text without decorating embedded URLs', () => {
  const text = `Fluent test\n${origin}/login\nhttps://example.com/terms`
  const hex =
    '0x' +
    Array.from(new TextEncoder().encode(text), byte =>
      byte.toString(16).padStart(2, '0'),
    ).join('')
  const {container} = render(wrap(<PersonalSign personalSignData={hex} />))
  expect(screen.queryByRole('img', {name: warningName})).not.toBeInTheDocument()
  expect(container.querySelector('#plaintext').textContent).toBe(
    text.replaceAll('\n', ''),
  )
  expect(screen.getByText('https://example.com/terms')).toBeInTheDocument()
})
