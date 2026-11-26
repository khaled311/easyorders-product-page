export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'parse'

/** One error type for every failure mode, so the UI can branch on `kind` / `status`. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | undefined

  constructor(kind: ApiErrorKind, message: string, status?: number, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }

  get isNotFound(): boolean {
    return this.kind === 'http' && this.status === 404
  }

  /** Client errors won't succeed on retry; network/5xx/timeouts might. */
  get isRetryable(): boolean {
    if (this.kind === 'http') return this.status === undefined || this.status >= 500
    return this.kind !== 'parse'
  }
}

interface GetJsonOptions {
  signal?: AbortSignal
  timeoutMs?: number
}

export async function getJson(url: string, { signal, timeoutMs = 10_000 }: GetJsonOptions = {}) {
  const timeout = AbortSignal.timeout(timeoutMs)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  let response: Response
  try {
    response = await fetch(url, { signal: combined, headers: { Accept: 'application/json' } })
  } catch (error) {
    if (signal?.aborted) throw error // caller cancelled (e.g. React Query) — not our error
    if (timeout.aborted)
      throw new ApiError('timeout', 'The request timed out.', undefined, { cause: error })
    throw new ApiError('network', 'Network error. Check your connection.', undefined, {
      cause: error,
    })
  }

  if (!response.ok) {
    throw new ApiError('http', `Request failed with status ${response.status}.`, response.status)
  }

  try {
    return (await response.json()) as unknown
  } catch (error) {
    throw new ApiError('parse', 'The server returned an invalid response.', response.status, {
      cause: error,
    })
  }
}
