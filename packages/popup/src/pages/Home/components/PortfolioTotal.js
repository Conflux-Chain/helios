import PropTypes from 'prop-types'
import {
  formatPortfolioChangeUSD,
  formatPortfolioMoney,
  getChangeDisplay,
} from '../../../utils/portfolioFormat'
import Text from '../../../components/Text'

export default function PortfolioTotal({snapshot}) {
  const hasRefreshedQuotes = snapshot.quotesRefreshedAt != null
  const {colorClassName, percentSuffix} = getChangeDisplay(
    snapshot.changePercent,
  )
  return (
    <div className="min-w-0 text-white" id="homePortfolioTotal">
      <div className="display-balance-container min-w-0 font-normal">
        <div id="portfolioTotalValue" className="relative max-w-full">
          <Text
            as="div"
            text={
              hasRefreshedQuotes
                ? `$${formatPortfolioMoney(snapshot.totalUSD)}`
                : ''
            }
            placeholderAnimation
            className="text-xl text-ellipsis max-w-full"
          />
        </div>
      </div>
      <div className="h-4 text-xs" id="portfolioChange">
        {snapshot.changePercent !== null && (
          <span className={colorClassName}>
            {`${formatPortfolioChangeUSD(snapshot.changeUSD)}${percentSuffix}`}
          </span>
        )}
      </div>
    </div>
  )
}

PortfolioTotal.propTypes = {snapshot: PropTypes.object.isRequired}
