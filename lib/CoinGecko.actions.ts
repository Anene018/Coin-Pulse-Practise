'use server'
import { CoinGeckoErrorBody, PoolData, QueryParams } from '@/type'
import qs from 'query-string'

const BASE_URL = process.env.COINGECKO_BASE_URL
const API_KEY = process.env.COIN_GECKO_API_KEY

if (!BASE_URL) throw new Error('Missing COINGECKO_BASE_URL environment variable')
if (!API_KEY) throw new Error('Missing COIN_GECKO_API_KEY environment variable')

export async function fetcher<T>(
  endpoint: string,
  params?: QueryParams,
  revalidate = 60,
): Promise<T> {
  const url = qs.stringifyUrl(
    {
      url: `${BASE_URL!.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`,
      query: params,
    },
    { skipEmptyString: true, skipNull: true },
  )

  const response = await fetch(url, {
    headers: {
      'x-cg-demo-api-key': API_KEY,
      'Content-Type': 'application/json',
    } as Record<string, string>,
    next: { revalidate },
  })

  if (!response.ok) {
    const errorBody: CoinGeckoErrorBody = await response.json().catch(() => ({}))

    throw new Error(`API Error: ${response.status}: ${errorBody.error || response.statusText}`)
  }

  return response.json()
}

export async function getPools(
  id: string,
  network?: string | null,
  contractAddress?: string | null,
): Promise<PoolData> {
  const fallback: PoolData = {
    id: '',
    address: '',
    name: '',
    network: '',
  }

  if (network && contractAddress) {
    const poolData = await fetcher<{ data: PoolData[] }>(
      `/onchain/networks/${network}/tokens/${contractAddress}/pools`,
    )

    return poolData.data?.[0] ?? fallback
  }

  try {
    const poolData = await fetcher<{ data: PoolData[] }>('/onchain/search/pools', { query: id })

    return poolData.data?.[0] ?? fallback
  } catch {
    return fallback
  }
}

interface SearchCoin {
  id: string
  name: string
  symbol: string
  market_cap_rank: number | null
  thumb: string
}

interface MarketCoin {
  id: string
  current_price: number | null
  price_change_percentage_24h: number | null
}

export interface SearchCoinResult extends SearchCoin {
  price: number | null
  change24h: number | null
}

export async function searchCoins(query: string): Promise<SearchCoinResult[]> {
  const trimmed = query.trim()
  if (!trimmed) return []

  const { coins } = await fetcher<{ coins: SearchCoin[] }>(`/search`, {
    query: trimmed,
  })

  const topCoins = (coins ?? []).slice(0, 10)

  if (topCoins.length === 0) return []

  let marketData: MarketCoin[] = []

  try {
    marketData = await fetcher<MarketCoin[]>(`/coins/markets`, {
      vs_currency: 'usd',
      ids: topCoins.map(coin => coin.id).join(','),
    })
  } catch (error) {
    console.error('Failed to fetch prices for search results', error)
  }

  const marketById = new Map(marketData.map(item => [item.id, item]))

  return topCoins.map(coin => {
    const market = marketById.get(coin.id)
    return {
      ...coin,
      price: market?.current_price ?? null,
      change24h: market?.price_change_percentage_24h ?? null,
    }
  })
}

interface TopMarketCoin {
  id: string
  name: string
  symbol: string
  image: string
  market_cap_rank: number | null
  current_price: number | null
  price_change_percentage_24h: number | null
}

export async function getTopCoins(): Promise<SearchCoinResult[]> {
  const markets = await fetcher<TopMarketCoin[]>('/coins/markets', {
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: 10,
    page: 1,
  })

  return markets.map(coin => ({
    id: coin.id,
    name: coin.name,
    symbol: coin.symbol,
    thumb: coin.image,
    market_cap_rank: coin.market_cap_rank,
    price: coin.current_price,
    change24h: coin.price_change_percentage_24h,
  }))
}
