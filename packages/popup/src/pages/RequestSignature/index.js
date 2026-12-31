import {useTranslation} from 'react-i18next'
import {
  DappFooter,
  TitleNav,
  DisplayBalance,
  TransactionResult,
  AccountDisplay,
} from '../../components'
import {useBalance, useCurrentTicker} from '../../hooks/useApi'

import {RPC_METHODS, TX_STATUS} from '../../constants'
import {useCallback, useMemo, useState} from 'react'
import {TypedDataSign} from './components/TypedDataSign'
import {PersonalSign} from './components/PersonalSign'
import {SignInSign} from './components/SignInSign'
import Alert from '@fluent-wallet/component-alert'
import Message from '@fluent-wallet/component-message'
import {detectSIWEMessage} from '@fluent-wallet/utils'
import {WarningFilled} from '@fluent-wallet/component-icons'
import {useSIWEValidation} from '../../hooks/useSIWEValidation'
import Button from '@fluent-wallet/component-button'
import SIWERiskModal from './components/SIWERiskModal'
import {Permit} from './components/Permit'
import {useSignatureRequestData} from '../../hooks/useSignatureRequestData'
import {detectPermitForRequest} from '../../utils/permit'

const {PERSONAL_SIGN, CFX_SIGN_TYPED_DATA_V4} = RPC_METHODS

const isLedgerRejectedError = errorMessage => {
  const message = String(errorMessage || '').toLowerCase()
  return (
    message.includes('0x6985') ||
    message.includes('denied by the user') ||
    message.includes('condition of use not satisfied')
  )
}

