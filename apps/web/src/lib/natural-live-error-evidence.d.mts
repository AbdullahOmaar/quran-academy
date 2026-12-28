export type NaturalRestResponse = { method?: string; path?: string; status?: number }
export type NaturalRequestFailure = { method?: string; path?: string; failure?: string }
export type NaturalBackendErrorEvidence = {
  hasBackendFailure: boolean
  backendErrorResponses: Array<{ method: string; path: string; status: number }>
  transportFailures: Array<{ method: string; path: string; failure: string }>
}
export function classifyNaturalBackendErrorEvidence(
  responses: readonly NaturalRestResponse[],
  requestFailures: readonly NaturalRequestFailure[],
  readOnlyRpcPaths: ReadonlySet<string> | readonly string[],
): NaturalBackendErrorEvidence
