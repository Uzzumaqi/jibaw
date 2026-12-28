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
  const [orders, setOrders] = useState([])

  useEffect(() => {
    let alive = true
    async function check() {
      try {
        const mine = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
        if (!mine.length) { if (alive) setOrders([]); return }
        const list = await fetch('/api/orders').then(r => r.json())
        const arr = Array.isArray(list) ? list : list.orders || []
        const active = mine
          .map(myO => arr.find(o => o.id === myO.id))
          .filter(o => o && o.status !== 'delivered' && o.status !== 'cancelled')
        const delivered = mine
          .map(myO => arr.find(o => o.id === myO.id))
          .filter(o => o && o.status === 'delivered')
        if (delivered.length) {
          const rateOrders = JSON.parse(localStorage.getItem('jibaw_rate_orders') || '[]')
          const merged = [...delivered.map(o => ({ id: o.id })), ...rateOrders]
            .filter((o, i, a) => a.findIndex(x => x.id === o.id) === i)
            .slice(0, 10)
          localStorage.setItem('jibaw_rate_orders', JSON.stringify(merged))
        }
        const stillMine = mine.filter(myO => active.some(o => o.id === myO.id))
        if (stillMine.length !== mine.length) {
          localStorage.setItem('jibaw_my_orders', JSON.stringify(stillMine))
          if (!stillMine.length) {
            localStorage.removeItem('jibaw_last_order_id')
            localStorage.removeItem('jibaw_last_branches')
          }
        }
        if (alive) setOrders(active)
      } catch {}
    }
    check()
    const t = setInterval(check, 15000)
    window.addEventListener('focus', check)
    return () => { alive = false; clearInterval(t); window.removeEventListener('focus', check) }
  }, [pathname])

  if (!orders.length) return null
  if (pathname?.startsWith('/admin')) return null
  if (pathname === '/ay-haja' || pathname === '/checkout') return null
  if (orders.length === 1 && pathname === `/track/${orders[0].id}`) return null

  const many = orders.length > 1
  const href = many ? '/checkout#my-orders' : `/track/${orders[0].id}`

  return (
    <a href={href} className="fixed bottom-[72px] left-3 md:left-5 z-50 flex items-center gap-2 bg-white border border-orange-100 rounded-full pl-3 pr-2 py-1.5 shadow-xl cursor-pointer active:scale-95 transition">
      <span className="relative grid place-items-center w-7 h-7 rounded-full bg-[#FF6B00] text-white text-sm shrink-0">
        📦
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500 border border-white animate-pulse" />
      </span>
      <span className="leading-none text-right">
        <span className="block font-black text-[13px] text-[#1A1A1A]">
          {many ? `تتبع طلباتي (${orders.length})` : 'تتبع طلبي'}
        </span>
        <span className="block text-[10px] font-bold text-gray-500 mt-0.5">
          {many ? 'عندك طلبات خدامين' : STATUS_LABELS[orders[0].status] || 'طلبك خدام'}
        </span>
      </span>
    </a>
  )
}