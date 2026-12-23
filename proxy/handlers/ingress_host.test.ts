import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest'
import https from 'https'
import { EventEmitter } from 'events'
import proxyFn from '../index.ts'
import { isTruthy } from '../../shared/assert.ts'
import { CustomerVariableName } from '../../shared/customer-variables/types.ts'
import { mockContext, mockRequestGet } from '../../shared/test/azure.ts'

describe('Ingress host', () => {
  let requestSpy: MockInstance

  beforeEach(() => {
    requestSpy = vi.spyOn(https, 'request').mockImplementation((...args: any[]): any => {
      const callback = args[2]
      const response = Object.assign(new EventEmitter(), { statusCode: 200, headers: {}, setEncoding: vi.fn() })

      callback(response)
      setTimeout(() => response.emit('end'), 1)

      return Object.assign(new EventEmitter(), { write: vi.fn(), end: vi.fn() })
    })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    requestSpy.mockRestore()
  })

  const getRequestedHost = () => {
    expect(requestSpy).toHaveBeenCalledTimes(1)

    return new URL(requestSpy.mock.calls[0][0]).host
  }

  describe.each([
    { name: 'not set', override: undefined, host: 'api.fpjs.io' },
    { name: 'empty', override: '', host: 'api.fpjs.io' },
    { name: 'set', override: 'ingress.test.com', host: 'ingress.test.com' },
  ])('when the override is $name', ({ override, host }) => {
    beforeEach(() => {
      vi.stubEnv(CustomerVariableName.IngressBaseHost, override)
    })

    test.each([
      { region: undefined, prefix: '' },
      { region: 'us', prefix: '' },
      { region: 'eu', prefix: 'eu.' },
      { region: 'ap', prefix: 'ap.' },
      { region: 'invalid', prefix: '' },
    ])('uses the correct host for region $region', async ({ region, prefix }) => {
      await proxyFn(mockRequestGet('https://fp.domain.com', 'fpjs', isTruthy(region) ? { region } : {}), mockContext())

      expect(getRequestedHost()).toBe(`${prefix}${host}`)
    })

    test.each(['fpjs/agent', 'fpjs/resultId', 'fpjs/web/v4/apiKey'])('uses the correct host for %s', async (path) => {
      await proxyFn(mockRequestGet('https://fp.domain.com', path), mockContext())

      expect(getRequestedHost()).toBe(host)
    })
  })
})
