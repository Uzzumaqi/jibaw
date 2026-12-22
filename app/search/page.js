'use client'
import { useEffect, useState, useRef, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const BRANCH_NAMES = {
  makla: 'الأكل',
  saydaliya: 'أدوية / صيدلية',
  ba9ala: 'تقضية / بقالة',
  electroniques: 'إلكترونيات',
  kotob: 'كتب',
}

const BRANCH_EMOJI = {
  makla: '🍲',
  saydaliya: '💊',
  ba9ala: '🧺',
  electroniques: '📱',
  kotob: '📚',
}

function SearchContent() {
  const searchParams = useSearchParams()
  const q = searchParams.get('q') || ''
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  useEffect(() => {
    async function load() {
      if (!q) { setItems([]); setLoading(false); return }
      setLoading(true)
      const { data } = await supabase
        .from('menu_items')
        .select('*')
        .eq('is_available', true)
        .or(`name.ilike.%${q}%,description.ilike.%${q}%`)
        .order('branch')
      setItems(data || [])
      setLoading(false)
    }
    load()
  }, [q])

  function addToCart(item) {
    const found = cart.find(i => i.id === item.id)
    let next
    if (found) {
      next = cart.map(i => i.id === item.id ? { ...i, qty: (i.qty || 1) + 1 } : i)
    } else {
      next = [...cart, { ...item, qty: 1 }]
    }
    setCart(next)
    localStorage.setItem('jibaw_cart', JSON.stringify(next))

    // ===== NAFS L'NOTIFICATION DYAL BRANCH - L'FO9 - KAY-T-MSE7 MEN BE3D 4s =====
    setShowCart(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setShowCart(false), 4000)
  }

  const totalQty = cart.reduce((s, i) => s + (i.qty || 1), 0)

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto', fontFamily: 'sans-serif' }}>

      {/* ===== NOTIFICATION - L'FO9 TAHT NAV BAR - KAY-T-MSE7 MEN BE3D 4s ===== */}
      {cart.length > 0 && showCart && (
        <Link href="/checkout" style={{
          position: 'fixed',
          top: 80,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: '#5e5e5e',
          color: 'white',
          padding: '12px 18px',
          borderRadius: 999,
          textDecoration: 'none',
          fontWeight: 'bold',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          whiteSpace: 'nowrap',
        }}>
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 md:h-4 w-auto object-contain" /> عرض السلة ({totalQty}) →
          <span
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowCart(false); if (timerRef.current) clearTimeout(timerRef.current) }}
            style={{ background: 'transparent', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, cursor: 'pointer' }}
          >✕</span>
        </Link>
      )}

      <h1 style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 4 }}>نتائج البحث: {q}</h1>
      <p style={{ color: '#666', marginBottom: 16 }}>{loading ? 'جارٍ البحث...' : `${items.length} نتيجة`}</p>

      {loading && <p style={{ padding: '40px 0', textAlign: 'center', fontWeight: 'bold' }}>جارٍ البحث... 🔍</p>}

      {!loading && items.length === 0 && (
        <div style={{ background: 'white', borderRadius: 16, padding: 32, textAlign: 'center', border: '1px solid #ddd' }}>
          <p style={{ fontSize: 22, fontWeight: 'bold' }}>لا توجد نتائج لـ "{q}"</p>
          <p style={{ color: '#666', marginTop: 8 }}>جرّب كتابتها في "أي حاجة" وسنجلبها لك</p>
          <Link href="/ay-haja" style={{ display: 'block', marginTop: 16, background: '#F97316', color: 'white', padding: 16, borderRadius: 12, fontWeight: 'bold', textDecoration: 'none' }}>
            اطلبها في "أي حاجة" 📦
          </Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
        {items.map((item) => (
          <div key={item.id} style={{ border: '1px solid #ddd', borderRadius: 16, overflow: 'hidden', background: 'white', display: 'flex', flexDirection: 'column' }}>
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                style={{ width: '100%', height: 170, objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: 170, background: '#FFE4C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 }}>
                {BRANCH_EMOJI[item.branch] || '📦'}
              </div>
            )}
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
              <span style={{ fontSize: 11, background: '#FFF1E0', padding: '2px 8px', borderRadius: 20, fontWeight: 'bold', alignSelf: 'flex-start' }}>
                {BRANCH_NAMES[item.branch] || item.branch}
              </span>
              <b style={{ fontSize: 16 }}>{item.name}</b>
              <p style={{ margin: 0, color: '#666', fontSize: 13, flex: 1 }}>{item.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <b style={{ fontSize: 17 }}>{item.price} درهم</b>
                <button onClick={() => addToCart(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, width: 32, height: 32, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src="/plus.png"
                    alt="أضف"
                    style={{ width: 32, height: 32, display: 'block', objectFit: 'contain' }}
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 7EYEDNA L'BOUTON L'9DIM LI KAN L'TEHT - MA-B9ACH */}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', fontWeight: 'bold' }}>جارٍ البحث...</div>}>
      <SearchContent />
    </Suspense>
  )
}