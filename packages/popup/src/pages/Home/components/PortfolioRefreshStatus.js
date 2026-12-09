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
    case 'success':
      return {
        icon: 'portfolio-updated',
        stateText: t('portfolioUpdatedAt', {time}),
      }
    default:
      return null
  }
}

export default function PortfolioRefreshStatus({
  status,
  quotesRefreshedAt,
  retry,
}) {
  const {t} = useTranslation()
  const containerClassName = `flex items-start mt-1 min-h-4 shrink-0 text-xs font-normal text-[#bebdc9] ${
    status === 'loading' ? 'gap-0.5' : 'gap-1'
  }`
  if (status === 'idle') {
    return (
      <div className={containerClassName} role="status" aria-live="polite" />
    )
  }
  const refreshDate =
    quotesRefreshedAt == null ? null : new Date(quotesRefreshedAt)
  const time = refreshDate?.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const display = getRefreshDisplay(status, time, t)
  if (!display) {
    return (
      <div className={containerClassName} role="status" aria-live="polite" />
    )
  }
  const {icon, stateText} = display
  return (
    <div className={containerClassName} role="status" aria-live="polite">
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
    </div>
  )
}

PortfolioRefreshStatus.propTypes = {
  status: PropTypes.string.isRequired,
  quotesRefreshedAt: PropTypes.number,
  retry: PropTypes.func.isRequired,
}
