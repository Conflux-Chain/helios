import {getDomainType} from './prepare-typed-data.js'
export {prepareTypedData} from './prepare-typed-data.js'

export default function (type, spec) {
  const domainType = getDomainType(type)
  const {map, mapOf, and, stringp, plus, mapp} = spec
  if (!map) throw new Error('Invalid spec instance')

  const typeValueSpec = [
    map,
    {closed: true},
    ['name', stringp],
    ['type', stringp],
  ]
  const typePropsSpec = [plus, typeValueSpec]
  const typesSpec = [
    and,
    [map, [domainType, typePropsSpec]],
    [mapOf, stringp, typePropsSpec],
  ]

  return [
    map,
    {closed: true},
    ['types', typesSpec],
    ['primaryType', {doc: 'needs to be defined in types'}, stringp],
    ['domain', mapp],
    ['message', mapp],
  ]
}
