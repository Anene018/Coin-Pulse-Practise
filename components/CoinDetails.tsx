import Link from 'next/link'

import { fetcher, getPools } from '@/lib/CoinGecko.actions'
import { CoinDetailsData, NextPageProps, OHLCData } from '@/type'
import { ArrowUpRight } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import LiveDataWrapper from '@/components/LiveDataWrapper'
import Converter from '@/components/Converter'

const CoinDetailsSkeleton = () => (
  <>
    <section className='primary'>
      <div className='bg-dark-400 h-64 animate-pulse rounded-xl' />
      <div className='bg-dark-400 mt-6 h-[560px] animate-pulse rounded-xl' />
    </section>

    <section className='secondary'>
      <div className='bg-dark-400 h-80 animate-pulse rounded-xl' />
      <div className='bg-dark-400 mt-6 h-96 animate-pulse rounded-xl' />
    </section>
  </>
)

const CoinDetails = async ({ params }: Pick<NextPageProps, 'params'>) => {
  const { id } = await params

  const [coinData, coinOHLCData] = await Promise.all([
    // we fetched data that does not change often
    fetcher<CoinDetailsData>(`/coins/${id}`, {
      dex_pair_format: 'contract_address',
    }),

    // we are fetching data for the candle that is OCHL data
    fetcher<OHLCData>(`/coins/${id}/ohlc`, {
      vs_currency: 'usd',
      days: 1,
    }),
  ])

  const platform = coinData.asset_platform_id
    ? coinData.detail_platforms?.[coinData.asset_platform_id]
    : null

  const network = platform?.geckoterminal_url.split('/')[3] || null
  const contractAddress = platform?.contract_address || null

  const pools = await getPools(id, network, contractAddress)

  const coinDetail = [
    {
      label: 'Market cap',
      value: formatCurrency(coinData.market_data.market_cap.usd),
    },
    {
      label: 'Market cap  Rank',
      value: `# ${coinData.market_cap_rank}`,
    },
    {
      label: 'Total Volume',
      value: formatCurrency(coinData.market_data.total_volume.usd),
    },
    {
      label: 'Website',
      value: '-',
      link: coinData.links.homepage,
      linkText: 'HomePage',
    },
    {
      label: 'Explorer',
      value: '-',
      link: coinData.links.blockchain_site[0],
      linkText: 'Explorer',
    },
    {
      label: 'Community',
      value: '-',
      link: coinData.links.subreddit_url,
      linkText: 'Community',
    },
  ]

  return (
    <>
      <section className='primary'>
        <LiveDataWrapper coinId={id} poolId={pools.id} coin={coinData} coinOHLCData={coinOHLCData}>
          <h4>Exhange Listings</h4>
        </LiveDataWrapper>
      </section>

      <section className='secondary'>
        <Converter
          symbol={coinData.symbol}
          icon={coinData.image.small}
          priceList={coinData.market_data.current_price}
        />

        <div className='details'>
          <h4>Coins Details </h4>

          <ul className='details-grid'>
            {coinDetail.map(({ label, value, link, linkText }, index) => (
              <li key={index}>
                <p className={label}>{label}</p>

                {link ? (
                  <div className='link'>
                    <Link href={link} target='_blank'>
                      {linkText || value}
                    </Link>
                    <ArrowUpRight size={16} />
                  </div>
                ) : (
                  <p className='text-base font-medium'>{value}</p>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* <p>Top Gainers and Losers Component </p> */}
      </section>
    </>
  )
}

export { CoinDetails, CoinDetailsSkeleton }
