import {useState} from 'react'
import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'
import Alert from '@fluent-wallet/component-alert'
import {WarningFilled} from '@fluent-wallet/component-icons'
import PhishingRiskModal from './PhishingRiskModal'

function RequestPhishingGuard({phishing, children, alertClassName}) {
  const {t} = useTranslation()
  const [reviewState, setReviewState] = useState('idle')
  const isBlocklisted = phishing?.status === 'blocklisted'
  const requiresReview = isBlocklisted && reviewState !== 'accepted'

  return (
    <>
      {isBlocklisted && (
        <div role="alert" className={alertClassName}>
          <Alert
            open
            type="warning"
            width="w-full"
            closable={false}
            icon={<WarningFilled className="h-4 w-4 text-warning" />}
            content={
              <span className="ml-1 text-xs">
                {t(
                  requiresReview
                    ? 'phishingRequestWarning'
                    : 'phishingSiteWarning',
                )}
              </span>
            }
          />
        </div>
      )}
      {children({requiresReview, onReview: () => setReviewState('review')})}
      {isBlocklisted && reviewState === 'review' && (
        <PhishingRiskModal
          origin={phishing.origin}
          onClose={() => setReviewState('idle')}
          onContinue={() => setReviewState('accepted')}
        />
      )}
    </>
  )
}

RequestPhishingGuard.propTypes = {
  phishing: PropTypes.object,
  children: PropTypes.func.isRequired,
  alertClassName: PropTypes.string,
}

function PhishingGuard({authReq, children, alertClassName = ''}) {
  // Acknowledgement belongs only to this pending request, never to the site.
  return (
    <RequestPhishingGuard
      key={authReq?.eid}
      phishing={authReq?.req?.phishing}
      alertClassName={alertClassName}
    >
      {children}
    </RequestPhishingGuard>
  )
}

PhishingGuard.propTypes = {
  authReq: PropTypes.object,
  children: PropTypes.func.isRequired,
  alertClassName: PropTypes.string,
}

export default PhishingGuard
