import {QuestionCircleOutlined} from '@fluent-wallet/component-icons'
import Tooltip from '@fluent-wallet/component-tooltip'
import {shortenAddress} from '@fluent-wallet/shorten-address'
import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'
import {
  CompWithLabel,
  CopyButton,
  CurrentNetworkDisplay,
} from '../../../components'
import PlaintextMessage from './PlaintextMessage'
import ConfirmInfo from './ConfirmInfo'
import PhishingUrl from '../../../components/PhishingGuard/PhishingUrl'

const METADATA_LABEL_CLASS_NAME = 'w-[112px] shrink-0 text-xs font-normal'
const METADATA_VALUE_CLASS_NAME = 'text-sm font-medium text-gray-80'

// Older pending requests can contain non-string domain values.
const formatDomainText = value => {
  if (typeof value === 'string' && value !== '') return value
  return JSON.stringify(value)
}

const formatVerifyingContract = address => {
  if (address == null || address === '') return
  if (typeof address !== 'string') return JSON.stringify(address)

  try {
    return shortenAddress(address)
  } catch {
    return address
  }
}

const getSignedDomainValues = (typedData, domainTypeName) => {
  const domain = typedData?.domain ?? {}
  const domainFields = typedData?.types?.[domainTypeName] ?? []

  return Object.fromEntries(
    domainFields
      .filter(({name}) => Object.prototype.hasOwnProperty.call(domain, name))
      .map(({name}) => [name, domain[name]]),
  )
}

export const TypedDataSign = ({
  typedData,
  currentNetwork,
  requestOrigin,
  domainTypeName,
  phishing,
}) => {
  const {t} = useTranslation()
  const domainOnly =
    domainTypeName === 'EIP712Domain' &&
    typedData.primaryType === domainTypeName
  const signedDomain = getSignedDomainValues(typedData, domainTypeName)
  const {chainId, verifyingContract} = signedDomain
  const contractText = formatVerifyingContract(verifyingContract)

  const requestRows = [
    {
      key: 'network',
      label: t('siweKeyNetwork'),
      customValueComponent: (
        <CurrentNetworkDisplay
          containerClassName="min-w-0"
          contentClassName="break-words font-medium"
          currentNetwork={currentNetwork}
        />
      ),
    },
    {
      key: 'requestOrigin',
      label: t('typedDataRequestFrom'),
      value: requestOrigin,
      customValueComponent: requestOrigin ? (
        <span
          id="requestOrigin"
          className={`${METADATA_VALUE_CLASS_NAME} break-all text-left`}
        >
          <PhishingUrl value={requestOrigin} phishing={phishing} />
        </span>
      ) : undefined,
      className: 'break-all',
    },
  ]
  const domainRows = [
    {
      key: 'verifyingContract',
      label: (
        <span className="flex min-w-0 items-start">
          <span className="min-w-0">{t('typedDataInteractWith')}</span>
          <Tooltip content={t('typedDataInteractWithTooltip')} placement="top">
            <QuestionCircleOutlined className="ml-1 mt-px h-3.5 w-3.5 shrink-0 cursor-pointer text-gray-40" />
          </Tooltip>
        </span>
      ),
      customValueComponent: contractText ? (
        <div className="flex min-w-0 items-center">
          <span className={`min-w-0 break-all ${METADATA_VALUE_CLASS_NAME}`}>
            {contractText}
          </span>
          {typeof verifyingContract === 'string' && (
            <CopyButton
              text={verifyingContract}
              className="h-3.5 w-3.5 text-gray-60 hover:text-primary"
              containerClassName="relative shrink-0"
              wrapperClassName="ml-1 !h-5 !w-5 shadow-none !bg-transparent hover:!bg-primary-10"
              toastClassName="-top-8 -right-2"
            />
          )}
        </div>
      ) : undefined,
    },
    {
      key: 'name',
      label: t('name'),
      value: formatDomainText(signedDomain.name),
      className: 'break-words',
    },
    {
      key: 'version',
      label: t('siweKeyVersion'),
      value: formatDomainText(signedDomain.version),
      className: 'break-words',
    },
    {
      key: 'chainId',
      label: t('siweKeyChainId'),
      value:
        chainId === undefined || chainId === null ? undefined : `${chainId}`,
      className: 'break-words',
    },
  ]
  const metadataRows = domainOnly ? requestRows : requestRows.concat(domainRows)

  return (
    <>
      <CompWithLabel
        label={
          <span
            id="signTypeMsgDes"
            className="text-sm font-medium text-gray-80"
          >
            {t('typedDataReview')}
          </span>
        }
      >
        <div
          id="typedDataMetadata"
          className="overflow-auto break-words rounded bg-gray-4 p-3"
        >
          <div className="flex flex-col gap-3">
            {metadataRows.map(field => (
              <ConfirmInfo
                key={field.key}
                id={field.key}
                label={field.label}
                labelClassName={METADATA_LABEL_CLASS_NAME}
                customValueComponent={field.customValueComponent}
                className={`${METADATA_VALUE_CLASS_NAME} ${
                  field.className ?? ''
                }`}
                value={field.value}
              />
            ))}
          </div>
        </div>
      </CompWithLabel>

      <CompWithLabel
        label={
          <p id="labelDes" className="font-medium">
            {domainOnly ? domainTypeName : t('message')}
          </p>
        }
      >
        <div
          id="plaintext"
          className="max-h-[140px] overflow-auto break-words rounded bg-gray-4 pb-4 pl-1 pr-3 pt-3"
        >
          <PlaintextMessage
            message={domainOnly ? signedDomain : typedData?.message ?? {}}
          />
        </div>
      </CompWithLabel>
    </>
  )
}

TypedDataSign.propTypes = {
  typedData: PropTypes.object.isRequired,
  currentNetwork: PropTypes.object,
  requestOrigin: PropTypes.string,
  phishing: PropTypes.object,
  domainTypeName: PropTypes.oneOf(['EIP712Domain', 'CIP23Domain']).isRequired,
}
