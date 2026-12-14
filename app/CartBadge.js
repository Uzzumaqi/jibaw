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
    <span style={{
      position: 'absolute',
      top: -8,
      left: -8,
      width: 20,
      height: 20,
      minWidth: 20,
      maxWidth: 32,
      background: '#FF6B00',
      color: '#fff',
      fontSize: 12,
      fontWeight: 800,
      fontFamily: 'Arial, sans-serif', // HNA L'FIX - machi Tajawal - 7it Tajawal kay-tle3 l'ra9m l'fo9
      lineHeight: 1,
      borderRadius: 999,
      display: 'grid',
      placeItems: 'center',
      textAlign: 'center',
      padding: 0,
      paddingBottom: 1, // bach y-hbet chwiya l'te7t - y-ji f l'wst b dhabt
      margin: 0,
      border: '1px solid #ffc400',
      boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
      zIndex: 20,
      pointerEvents: 'none',
      boxSizing: 'border-box',
      overflow: 'hidden',
    }}>
      {count > 99 ? '99+' : count}
    </span>
  )
}