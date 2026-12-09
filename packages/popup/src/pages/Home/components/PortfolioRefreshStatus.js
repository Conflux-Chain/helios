import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'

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
  const stateText =
    status === 'error'
      ? t('portfolioUpdateFailed')
      : status === 'loading'
      ? time
        ? t('portfolioUpdatingAt', {time})
        : t('portfolioUpdating')
      : t('portfolioUpdatedAt', {time})
  const icon =
    status === 'error'
      ? 'portfolio-update-failed'
      : status === 'loading'
      ? 'portfolio-updating'
      : 'portfolio-updated'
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
              <>
                {', '}
                <button
                  type="button"
                  className="text-[#4d71ff] whitespace-nowrap"
                  onClick={retry}
                >
                  {t('portfolioRetry')}
                </button>
              </>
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
