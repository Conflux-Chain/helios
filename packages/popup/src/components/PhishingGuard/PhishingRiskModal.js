import {useState} from 'react'
import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'
import Modal from '@fluent-wallet/component-modal'
import Checkbox from '@fluent-wallet/component-checkbox'
import Button from '@fluent-wallet/component-button'
import {WarningBGFilled} from '@fluent-wallet/component-icons'

function PhishingRiskModal({origin, onClose, onContinue}) {
  const {t} = useTranslation()
  const [confirmed, setConfirmed] = useState(false)

  return (
    <Modal
      open
      role="dialog"
      aria-modal="true"
      aria-label={t('phishingWarningTitle')}
      title={t('phishingWarningTitle')}
      onClose={onClose}
      wrapperClassName="z-[100]"
      className="max-h-[calc(100%_-_24px)]"
      content={
        <div>
          <div className="flex justify-center">
            <WarningBGFilled width={200} height={100} />
          </div>
          <p className="break-all text-center text-sm text-warning">{origin}</p>
          <p className="mt-4 text-balance text-center text-sm text-gray-60">
            {t('phishingWarningContent')}
          </p>
          <button
            type="button"
            role="checkbox"
            aria-checked={confirmed}
            aria-label={t('phishingKnownRisk')}
            className="mt-6 flex w-full items-center rounded bg-warning-10 p-3 text-left text-xs text-warning"
            onClick={() => setConfirmed(value => !value)}
          >
            <Checkbox checked={confirmed} />
            {t('phishingKnownRisk')}
          </button>
        </div>
      }
      actions={
        <Button
          fullWidth
          disabled={!confirmed}
          onClick={() => confirmed && onContinue()}
        >
          {t('phishingContinueAnyway')}
        </Button>
      }
    />
  )
}

PhishingRiskModal.propTypes = {
  origin: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onContinue: PropTypes.func.isRequired,
}

export default PhishingRiskModal
