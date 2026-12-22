'use client'

import { useEffect, useState } from 'react'
import type { UTCTimestamp } from 'lightweight-charts'
import type {
  BinanceCandle,
  BinancePriceData,
  BinanceStreamEnvelope,
  BinanceStreamEvent,
  BinanceTrade,
  UseBinanceWebSocketProps,
  UseBinanceWebSocketReturn,
} from '@/type'

const WS_BASE = 'wss://stream.binance.com:9443/stream'

export const useBinanceWebSocket = ({
  symbol,
  interval = '1m',
  maxTrades = 7,
}: UseBinanceWebSocketProps): UseBinanceWebSocketReturn => {
  const [price, setPrice] = useState<BinancePriceData | null>(null)
  const [trades, setTrades] = useState<BinanceTrade[]>([])
  const [ohlcv, setOhlcv] = useState<BinanceCandle | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!symbol) return

    const s = symbol.toLowerCase()
    const streams = [`${s}@ticker`, `${s}@trade`, `${s}@kline_${interval}`].join('/')
    const url = `${WS_BASE}?streams=${streams}`

    let ws: WebSocket | null = null
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let retries = 0
    let disposed = false

    queueMicrotask(() => {
      setPrice(null)
      setTrades([])
      setOhlcv(null)
    })

    const handleEvent = (evt: BinanceStreamEvent) => {
      switch (evt.e) {
        case '24hrTicker':
          setPrice({
            symbol: evt.s,
            usd: Number(evt.c),
            priceChange24h: Number(evt.p),
            priceChangePercent24h: Number(evt.P),
            high24h: Number(evt.h),
            low24h: Number(evt.l),
            volume24h: Number(evt.v),
            quoteVolume24h: Number(evt.q),
            timestamp: evt.E,
          })
          break
        case 'trade': {
          const p = Number(evt.p)
          const q = Number(evt.q)
          const trade: BinanceTrade = {
            id: evt.t,
            price: p,
            amount: q,
            value: p * q,
            timestamp: evt.T,
            type: evt.m ? 'sell' : 'buy',
          }
          setTrades(prev => [trade, ...prev].slice(0, maxTrades))
          break
        }

        case 'kline': {
          const k = evt.k
          setOhlcv({
            time: Math.floor(k.t / 1000) as UTCTimestamp,
            open: Number(k.o),
            high: Number(k.h),
            low: Number(k.l),
            close: Number(k.c),
            volume: Number(k.v),
            isClosed: k.x,
          })
          break
        }
      }
    }

    const connect = () => {
      ws = new WebSocket(url)

      ws.onopen = () => {
        retries = 0
        setIsConnected(true)
      }

      ws.onmessage = (event: MessageEvent<string>) => {
        try {
          const msg = JSON.parse(event.data) as BinanceStreamEnvelope
          if (msg?.data?.e) handleEvent(msg.data)
        } catch (error) {
          // ignore malformed frames
        }
      }

      ws.onerror = () => ws?.close()

      ws.onclose = () => {
        setIsConnected(false)
        if (disposed) return
        // Binance drops connections every 24h, so always reconnect with backoff
        retryTimer = setTimeout(connect, Math.min(1000 * 2 ** retries++, 15000))
      }
    }

    connect()

    return () => {
      disposed = true
      clearTimeout(retryTimer)
      ws?.close()
    }
  }, [symbol, interval, maxTrades])

  return { price, trades, ohlcv, isConnected }
}
