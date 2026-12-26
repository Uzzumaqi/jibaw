'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const STATUS_LABELS = {
  new: 'وصلنا طلبك',
  preparing: 'كيتوجد دابا',
  delivering: 'ف الطريق ليك 🛵',
}

export default function TrackButton() {
  const pathname = usePathname()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    let alive = true

    async function check() {
      try {
        const mine = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
        if (!mine.length) {
          if (alive) setOrder(null)
          return
        }

        const list = await fetch('/api/orders').then(r => r.json())
        const arr = Array.isArray(list) ? list : list.orders || []

        const active = mine
          .map(myO => arr.find(o => o.id === myO.id))
          .filter(o => o && o.status !== 'delivered' && o.status !== 'cancelled')

        const stillMine = mine.filter(myO => active.some(o => o.id === myO.id))
        if (stillMine.length !== mine.length) {
          localStorage.setItem('jibaw_my_orders', JSON.stringify(stillMine))
          if (!stillMine.length) {
            localStorage.removeItem('jibaw_last_order_id')
            localStorage.removeItem('jibaw_last_branches')
          }
        }

        if (alive) setOrder(active[0] || null)
      } catch {}
    }

    check()
    const t = setInterval(check, 15000)
    window.addEventListener('focus', check)
    return () => {
      alive = false
      clearInterval(t)
      window.removeEventListener('focus', check)
    }
  }, [pathname])

  if (!order) return null
  if (pathname?.startsWith('/admin')) return null
  if (pathname === `/track/${order.id}`) return null

  return (
    <a
      href={`/track/${order.id}`}
      className="fixed bottom-24 left-4 md:left-6 z-50 flex items-center gap-2.5 bg-white border border-orange-100 rounded-full pl-4 pr-3 py-2.5 shadow-2xl shadow-orange-900/10 cursor-pointer active:scale-95 transition hover:-translate-y-0.5"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <span className="relative grid place-items-center w-9 h-9 rounded-full bg-[#FF6B00] text-white text-lg shrink-0">
        📦
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white animate-pulse" />
      </span>
      <span className="leading-none text-right">
        <span className="block font-black text-sm text-[#1A1A1A]">تتبع طلبي</span>
        <span className="block text-[11px] font-bold text-gray-500 mt-1">
          {STATUS_LABELS[order.status] || 'طلبك خدام'}
        </span>
      </span>
    </a>
  )
}