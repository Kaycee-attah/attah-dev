import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getClientIp, getClientPlace, rateLimit } from '@/lib/rateLimiter'

const HOUR = 60 * 60 * 1000

describe('rateLimit', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('allows requests up to the limit, then refuses', () => {
    const results = Array.from({ length: 4 }, () => rateLimit('1.1.1.1', 'limit-test', 3, HOUR))
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false])
    expect(results.map((r) => r.remaining)).toEqual([2, 1, 0, 0])
  })

  it('starts a fresh window once the old one has passed', () => {
    for (let i = 0; i < 3; i++) rateLimit('2.2.2.2', 'window-test', 3, HOUR)
    expect(rateLimit('2.2.2.2', 'window-test', 3, HOUR).allowed).toBe(false)
    vi.advanceTimersByTime(HOUR + 1)
    expect(rateLimit('2.2.2.2', 'window-test', 3, HOUR)).toMatchObject({ allowed: true, remaining: 2 })
  })

  it('counts each visitor and each action separately', () => {
    for (let i = 0; i < 3; i++) rateLimit('3.3.3.3', 'a', 3, HOUR)
    expect(rateLimit('3.3.3.3', 'a', 3, HOUR).allowed).toBe(false)
    expect(rateLimit('4.4.4.4', 'a', 3, HOUR).allowed).toBe(true)
    expect(rateLimit('3.3.3.3', 'b', 3, HOUR).allowed).toBe(true)
  })
})

describe('visitor details behind the relay', () => {
  const request = (headers: Record<string, string>) =>
    new Request('https://example.test/', { headers })

  beforeEach(() => vi.stubEnv('RELAY_SECRET', 'relay-test-secret'))
  afterEach(() => vi.unstubAllEnvs())

  it('trusts the relay headers only with the right key', () => {
    const viaRelay = request({
      'x-relay-key': 'relay-test-secret',
      'x-relay-client-ip': '41.58.0.1',
      'x-forwarded-for': '104.16.0.1',
    })
    expect(getClientIp(viaRelay)).toBe('41.58.0.1')
  })

  it('ignores a spoofed relay IP, so nobody can dodge the rate limit', () => {
    const spoofed = request({
      'x-relay-key': 'guess',
      'x-relay-client-ip': '9.9.9.9',
      'x-forwarded-for': '41.58.0.2, 10.0.0.1',
    })
    expect(getClientIp(spoofed)).toBe('41.58.0.2')
  })

  it('falls back to "unknown" with no address at all', () => {
    expect(getClientIp(request({}))).toBe('unknown')
  })

  it('reads country and city from the relay, decoding the city', () => {
    const viaRelay = request({
      'x-relay-key': 'relay-test-secret',
      'x-relay-country': 'NG',
      'x-relay-city': encodeURIComponent('Port Harcourt'),
    })
    expect(getClientPlace(viaRelay)).toEqual({ country: 'NG', city: 'Port Harcourt' })
  })

  it('uses Vercel geo headers when not behind the relay', () => {
    const direct = request({ 'x-vercel-ip-country': 'GH', 'x-vercel-ip-city': 'Accra' })
    expect(getClientPlace(direct)).toEqual({ country: 'GH', city: 'Accra' })
  })
})
