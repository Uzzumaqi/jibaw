'use client'
import { useEffect, useState, useRef, useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const BRANCHES = {
  makla: { title: 'الأكل', emoji: '🍲' },
  saydaliya: { title: 'أدوية / صيدلية', emoji: '💊' },
  ba9ala: { title: 'تقضية / بقالة', emoji: '🧺' },
  electroniques: { title: 'إلكترونيات', emoji: '📱' },
  kotob: { title: 'كتب', emoji: '📚' },
}

// Tarjama dyal l'categories - li kat-kteb f Supabase -> chno y-ban l'client
const CATEGORY_LABELS = {
  ftour: 'فطور 🍳',
  ghda: 'غداء 🍲',
  '3cha': 'عشاء 🌙',
  snack: 'سناك 🍟',
  pizza: 'بيتزا 🍕',
  burger: 'برغر 🍔',
  tajine: 'طاجين 🥘',
  salade: 'سلطات 🥗',
  jus: 'عصائر 🧃',
  dessert: 'تحلية 🍰',
  adwiya: 'أدوية 💊',
  vitamines: 'فيتامينات 💪',
  ta9diya: 'تقضية 🧺',
  accessoires: 'إكسسوارات 🎧',
  audio: 'صوتيات 🔊',
  madrasa: 'مدرسة 🎒',
  fournitures: 'أدوات 📚',
}

export default function BranchPage() {
  const { branch } = useParams()
  const [items, setItems] = useState([])
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedCat, setSelectedCat] = useState('all')
  const timerRef = useRef(null)
  const info = BRANCHES[branch] || { title: branch, emoji: '📦' }

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('menu_items')
        .select('*')
        .eq('branch', branch)
        .eq('is_available', true)
        .order('name');
      setItems(data || [])
      setSelectedCat('all')
    }
    load()
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
    // Ila khrejna men l'page - n-7eydo l'timer
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [branch])

  // N-jebdo l'categories li kaynin f had l'branch - automatiquement men Supabase
  const categories = useMemo(() => {
    const uniq = [...new Set(items.map(i => i.category).filter(Boolean))]
    return uniq
  }, [items])

  // N-filteriw l'produits 7asab l'category li khtar l'client
  const filtered = selectedCat === 'all' ? items : items.filter(i => i.category === selectedCat)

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

    // ===== L'JADID - NOTIFICATION L'FO9 - KAY-T-MSE7 MEN BE3D 5s =====
    setShowCart(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setShowCart(false), 4000)
  }

  const totalQty = cart.reduce((s, i) => s + (i.qty || 1), 0)

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto', fontFamily: 'sans-serif' }}>

      {/* ===== NOTIFICATION - L'FO9 TAHT NAV BAR - KAY-T-MSE7 MEN BE3D 5s ===== */}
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
            style={{ background: 'rgba(255,255,255,0.25)', width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, cursor: 'pointer' }}
          >✕</span>
        </Link>
      )}

      <h1 style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 12 }}>{info.title}</h1>

      {/* ===== CATEGORIES - KAY-TLE3O MEN SUPABASE AUTOMATIQUEMENT ===== */}
      {categories.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <button onClick={() => setSelectedCat('all')} style={{
            padding: '8px 16px', borderRadius: 999, border: 'none', cursor: 'pointer', fontWeight: 'bold',
            background: selectedCat === 'all' ? '#F97316' : 'white',
            color: selectedCat === 'all' ? 'white' : '#333',
            boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
          }}>
            الكل ({items.length})
          </button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setSelectedCat(cat)} style={{
              padding: '8px 16px', borderRadius: 999, border: 'none', cursor: 'pointer', fontWeight: 'bold',
              background: selectedCat === cat ? '#F97316' : 'white',
              color: selectedCat === cat ? 'white' : '#333',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
            }}>
              {CATEGORY_LABELS[cat] || cat} ({items.filter(i => i.category === cat).length})
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && <p>لا توجد منتجات في هذا القسم.</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
        {filtered.map((item) => (
          <div key={item.id} style={{ border: '1px solid #ddd', borderRadius: 16, overflow: 'hidden', background: 'white', display: 'flex', flexDirection: 'column' }}>
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                style={{ width: '100%', height: 170, objectFit: 'contain' }}
              />
            ) : (
              <div style={{ width: '100%', height: 170, background: '#FFE4C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 }}>
                {info.emoji}
              </div>
            )}
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
              <b style={{ fontSize: 16 }}>{item.name}</b>
              <p style={{ margin: 0, color: '#666', fontSize: 13, flex: 1 }}>{item.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <b style={{ fontSize: 17, color: '#ff4d00'}}>{item.price} درهم</b>
                <button onClick={() => addToCart(item)} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}>
                  إضافة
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