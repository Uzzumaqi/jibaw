'use client'
import { useEffect, useRef, useState } from 'react'
import CartBadge from './CartBadge'
import HeaderSearch from './HeaderSearch'
import LocationSelector from './LocationSelector'

export default function Header() {
  const [compact, setCompact] = useState(false)
  const lastY = useRef(0)
  const acc = useRef(0)
  const lockUntil = useRef(0)

  useEffect(() => {
    lastY.current = window.scrollY

    function onScroll() {
      const y = window.scrollY
      const diff = y - lastY.current
      lastY.current = y

      if (Date.now() < lockUntil.current) {
        acc.current = 0
        return
      }

      if (y < 80) {
        setCompact(false)
        acc.current = 0
        return
      }

      if (Math.sign(diff) !== Math.sign(acc.current)) acc.current = diff
      else acc.current += diff

      if (acc.current > 220) {
        setCompact(true)
        acc.current = 0
        lockUntil.current = Date.now() + 1200
      } else if (acc.current < -350) {
        setCompact(false)
        acc.current = 0
        lockUntil.current = Date.now() + 1200
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function expand() {
    lockUntil.current = Date.now() + 1200
    acc.current = 0
    setCompact(false)
  }

  return (
    <header className="sticky top-3 z-50 px-3 md:px-6 overflow-visible">
      <div className={`ml-auto bg-white rounded-[24px] shadow-sm border border-orange-100 px-3 md:px-5 py-2.5 overflow-visible transition-[max-width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${compact ? 'max-w-[104px]' : 'max-w-[1240px]'}`}>
        <div className="flex items-center gap-2 md:gap-3 overflow-visible">
          <a href="/" onClick={e => { if (compact) { e.preventDefault(); expand() } }} className="shrink-0 cursor-pointer">
            <img src="/logo.jpeg" alt="Jibaw" className={`w-auto object-contain mix-blend-multiply transition-[height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${compact ? 'h-9' : 'h-11 md:h-14'}`} />
          </a>

          <div className={`flex items-center gap-2 md:gap-3 flex-1 min-w-0 overflow-visible transition-all duration-500 ${compact ? 'opacity-0 -translate-x-3 pointer-events-none' : 'opacity-100 translate-x-0 delay-200'}`}>
            <div className="hidden md:block flex-1 min-w-0">
              <HeaderSearch />
            </div>

            <div className="mr-auto md:mr-0 shrink-0">
              <LocationSelector />
            </div>

            <a href="/checkout" className="relative bg-jibaw text-white px-4 py-2 rounded-full font-bold text-sm md:text-base inline-flex items-center overflow-visible shrink-0 cursor-pointer ml-2">
              <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 md:h-4 w-auto object-contain" />
              <CartBadge />
            </a>
          </div>
        </div>

        <div className={`md:hidden overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${compact ? 'max-h-0 opacity-0 mt-0' : 'max-h-16 opacity-100 mt-2.5'}`}>
          <HeaderSearch />
        </div>
      </div>
    </header>
  )
}