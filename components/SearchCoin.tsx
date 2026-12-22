'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { Command as CommandPrimitive } from 'cmdk'
import { useKey, useDebounce } from 'react-use'
import { ArrowDownRight, ArrowUpRight, Search } from 'lucide-react'

import { Command, CommandDialog, CommandEmpty, CommandList } from '@/components/ui/command'
import { getTopCoins, searchCoins } from '@/lib/CoinGecko.actions'
import { cn, formatPercentage } from '@/lib/utils'
import Image from 'next/image'

const SearchCoin = () => {
  const router = useRouter()
  const [open, setOpen] = useState<boolean>(false)
  const [search, setSearch] = useState<string>('')
  const [debounceSearch, setDebouncedSearch] = useState<string>('')

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: price >= 1000 ? 0 : price >= 1 ? 2 : 6,
    }).format(price)

  const PriceChange = ({ value }: { value: number | null }) => {
    if (value === null) return <span className='ml-6 w-20 text-slate-500'>-</span>

    const isTrendingUp = value > 0
    return (
      <div
        className={cn(
          'ml-6 flex w-20 items-center gap-1.5 text-sm font-medium',
          isTrendingUp ? 'text-green-500' : 'text-red-500',
        )}
      >
        {isTrendingUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        {formatPercentage(Math.abs(value))}
      </div>
    )
  }

  const query = search.trim()

  useDebounce(() => setDebouncedSearch(query), 300, [query])

  const isSearchKey = (event: KeyboardEvent) =>
    (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'

  useKey(isSearchKey, event => {
    event.preventDefault()
    setOpen(prev => !prev)
  })

  const {
    data: found,
    error,
    isLoading,
  } = useSWR(debounceSearch || null, searchCoins, {
    keepPreviousData: true,
    revalidateOnFocus: false,
  })

  const { data: topCoins = [] } = useSWR(open ? ['top-coins'] : null, () => getTopCoins(), {
    revalidateOnFocus: false,
  })

  const results = query ? (found ?? []) : topCoins
  const isSearching = query !== '' && (query !== debounceSearch || isLoading)

  const handleSelect = (coinId: string) => {
    router.push(`/coins/${coinId}`)
    setOpen(false)
  }
  return (
    <>
      <button type='button' onClick={() => setOpen(true)} aria-label='Search Coins'>
        <Search size={20} />
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title='Search Coins'
        description='Search for a coin name or symbol'
        className='top-[12%] translate-y-0 gap-0 overflow-hidden rounded-xl border border-[#252d3b] bg-[#161d29] p-0 sm:max-w-[560px]'
      >
        <Command shouldFilter={false} className='bg-transparent p-4'>
          <div className='flex items-center gap-3 border-b border-white/10 pb-3.5'>
            <CommandPrimitive.Input
              placeholder='Search Coin ....'
              value={search}
              onValueChange={setSearch}
              className='h-8 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-slate-400'
            />
            <button
              type='button'
              onClick={() => setDebouncedSearch(query)}
              className='flex h-8 items-center gap-1.5 rounded-lg bg-[#6edc2e] px-3.5 text-[13px] font-semibold text-[#0b1220] transition hover:brightness-110'
            >
              <Search size={14} />
              Search
            </button>
          </div>
          <CommandList className='custom-scrollbar max-h-[360px]'>
            <p className='pt-3.5 pb-3 text-[13px] text-slate-400'>
              {query ? 'Results' : 'Trending assets'}
            </p>
            {error && (
              <p className='py-6 text-center text-sm text-slate-400'>
                Something went wrong. Try again.
              </p>
            )}

            {query && !isSearching && !error && (
              <CommandEmpty className='text-slate-400'>No coins found.</CommandEmpty>
            )}

            {results.length > 0 &&
              results.map(coin => (
                <CommandPrimitive.Item
                  key={coin.id}
                  value={coin.id}
                  onSelect={() => handleSelect(coin.id)}
                  className='flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-3 text-white outline-none data-[selected=true]:bg-[#1c2253]'
                >
                  <Image
                    src={coin.thumb}
                    alt={coin.name}
                    width={28}
                    height={28}
                    className='size-7 rounded-full'
                  />

                  <span className='min-w-0 flex-1 truncate text-[15px] font-medium'>
                    {coin.name} ({coin.symbol.toUpperCase()})
                  </span>

                  <span className='w-24 text-right text-[15px] font-semibold'>
                    {coin.price !== null ? formatPrice(coin.price) : '-'}
                  </span>
                  <PriceChange value={coin.change24h} />
                </CommandPrimitive.Item>
              ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

export default SearchCoin
