'use client'
import { useEffect, useState, Suspense } from 'react'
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

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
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
}

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto', fontFamily: 'sans-serif' }}>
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
                <button onClick={() => addToCart(item)} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}>
                  إضافة
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <Link href="/checkout" style={{ display: 'block', textAlign: 'center', background: '#111', color: 'white', padding: 15, borderRadius: 12, marginTop: 20, textDecoration: 'none' }}>
          عرض سلة التسوق ({cart.length}) →
        </Link>
      )}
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