import { describe, expect, it } from 'vitest'
import { clamp } from './math'

describe('clamp', () => {
  it('keeps values inside the range', () => {
    expect(clamp(5, 1, 10)).toBe(5)
  })
  it('limits to the bounds', () => {
    expect(clamp(-3, 1, 10)).toBe(1)
    expect(clamp(99, 1, 10)).toBe(10)
  })
})
