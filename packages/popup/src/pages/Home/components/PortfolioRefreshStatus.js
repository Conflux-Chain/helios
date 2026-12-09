import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'

function getRefreshDisplay(status, time, t) {
  switch (status) {
    case 'error':
      return {
        icon: 'portfolio-update-failed',
        stateText: t('portfolioUpdateFailed'),
      }
    case 'loading':
      return {
        icon: 'portfolio-updating',
        stateText: time
          ? t('portfolioUpdatingAt', {time})
          : t('portfolioUpdating'),
      }
    default:
      return {
        icon: 'portfolio-updated',
        stateText: t('portfolioUpdatedAt', {time}),
      }
  }
}

export default function PortfolioRefreshStatus({
  status,
  quotesRefreshedAt,
  retry,
}) {
  const {t} = useTranslation()
  const refreshDate =
    quotesRefreshedAt == null ? null : new Date(quotesRefreshedAt)
  const time = refreshDate?.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  const {icon, stateText} = getRefreshDisplay(status, time, t)
  return (
    <div
      className={`flex items-start mt-1 min-h-4 shrink-0 text-xs font-normal text-[#bebdc9] ${
        status === 'loading' ? 'gap-0.5' : 'gap-1'
      }`}
      role="status"
      aria-live="polite"
    >
      {status !== 'idle' && (
        <>
          <img
            src={`/images/${icon}.svg`}
            alt=""
            aria-hidden="true"
            className={`w-4 h-4 shrink-0${
              status === 'loading' ? ' animate-spin' : ''
            }`}
          />
          <span className="min-w-0" title={refreshDate?.toLocaleString()}>
            {stateText}
            {time && status === 'error'
              ? ` • ${t('portfolioLastUpdatedAt', {time})}`
              : ''}
            {status === 'error' && (
              <button
                type="button"
                className="ml-1.5 text-[#4d71ff] whitespace-nowrap"
                onClick={retry}
              >
                {t('portfolioRetry')}
              </button>
            )}
          </span>
        </>
      )}
    </div>
  )
}

PortfolioRefreshStatus.propTypes = {
  status: PropTypes.string.isRequired,
  quotesRefreshedAt: PropTypes.number,
  retry: PropTypes.func.isRequired,
}
