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

      if (y < 80) {
        setCompact(false)
        acc.current = 0
        return
      }

      if (Date.now() < lockUntil.current) return

      acc.current = Math.max(0, acc.current + diff)

      if (acc.current > 220) {
        setCompact(true)
        acc.current = 0
        lockUntil.current = Date.now() + 2600
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function expand() {
    lockUntil.current = Date.now() + 1500
    acc.current = 0
    setCompact(false)
  }

  const item = (openDelay, closeDelay) =>
    `transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${compact ? `opacity-0 -translate-x-3 ${closeDelay}` : `opacity-100 translate-x-0 ${openDelay}`}`

  return (
    <header className="sticky top-3 z-50 px-3 md:px-6 overflow-visible">
      <div className={`ml-auto bg-white rounded-[24px] shadow-sm border border-orange-100 px-3 md:px-5 py-2.5 overflow-visible transition-[max-width] duration-1500 ease-[cubic-bezier(0.65,0,0.35,1)] ${compact ? 'max-w-[104px] delay-[900ms]' : 'max-w-[1240px]'}`}>
        <div className={`flex items-center gap-2 md:gap-3 overflow-visible transition-all duration-1500 ${compact ? 'justify-center delay-[900ms]' : ''}`}>
          <a href="/" onClick={e => { if (compact) { e.preventDefault(); expand() } }} className="shrink-0 cursor-pointer">
            <img src="/logo.jpeg" alt="Jibaw" className={`w-auto object-contain mix-blend-multiply transition-[height] duration-1500 ease-[cubic-bezier(0.65,0,0.35,1)] ${compact ? 'h-9 delay-[900ms]' : 'h-11 md:h-14'}`} />
          </a>

          <div className={`flex flex-1 items-center gap-2 md:gap-3 min-w-0 transition-[max-width] duration-1500 ease-[cubic-bezier(0.65,0,0.35,1)] ${compact ? 'max-w-0 overflow-hidden pointer-events-none delay-[900ms]' : 'max-w-full overflow-visible'}`}>
            <div className={`hidden md:block flex-1 min-w-0 ${item('delay-[900ms]', 'delay-[600ms]')}`}>
              <HeaderSearch />
            </div>

            <div className={`mr-auto md:mr-0 shrink-0 whitespace-nowrap ${item('delay-[1200ms]', 'delay-[300ms]')}`}>
              <LocationSelector />
            </div>

            <div className={`shrink-0 ${item('delay-[1500ms]', 'delay-0')}`}>
              <a href="/checkout" className="relative bg-jibaw text-white px-4 py-2 rounded-full font-bold text-sm md:text-base inline-flex items-center overflow-visible cursor-pointer ml-2 whitespace-nowrap">
                <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 md:h-4 w-auto object-contain mix-blend-screen" />
                <CartBadge />
              </a>
            </div>
          </div>
        </div>

        <div className={`md:hidden overflow-hidden transition-all duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)] ${compact ? 'max-h-0 opacity-0 mt-0 delay-[300ms]' : 'max-h-16 opacity-100 mt-2.5 delay-[900ms]'}`}>
          <HeaderSearch />
        </div>
      </div>
    </header>
  )
}