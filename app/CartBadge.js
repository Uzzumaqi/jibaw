'use client'
import { useEffect, useState } from 'react'

export default function CartBadge() {
  const [count, setCount] = useState(0)

  const updateCount = () => {
    try {
      const saved = localStorage.getItem('jibaw_cart')
      if (saved) {
        const cart = JSON.parse(saved)
        const total = cart.reduce((s, i) => s + (i.qty || 1), 0)
        setCount(total)
      } else setCount(0)
    } catch { setCount(0) }
  }

  useEffect(() => {
    updateCount()
    window.addEventListener('cart-updated', updateCount)
    window.addEventListener('storage', updateCount)
    return () => {
      window.removeEventListener('cart-updated', updateCount)
      window.removeEventListener('storage', updateCount)
    }
  }, [])

  if (count === 0) return null

  return (
    <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[11px] font-bold min-w-[20px] h-5 rounded-full flex items-center justify-center px-1 border-2 border-white z-10">
      {count > 99 ? '99+' : count}
    </span>
  )
}