import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'
import {WarningFilled} from '@fluent-wallet/component-icons'

function PhishingUrl({value, phishing}) {
  const {t} = useTranslation()
  if (phishing?.status !== 'blocklisted') return value

  return (
    <span className="inline-flex min-w-0 max-w-full items-start align-top text-warning">
      <WarningFilled
        role="img"
        aria-label={t('phishingSiteWarning')}
        className="mr-1 mt-px h-4 w-4 shrink-0"
      />
      <span className="min-w-0 break-all">{value}</span>
    </span>
  )
}

PhishingUrl.propTypes = {
  value: PropTypes.string.isRequired,
  phishing: PropTypes.object,
}

export default PhishingUrl
