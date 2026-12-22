'use client'
import { cn } from 'cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'

interface NavLinkProps {
  href: string
  className?: string
  children: ReactNode
}

const ActiveNavLink = ({ href, className, children }: NavLinkProps) => {
  const pathname = usePathname()

  return (
    <Link href={href} className={cn('nav-link', className, { 'is-active': pathname === href })}>
      {children}
    </Link>
  )
}

const NavLink = (props: NavLinkProps) => (
  <Suspense
    fallback={
      <Link href={props.href} className={cn('nav-link', props.className)}>
        {props.children}
      </Link>
    }
  >
    <ActiveNavLink {...props} />
  </Suspense>
)

export default NavLink
