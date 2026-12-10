import {Big} from '@fluent-wallet/data-format'

const reCenter = /^(0|[1-9]\d*)(\.){1}$/
const re = /^(0|[1-9]\d*)(\.\d+)?$/
export const exponentialCenter = /^\d+(\.\d+)?([Ee]{1})$/
const exponential = /^\d+(\.\d+)?([Ee][+-]?[\d]+)?$/

export const formatInputValue = (targetValue, decimals) => {
  if (!targetValue) return ''
  if (isNaN(targetValue)) {
    if (exponentialCenter.test(targetValue)) return targetValue
    else return ''
  }
  if (reCenter.test(targetValue)) {
    if (decimals > 0) return targetValue
    else return targetValue.split('.')[0]
  }
  if (re.test(targetValue) || exponential.test(targetValue)) {
    let value = targetValue
    if (decimals > 0 && targetValue.indexOf('.') > -1) {
      const splitValue = targetValue.split('.')
      value = splitValue?.[0] + '.' + splitValue?.[1]?.slice(0, decimals)
    }
    const ret = new Big(value).times(`1e${decimals}`)
    return ret.gte(0)
      ? ret.toFixed().indexOf('.') === -1
        ? value
        : ret.times(`1e-${decimals}`).round(decimals).toFixed()
      : '0'
  }
  return ''
}
