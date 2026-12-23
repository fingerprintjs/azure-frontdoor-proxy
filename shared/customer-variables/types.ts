export enum CustomerVariableName {
  RoutePrefix = 'fpjs_route_prefix',
  GetResultPath = 'fpjs_get_result_path',
  PreSharedSecret = 'fpjs_pre_shared_secret',
  AgentDownloadPath = 'fpjs_agent_download_path',
  IngressBaseHost = 'fpjs_ingress_base_host',
}

/**
 * Variables meant only for internal testing. They are not shown on the status page.
 * */
export const internalVariables: ReadonlySet<CustomerVariableName> = new Set([CustomerVariableName.IngressBaseHost])

export type CustomerVariableValue = string | null | undefined

export type CustomerVariablesRecord = Record<CustomerVariableName, CustomerVariableValue>

export interface CustomerVariableProvider {
  readonly name: string

  getVariable: (variable: CustomerVariableName) => Promise<CustomerVariableValue>
}
