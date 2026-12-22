'use client'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'

import NavLink from './NavLinks'
import SearchCoin from './SearchCoin'

const Header = () => {
  return (
    <header>
      <div className='main-container inner'>
        <Link href='/'>
          <Image src='/logo.svg' alt='CoinPulse logo' width={132} height={45} />
        </Link>

        <nav>
          <NavLink href='/' className='is-home'>
            Home
          </NavLink>

          <SearchCoin />

          <NavLink href='/coins'>All Coins</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header
