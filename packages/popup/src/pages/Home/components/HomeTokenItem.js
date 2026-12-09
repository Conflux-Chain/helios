import PropTypes from 'prop-types'
import Text from '../../../components/Text'
import {
  formatPortfolioAmount,
  formatPortfolioMoney,
  getChangeDisplay,
} from '../../../utils/portfolioFormat'
import {useCheckImage} from '../../../hooks'
import Tooltip from '@fluent-wallet/component-tooltip'

export default function HomeTokenItem({holding, network, index}) {
  const {symbol, name, logoURI, quantity, valueUSD, changePercent24h} = holding
  const showValue = valueUSD !== null && quantity !== null && quantity !== '0'
  const {colorClassName, percentSuffix} = getChangeDisplay(changePercent24h)
  const isImgUrl = useCheckImage(logoURI)
  return (
    <div
      className="w-full h-[58px] flex items-center gap-2 shrink-0 px-3"
      id={`tokenItem${index}`}
    >
      <img
        className="w-8 h-8 rounded-full shrink-0"
        src={isImgUrl ? logoURI : '/images/default-token-icon.svg'}
        alt="logo"
      />
      <div className="flex flex-col flex-1 min-w-0">
        <Text
          className="text-gray-80 font-medium truncate"
          text={symbol}
          skeleton="min-w-[3rem]"
          title={symbol}
        />
        <Text
          className="text-gray-40 text-xs truncate"
          text={name}
          skeleton="min-w-[4rem]"
          title={name}
        />
      </div>
      <div className="flex flex-col items-end min-w-0 max-w-[65%]">
        <div className="display-balance-container flex text-gray-80 font-mono font-normal items-center max-w-full">
          <div className={`text-ellipsis relative max-w-full`}>
            <Tooltip
              content={`${
                quantity === null ? '' : `${quantity} ${symbol ?? ''}`
              }`}
            >
              <Text
                text={formatPortfolioAmount(network, holding)}
                placeholderAnimation
                as="div"
                className="leading-[18px]"
              />
            </Tooltip>
          </div>
        </div>
        {showValue && (
          <span className={`text-xs max-w-full truncate ${colorClassName}`}>
            {`$ ${formatPortfolioMoney(valueUSD)}${percentSuffix}`}
          </span>
        )}
      </div>
    </div>
  )
}

HomeTokenItem.propTypes = {
  holding: PropTypes.object.isRequired,
  network: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
}
