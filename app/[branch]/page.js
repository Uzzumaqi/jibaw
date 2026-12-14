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
  wroud: { title: 'ورود', emoji: '🌹' },
  cakes: { title: 'كيك / عيد ميلاد', emoji: '🎂' },
}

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
  bouquet: 'باقة ورد 💐',
  rose: 'ورد أحمر 🌹',
  single: 'وردة وحدة 🌷',
  combo: 'ورد + شوكولاطة 🍫🌹',
  newyear: 'رأس السنة 🎆',
  chocolat: 'كيك شوكولاطة 🍫',
  fruits: 'كيك فواكه 🍓',
  anniversaire: 'كيك عيد ميلاد 🎂',
  mini: 'كيك صغير 🧁',
  newyear_cake: 'كيك رأس السنة 🎆',
}

export default function BranchPage() {
  const { branch } = useParams()
  const [items, setItems] = useState([])
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedCat, setSelectedCat] = useState('all')
  const [expandedIds, setExpandedIds] = useState([])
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
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [branch])

  const categories = useMemo(() => {
    const uniq = [...new Set(items.map(i => i.category).filter(Boolean))]
    return uniq
  }, [items])

  const filtered = selectedCat === 'all' ? items : items.filter(i => i.category === selectedCat)

  function toggleDesc(id) {
    setExpandedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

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
    setShowCart(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setShowCart(false), 4000)
  }

  const totalQty = cart.reduce((s, i) => s + (i.qty || 1), 0)

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto', fontFamily: 'sans-serif' }}>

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

      <h1 style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 12 }}>{info.title}</h1>

      {(branch === 'wroud' || branch === 'cakes') && (
        <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 16, padding: 14, marginBottom: 16, textAlign: 'center' }}>
          <b style={{ fontSize: 16 }}>🎆 رأس السنة - اطلب دابا قبل ما يساليو!</b>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#666' }}>التوصيل ف 25 دقيقة ف بني ملال - و نكتبو ليك الرسالة اللي بغيتي فابور</p>
        </div>
      )}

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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, alignItems: 'start' }}>
        {filtered.map((item) => {
          const isExpanded = expandedIds.includes(item.id)
          return (
            <div key={item.id} style={{
              border: '1px solid #eee',
              borderRadius: 20,
              overflow: 'hidden',
              background: 'white',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
              minHeight: 360,
            }}>
              {/* HNA L'FIX - TSWIRA KAT-3MER L'BOX KAMEL - COVER + CENTER + LAZY */}
              <div style={{ width: '100%', height: 180, background: '#f5f5f5', overflow: 'hidden', flexShrink: 0 }}>
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, background: '#FFE4C7' }}>{info.emoji}</div>
                )}
              </div>

              <div style={{ height: 1, background: '#eee' }} />

              <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <b style={{ fontSize: 16, lineHeight: 1.3, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                  {item.name}
                </b>

                <p style={{ margin: 0, color: '#666', fontSize: 13, lineHeight: 1.4, flex: 1, wordBreak: 'break-word' }}>
                  <span style={{
                    display: isExpanded ? 'block' : '-webkit-box',
                    WebkitLineClamp: isExpanded ? 'unset' : 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {item.description}
                  </span>
                  {item.description && (
                    <button
                      onClick={() => toggleDesc(item.id)}
                      style={{ background: 'none', border: 'none', color: '#F97316', fontWeight: 'bold', fontSize: 12, cursor: 'pointer', padding: '2px 0 0' }}
                    >
                      {isExpanded ? ' ▲ أقل' : '... المزيد'}
                    </button>
                  )}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8 }}>
                  <b style={{ fontSize: 18, color: '#111' }}>{item.price} درهم</b>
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
          )
        })}
      </div>

      <Link href="/ay-haja" style={{ textDecoration: 'none', display: 'block', marginTop: 24 }}>
        <div style={{ background: '#FFF7ED', border: '2px dashed #F97316', borderRadius: 16, padding: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 32 }}>🤔</div>
          <div style={{ fontWeight: 'bold', fontSize: 17, color: '#333', marginTop: 6 }}>
            ما لقيتيش داكشي اللي بغيتي ف {info.title} ؟
          </div>
          <div style={{ color: '#666', fontSize: 14, marginTop: 4 }}>
            كتبو لينا ف أي حاجة - و حنا نجيبوه ليك لباب دارك
          </div>
          <div style={{ display: 'inline-block', marginTop: 12, background: '#F97316', color: 'white', padding: '10px 22px', borderRadius: 999, fontWeight: 'bold', fontSize: 15 }}>
            كتب لينا ف أي حاجة ✍️
          </div>
        </div>
      </Link>
    </div>
  )
}