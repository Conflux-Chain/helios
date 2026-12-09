import PropTypes from 'prop-types'
import {useTranslation} from 'react-i18next'
import {PlusOutlined} from '@fluent-wallet/component-icons'
import {WrapIcon, TokenList} from '../../../components'
import HomeTokenItem from './HomeTokenItem'

function HomeTokenList({onOpenAddToken, portfolio}) {
  const {t} = useTranslation()

  return (
    <div
      className="relative home-token-list-wrapper flex flex-col flex-1 min-h-0 mx-2 rounded-xl bg-gray-0 mb-3 pt-3 z-0 overflow-hidden"
      id="homeTokenListWrapper"
    >
      <span
        className="flex items-center justify-between px-3 mb-2 text-primary text-xs font-medium"
        id="openAddTokenBtnWrapper"
      >
        {t('assets')}
        <WrapIcon size="w-5 h-5" onClick={onOpenAddToken} id="openAddTokenBtn">
          <PlusOutlined className="w-3 h-3 text-primary" />
        </WrapIcon>
      </span>
      <TokenList>
        {portfolio.snapshot.holdings.map((holding, index) => (
          <HomeTokenItem
            key={holding.id}
            holding={holding}
            index={index}
            network={portfolio.network}
          />
        ))}
      </TokenList>
    </div>
  )
}
HomeTokenList.propTypes = {
  onOpenAddToken: PropTypes.func.isRequired,
  portfolio: PropTypes.object.isRequired,
}

export default HomeTokenList
