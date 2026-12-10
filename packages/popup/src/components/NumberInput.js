import PropTypes from 'prop-types'
import {useState, useEffect} from 'react'
import Input from '@fluent-wallet/component-input'
import {exponentialCenter, formatInputValue} from '../utils/numberInput'

function NumberInput({onChange, value, decimals = 0, ...props}) {
  const [inputValue, setInputValue] = useState('')
  const onInputChange = targetValue => {
    const formatValue = formatInputValue(targetValue, decimals)
    if (!exponentialCenter.test(formatValue)) onChange?.(formatValue)
    setInputValue(formatValue)
  }

  useEffect(() => {
    setInputValue(value)
  }, [value])

  return (
    <Input
      {...props}
      onChange={e => onInputChange(e.target.value)}
      value={inputValue}
      type="text"
    />
  )
}

NumberInput.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  decimals: PropTypes.number,
}
export default NumberInput
