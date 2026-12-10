import {describe, expect, it} from 'vitest'
import {formatInputValue} from './numberInput'

describe('numberInput formatInputValue', () => {
  it('preserves precision above 50 decimals without truncating to zero', () => {
    expect(formatInputValue('1.23e-60', 60)).toBe(`0.${'0'.repeat(59)}1`)
    expect(formatInputValue('1e-120', 60)).toBe('0')
  })

  it('handles extreme exponents without expanding huge strings', () => {
    expect(formatInputValue('1e1000000', 18)).toBe('1e1000000')
    expect(formatInputValue('1e-1000000', 18)).toBe('0')
  })

  it('formats standard decimal inputs', () => {
    expect(formatInputValue('1.23456', 2)).toBe('1.23')
    expect(formatInputValue('1.', 2)).toBe('1.')
    expect(formatInputValue('1.', 0)).toBe('1')
    expect(formatInputValue('1e-2', 2)).toBe('1e-2')
  })
})
