type OHLCData = [number, number, number, number, number]

// interface NextPageProps {
//   params: Promise<{ [key: string]: string }>
//   searchParams: Promise<{ [key: string]: string | string[] | undefined }>
// }

interface NextPageProps {
  params: Promise<{ [key: string]: string }>
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}
interface CandlestickChartProps {
  data?: OHLCData[]
  liveOhlcv?: OHLCData | null
  coinId: string
  height?: number
  children?: React.ReactNode
  mode?: 'historical' | 'live'
  initialPeriod?: Period
  liveInterval: '1s' | '1m'
  setLiveInterval: (interval: '1s' | '1m') => void
}

interface ConverterProps {
  symbol: string
  icon: string
  priceList: Record<string, number>
}

interface Ticker {
  market: {
    name: string
  }
  base: string
  target: string
  converted_last: {
    usd: number
  }
  timestamp: string
  trade_url: string
}

type Period = 'daily' | 'weekly' | 'monthly' | '3months' | '6months' | 'yearly' | 'max'

interface CoinMarketData {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  market_cap: number
  market_cap_rank: number
  fully_diluted_valuation: number
  total_volume: number
  high_24h: number
  low_24h: number
  price_change_24h: number
  price_change_percentage_24h: number
  market_cap_change_24h: number
  market_cap_change_percentage_24h: number
  circulating_supply: number
  total_supply: number
  max_supply: number
  ath: number
  ath_change_percentage: number
  ath_date: string
  atl: number
  atl_change_percentage: number
  atl_date: string
  last_updated: string
}

interface TrendingCoin {
  item: {
    id: string
    name: string
    symbol: string
    market_cap_rank: number
    thumb: string
    large: string
    data: {
      price: number
      price_change_percentage_24h: {
        usd: number
      }
    }
  }
}

interface SearchCoin {
  id: string
  name: string
  symbol: string
  market_cap_rank: number | null
  thumb: string
  large: string
  data: {
    price?: number
    price_change_percentage_24h: number
  }
}

// Chart Section Props (used in ChartSection.tsx)
interface ChartSectionProps {
  coinData: {
    image: { large: string }
    name: string
    symbol: string
    market_data: {
      current_price: { usd: number }
    }
  }
  coinOHLCData: OHLCData[]
  coinId: string
}

interface TopGainersLosers {
  id: string
  name: string
  symbol: string
  image: string
  price: number
  priceChangePercentage24h: number
}

interface TopGainersLosersResponse {
  id: string
  name: string
  symbol: string
  image: string
  usd: number
  usd_24h_change: number
  usd_24h_vol: number
  market_cap_rank: number
}

interface PriceData {
  usd: number
}

interface Trade {
  price?: number
  timestamp?: number
  type?: string
  amount?: number
  value?: number
}

interface ExtendedPriceData {
  usd: number
  coin?: string
  price?: number
  change24h?: number
  marketCap?: number
  volume24h?: number
  timestamp?: number
}

interface WebSocketMessage {
  type?: string
  c?: string
  ch?: string
  i?: string
  p?: number
  pp?: number
  pu?: number
  m?: number
  v?: number
  vo?: number
  o?: number
  h?: number
  l?: number
  t?: number
  to?: number
  ty?: string
  channel?: string
  identifier?: string
}

interface CoinDetailsData {
  id: string
  name: string
  symbol: string
  asset_platform_id?: string | null
  detail_platforms?: Record<
    string,
    {
      geckoterminal_url: string
      contract_address: string
    }
  >
  image: {
    large: string
    small: string
  }
  market_data: {
    current_price: {
      usd: number
      [key: string]: number
    }
    price_change_24h_in_currency: {
      usd: number
    }
    price_change_percentage_24h_in_currency: {
      usd: number
    }
    price_change_percentage_30d_in_currency: {
      usd: number
    }
    market_cap: {
      usd: number
    }
    total_volume: {
      usd: number
    }
  }
  market_cap_rank: number
  description: {
    en: string
  }
  links: {
    homepage: string[]
    blockchain_site: string[]
    subreddit_url: string
  }
  tickers: Ticker[]
}

interface LiveDataProps {
  coinId: string
  poolId: string
  coin: CoinDetailsData
  coinOHLCData?: OHLCData[]
  children?: React.ReactNode
}

interface LiveCoinHeaderProps {
  name: string
  image: string
  livePrice?: number
  livePriceChangePercentage24h: number
  priceChangePercentage30d: number
  priceChange24h: number
}

