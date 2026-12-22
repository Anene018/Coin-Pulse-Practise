'use server'

import type { UTCTimestamp } from 'lightweight-charts'
import type { BinanceCandle, BinanceInterval, BinanceKlineRow } from '@/type'

import { BinanceErrorBody, QueryParams } from '@/type'
import qs from 'query-string'

export async function binanceFetcher<T>(
  endpoint: string,
  params?: QueryParams,
  revalidate = 60,
): Promise<T> {
  const BASE_URL = process.env.BINANCE_BASE_URL || 'https://api.binance.com'

  const url = qs.stringifyUrl(
    {
      url: `${BASE_URL!.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`,
      query: params,
    },
    { skipEmptyString: true, skipNull: true },
  )

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    } as Record<string, string>,
    next: { revalidate },
  })

  if (!response.ok) {
    const errorBody: BinanceErrorBody = await response.json().catch(() => ({}))

    const detail = errorBody.msg
      ? `${errorBody.msg}${errorBody.code ? ` (${errorBody.code})` : ''}`
      : response.statusText

    throw new Error(`Binance API Error ${response.status}: ${detail}`)
  }

  return response.json() as Promise<T>
}

export async function fetchKlines(
  symbol: string,
  interval: BinanceInterval,
  limit = 500,
): Promise<BinanceCandle[]> {
  const res = await fetch(
    `https://api.binance.com/api/v3/klines?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=${limit}`,
  )
  if (!res.ok) throw new Error(`Binance klines failed: ${res.status}`)

  const rows = (await res.json()) as BinanceKlineRow[]
  return rows.map(r => ({
    time: Math.floor(r[0] / 1000) as UTCTimestamp,
    open: Number(r[1]),
    high: Number(r[2]),
    low: Number(r[3]),
    close: Number(r[4]),
    volume: Number(r[5]),
    isClosed: true,
  }))
}
