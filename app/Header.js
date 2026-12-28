'use client'
import { useEffect, useRef, useState } from 'react'
import CartBadge from './CartBadge'
import HeaderSearch from './HeaderSearch'
import LocationSelector from './LocationSelector'

export default function Header() {
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const acc = useRef(0)

  useEffect(() => {
    lastY.current = window.scrollY

    function onScroll() {
      const y = window.scrollY
      const diff = y - lastY.current
      lastY.current = y

      if (y < 80) {
        setHidden(false)
        acc.current = 0
        return
      }

      if ((diff > 0 && acc.current < 0) || (diff < 0 && acc.current > 0)) {
        acc.current = 0
      }
      acc.current += diff

      if (acc.current > 50) {
        setHidden(true)
        acc.current = 0
      } else if (acc.current < -25) {
        setHidden(false)
        acc.current = 0
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-3 z-50 w-full max-w-[1440px] mx-auto px-4 md:px-6 xl:px-10 overflow-visible transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] will-change-[transform,opacity] ${
        hidden
          ? '-translate-y-[calc(100%+20px)] opacity-0 pointer-events-none'
          : 'translate-y-0 opacity-100 pointer-events-auto'
      }`}
    >
      <div className="w-full bg-white rounded-[24px] shadow-sm border border-orange-100 px-3 md:px-5 py-2.5 overflow-visible">
        <div className="flex items-center gap-2 md:gap-3 overflow-visible">
          <a href="/" className="shrink-0 cursor-pointer">
            <img src="/logo.jpeg" alt="Jibaw" className="h-11 md:h-14 w-auto object-contain mix-blend-multiply" />
          </a>

          <div className="hidden md:block flex-1 min-w-0 overflow-visible">
            <HeaderSearch />
          </div>

          <div className="mr-auto md:mr-0 shrink-0 whitespace-nowrap">
            <LocationSelector />
          </div>

          <div className="shrink-0">
            <a href="/checkout" className="relative bg-jibaw text-white px-4 py-2 rounded-full font-bold text-sm md:text-base inline-flex items-center overflow-visible cursor-pointer ml-2 whitespace-nowrap">
              <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 md:h-4 w-auto object-contain mix-blend-screen" />
              <CartBadge />
            </a>
          </div>
        </div>

        <div className="md:hidden mt-2.5 overflow-visible">
          <HeaderSearch />
        </div>
      </div>
    </header>
  )
}