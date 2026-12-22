import { Suspense } from 'react'
import { NextPageProps } from '@/type'
import { CoinDetails, CoinDetailsSkeleton } from '@/components/CoinDetails'

const page = ({ params }: NextPageProps) => {
  return (
    <main id='coin-details-page'>
      <Suspense fallback={<CoinDetailsSkeleton />}>
        <CoinDetails params={params} />
      </Suspense>
    </main>
  )
}

export default page