interface Kategory {
  name: string
  top_3_coins: string[]
  market_cap_change_24h: number
  market_cap: number
  volume_24h: number
  top_3_coins_id: string[]
}

interface UseCoinGeckoWebSocketProps {
  coinId: string
  poolId: string
  liveInterval?: '1s' | '1m'
}

interface UseCoinGeckoWebSocketReturn {
  price: ExtendedPriceData | null
  trades: TraBinanceTradede[]
  ohlcv: OHLCData | null
  isConnected: boolean
}

interface DataTableColumn<T> {
  header: React.ReactNode
  cell: (row: T, index: number) => React.ReactNode
  headClassName?: string
  cellClassName?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  rowKey: (row: T, index: number) => React.Key
  tableClassName?: string
  headerClassName?: string
  headerRowClassName?: string
  headerCellClassName?: string
  bodyRowClassName?: string
  bodyCellClassName?: string
}

type ButtonSize = 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'

type PaginationLinkProps = {
  isActive?: boolean
  size?: ButtonSize
} & React.ComponentProps<'a'>

interface Pagination {
  currentPage: number
  totalPages: number
  hasMorePages: boolean
}

interface HeaderProps {
  trendingCoins: TrendingCoin[]
}

type SearchItemCoin = SearchCoin | TrendingCoin['item']

interface SearchItemProps {
  coin: SearchItemCoin
  onSelect: (coinId: string) => void
  isActiveName: boolean
}

interface CoinGeckoErrorBody {
  error?: string
}

interface BinanceErrorBody {
  code?: number
  msg?: string
}
type QueryParams = Record<string, string | number | boolean | undefined>

interface PoolData {
  id: string
  address: string
  name: string
  network: string
}

import type { UTCTimestamp } from 'lightweight-charts'

export type BinanceInterval =
  | '1s'
  | '1m'
  | '3m'
  | '5m'
  | '15m'
  | '30m'
  | '1h'
  | '2h'
  | '4h'
  | '6h'
  | '8h'
  | '12h'
  | '1d'
  | '3d'
  | '1w'
  | '1M'

export interface UseBinanceWebSocketProps {
  /** Spot symbol, e.g. 'BTCUSDT' (case-insensitive) */
  symbol: string
  interval?: BinanceInterval
  maxTrades?: number
}

export interface UseBinanceWebSocketReturn {
  price: BinancePriceData | null
  trades: BinanceTrade[]
  /** Latest live candle. Pass straight to series.update() */
  ohlcv: BinanceCandle | null
  isConnected: boolean
}

export interface BinancePriceData {
  symbol: string
  usd: number // last price
  priceChange24h: number
  priceChangePercent24h: number
  high24h: number
  low24h: number
  volume24h: number // base asset
  quoteVolume24h: number // quote asset (USDT)
  timestamp: number // ms
}

export interface BinanceTrade {
  id: number
  price: number
  amount: number
  value: number // price * amount
  timestamp: number // ms
  type: 'buy' | 'sell' // taker side
}

/** Compatible with lightweight-charts OhlcData (extra fields are ignored by the chart) */
export interface BinanceCandle {
  time: UTCTimestamp // seconds
  open: number
  high: number
  low: number
  close: number
  volume: number
  isClosed: boolean
}

/* ---------- Raw Binance payloads ---------- */

export interface BinanceStreamEnvelope<T = BinanceStreamEvent> {
  stream: string
  data: T
}

export interface BinanceTradeEvent {
  e: 'trade'
  E: number
  s: string
  t: number // trade id
  p: string // price
  q: string // quantity
  T: number // trade time
  m: boolean // true => buyer is the maker => taker SOLD
}

export interface BinanceTickerEvent {
  e: '24hrTicker'
  E: number
  s: string
  p: string // price change
  P: string // price change percent
  c: string // last price
  h: string // high
  l: string // low
  v: string // base volume
  q: string // quote volume
}

export interface BinanceKlineEvent {
  e: 'kline'
  E: number
  s: string
  k: {
    t: number // open time (ms)
    T: number // close time (ms)
    i: string // interval
    o: string
    c: string
    h: string
    l: string
    v: string
    x: boolean // is this kline closed?
  }
}

export type BinanceStreamEvent = BinanceTradeEvent | BinanceTickerEvent | BinanceKlineEvent

/** Row returned by GET /api/v3/klines */
export type BinanceKlineRow = [
  number, // 0 open time
  string, // 1 open
  string, // 2 high
  string, // 3 low
  string, // 4 close
  string, // 5 volume
  number, // 6 close time
  ...unknown[],
]
