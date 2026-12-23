import { describe, expect, test } from 'vitest'
import { CustomerVariables } from './CustomerVariables.ts'
import { EnvCustomerVariables } from './EnvCustomerVariables.ts'
import { getAgentDownloadUri, getIngressBaseHost, getResultUri, getStatusUri } from './selectors.ts'
import { CustomerVariableName } from './types.ts'

describe('customer variables selectors', () => {
  describe('from env', () => {
    const getHeaderCustomerVariables = (env: typeof process.env) =>
      new CustomerVariables([new EnvCustomerVariables(env)])

    test('with env variables', async () => {
      const env = {
        [CustomerVariableName.AgentDownloadPath]: 'greiodsfkljlds',
        [CustomerVariableName.RoutePrefix]: 'eifjdsnmzxcn',
        [CustomerVariableName.GetResultPath]: 'eiwflsdkadlsjdsa',
        [CustomerVariableName.IngressBaseHost]: 'ingress.test.com',
      }

      const customerVariables = getHeaderCustomerVariables(env)

      expect(await getAgentDownloadUri(customerVariables)).toBe('eifjdsnmzxcn/greiodsfkljlds')
      expect(await getResultUri(customerVariables)).toBe('eifjdsnmzxcn/eiwflsdkadlsjdsa')
      expect(await getStatusUri(customerVariables)).toBe('eifjdsnmzxcn/status')
      expect(await getIngressBaseHost(customerVariables)).toBe('ingress.test.com')
    })

    test('with empty env', async () => {
      const customerVariables = getHeaderCustomerVariables({})

      expect(await getAgentDownloadUri(customerVariables)).toBe('fpjs/agent')
      expect(await getResultUri(customerVariables)).toBe('fpjs/resultId')
      expect(await getStatusUri(customerVariables)).toBe('fpjs/status')
      expect(await getIngressBaseHost(customerVariables)).toBe('api.fpjs.io')
    })

    test('with empty ingress host, as set by the default ARM template parameter', async () => {
      const customerVariables = getHeaderCustomerVariables({ [CustomerVariableName.IngressBaseHost]: '' })

      expect(await getIngressBaseHost(customerVariables)).toBe('api.fpjs.io')
    })
  })
})
