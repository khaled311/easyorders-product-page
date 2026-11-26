import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/test/server'
import { ApiError, getJson } from '../http'

const URL = 'https://example.test/data'

describe('getJson', () => {
  it('returns the parsed body', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })))
    await expect(getJson(URL)).resolves.toEqual({ ok: true })
  })

  it('reports HTTP and parse errors as ApiError', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 503 })))
    await expect(getJson(URL)).rejects.toMatchObject({ kind: 'http', status: 503 })

    server.use(http.get(URL, () => new HttpResponse('not json', { status: 200 })))
    const error = await getJson(URL).catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind: 'parse' })
  })

  it('still honours the caller’s signal where AbortSignal.any is missing (Safari < 17.4)', async () => {
    const original = Object.getOwnPropertyDescriptor(AbortSignal, 'any')
    Object.defineProperty(AbortSignal, 'any', { value: undefined, configurable: true })
    try {
      server.use(http.get(URL, () => HttpResponse.json({ ok: true })))
      const controller = new AbortController()
      controller.abort()
      await expect(getJson(URL, { signal: controller.signal })).rejects.toBeDefined()
      await expect(getJson(URL, { signal: new AbortController().signal })).resolves.toEqual({
        ok: true,
      })
    } finally {
      if (original) Object.defineProperty(AbortSignal, 'any', original)
    }
  })
})