function RequestSignature() {
  const {t} = useTranslation()
  const {req, app, site, address, typedData} = useSignatureRequestData()

  const permitDescriptor = useMemo(
    () => detectPermitForRequest(req?.method, typedData),
    [req?.method, typedData],
  )

  const isPersonalSign = req?.method === PERSONAL_SIGN
  const dappNetworkId = app?.currentNetwork?.eid
  const origin = app?.site?.origin || site?.origin
  const siteIcon = app?.site?.icon || site?.icon
  const typedDataDomainTypeName =
    req?.method === CFX_SIGN_TYPED_DATA_V4 ? 'CIP23Domain' : 'EIP712Domain'

  const personalSignData = useMemo(
    () => (isPersonalSign ? req?.params?.[0] ?? '' : ''),
    [isPersonalSign, req?.params],
  )

  const {isSIWEMessage, parsedMessage} = useMemo(
    () => detectSIWEMessage(personalSignData),
    [personalSignData],
  )
  const [riskModalState, setRiskModalState] = useState({
    open: false,
  })

  const {decimals} = useCurrentTicker()
  const balanceData = useBalance(address, dappNetworkId)

  const [sendStatus, setSendStatus] = useState()
  const [sendError, setSendError] = useState()

  const [siweErrors] = useSIWEValidation({
    parsedMessage,
    origin,
    address,
  })

  const signTitle = useMemo(() => {
    if (!isPersonalSign) return t('signTypeMessage')
    return isSIWEMessage ? t('signWithEthereumTitle') : t('signText')
  }, [isPersonalSign, isSIWEMessage, t])

  const SignatureContent = useMemo(() => {
    if (isPersonalSign) {
      if (!isSIWEMessage)
        return <PersonalSign personalSignData={personalSignData} />

      return (
        <SignInSign
          parsedMessage={parsedMessage}
          currentNetwork={app?.currentNetwork}
          errors={siweErrors}
          phishing={req?.phishing}
        />
      )
    }
    return (
      <TypedDataSign
        typedData={typedData}
        currentNetwork={app?.currentNetwork}
        requestOrigin={origin}
        domainTypeName={typedDataDomainTypeName}
        phishing={req?.phishing}
      />
    )
  }, [
    isPersonalSign,
    isSIWEMessage,
    parsedMessage,
    typedData,
    personalSignData,
    req?.phishing,
    app?.currentNetwork,
    origin,
    typedDataDomainTypeName,
    siweErrors,
  ])

  const isDomainMatchOriginError = siweErrors?.domain

  const needsUserConfirmationError =
    siweErrors &&
    Object.keys(siweErrors).find(
      key => siweErrors[key]?.needConfirm && !siweErrors[key]?.isUserConfirmed,
    )

  const handleRiskReview = useCallback(() => {
    if (
      needsUserConfirmationError &&
      siweErrors?.[needsUserConfirmationError]?.isUserConfirmed === false
    ) {
      setRiskModalState({open: true})
    }
  }, [needsUserConfirmationError, siweErrors])

  const handleDappFooterError = useCallback(
    e => {
      const errorMessage = e?.message || ''
      const isRejected =
        errorMessage.includes('UserRejected') ||
        isLedgerRejectedError(errorMessage)

      if (isRejected) {
        setSendStatus(TX_STATUS.ERROR)
        setSendError({message: 'UserRejected'})
        return
      }

      Message.error({
        content: e?.message ?? t('unCaughtErrMsg'),
        top: '10px',
        duration: 1,
      })
    },
    [t],
  )

  const onCloseTransactionResult = useCallback(() => {
    setSendStatus(undefined)
    setSendError(undefined)
  }, [])

  if (permitDescriptor) {
    return (
      <Permit
        address={address}
        nickname={app?.currentAccount?.nickname}
        typedData={typedData}
        permitDescriptor={permitDescriptor}
        currentNetwork={app?.currentNetwork}
        requestOrigin={origin}
        phishing={req?.phishing}
        siteIcon={siteIcon}
        sendStatus={sendStatus}
        sendError={sendError}
        setSendError={handleDappFooterError}
        onCloseTransactionResult={onCloseTransactionResult}
      />
    )
  }

  return (
    <div
      id="requestSignatureContainer"
      className="flex h-screen w-full flex-col bg-bg bg-blue-circles bg-no-repeat"
    >
      <header id="header">
        <TitleNav title={signTitle} hasGoBack={false} />
        <div className="flex mt-1 px-4 pb-3 items-center justify-between">
          <AccountDisplay
            address={address}
            nickname={app?.currentAccount?.nickname}
          />
          <div className="flex items-center justify-between">
            <DisplayBalance
              balance={balanceData?.[address]?.['0x0'] || '0x0'}
              maxWidthStyle="max-w-[140px]"
              maxWidth={140}
              decimals={decimals}
            />
            <span className="text-gray-60 text-xs ml-0.5">
              {app?.currentNetwork?.ticker?.symbol || ''}
            </span>
          </div>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col justify-between rounded-t-xl bg-gray-0 pb-4">
        <main className="flex-1 min-h-0 overflow-auto rounded-t-xl px-3 pb-2 bg-gray-0">
          {SignatureContent}

          {siweErrors && Object.keys(siweErrors).length > 0 && (
            <Alert
              open={true}
              type="warning"
              icon={<WarningFilled />}
              closable={false}
              content={<span className="ml-1 text-xs">{t('siweAlert')}</span>}
              className="mb-2 w-auto"
              id="siweAlert"
            />
          )}
        </main>
        <div className="shrink-0">
          <DappFooter
            cancelText={t('cancel')}
            confirmText={
              needsUserConfirmationError ? t('siweReviewAlert') : t('sign')
            }
            confirmComponent={
              needsUserConfirmationError
                ? () => (
                    <Button
                      id="confirmBtn"
                      className="flex-1 !bg-error"
                      onClick={handleRiskReview}
                    >
                      {t('siweReviewAlert')}
                    </Button>
                  )
                : null
            }
            showError={false}
            setSendError={handleDappFooterError}
          />

          {sendStatus === TX_STATUS.ERROR && (
            <TransactionResult
              status={sendStatus}
              sendError={sendError}
              onClose={onCloseTransactionResult}
            />
          )}

          <SIWERiskModal
            open={riskModalState.open}
            onClose={() => setRiskModalState({open: false})}
            title={isDomainMatchOriginError?.title}
            content={isDomainMatchOriginError?.content}
            knownRisk={isDomainMatchOriginError?.knownRisk}
            onConfirmationToggle={
              isDomainMatchOriginError?.onConfirmationToggle
            }
            isUserConfirmed={isDomainMatchOriginError?.isUserConfirmed}
          />
        </div>
      </div>
    </div>
  )
}

export default RequestSignature
