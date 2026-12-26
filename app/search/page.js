'use client'
import { useEffect, useState, useRef, useMemo, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const BRANCH_NAMES = {
  makla: 'الأكل',
  saydaliya: 'أدوية / صيدلية',
  ba9ala: 'تقضية / بقالة',
  electroniques: 'إلكترونيات',
  kotob: 'كتب',
  wroud: 'ورود',
  cakes: 'كيك',
}

const BRANCH_EMOJI = {
  makla: '🍲',
  saydaliya: '💊',
  ba9ala: '🧺',
  electroniques: '📱',
  kotob: '📚',
  wroud: '🌹',
  cakes: '🎂',
}

function SearchContent() {
  const searchParams = useSearchParams()
  const q = searchParams.get('q') || ''
  const [items, setItems] = useState([])
  const [ratingsMap, setRatingsMap] = useState({})
  const [favs, setFavs] = useState([])
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')
  const [showMode, setShowMode] = useState(searchParams.get('show') || 'all')
  const timerRef = useRef(null)
  const filterActive = sort !== 'newest' || showMode !== 'all'

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
    const allFavs = []
    Object.keys(localStorage)
      .filter(k => k.startsWith('jibaw_favs_'))
      .forEach(k => {
        try { allFavs.push(...JSON.parse(localStorage.getItem(k) || '[]')) } catch {}
      })
    setFavs(allFavs)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  useEffect(() => {
    async function load() {
      setLoading(true)
      let query = supabase.from('menu_items').select('*').eq('is_available', true)
      const clean = q.replace(/[,()%]/g, ' ').trim()
      if (clean) {
        query = query.or(`name.ilike.%${clean}%,description.ilike.%${clean}%,seller_name.ilike.%${clean}%`)
      }
      const [{ data }, { data: ratings }] = await Promise.all([
        query.limit(100),
        supabase.from('menu_ratings').select('item_id, rating').eq('status', 'approved'),
      ])
      setItems(data || [])
      if (ratings) {
        const map = {}
        ratings.forEach(r => {
          if (!map[r.item_id]) map[r.item_id] = { sum: 0, count: 0 }
          map[r.item_id].sum += r.rating
          map[r.item_id].count += 1
        })
        Object.keys(map).forEach(k => { map[k].avg = map[k].sum / map[k].count })
        setRatingsMap(map)
      }
      setLoading(false)
    }
    load()
  }, [q])

  const filtered = useMemo(() => {
    const list = items.filter(i =>
      (showMode !== 'fav' || favs.includes(i.id)) &&
      (showMode !== 'rated' || ratingsMap[i.id])
    )
    return [...list].sort((a, b) => {
      if (sort === 'cheap') return Number(a.price || 0) - Number(b.price || 0)
      if (sort === 'expensive') return Number(b.price || 0) - Number(a.price || 0)
      if (showMode === 'rated') return (ratingsMap[b.id]?.avg || 0) - (ratingsMap[a.id]?.avg || 0)
      return new Date(b.created_at || 0) - new Date(a.created_at || 0)
    })
  }, [items, sort, showMode, favs, ratingsMap])

  function addToCart(item) {
    const found = cart.find(i => i.id === item.id)
    const next = found
      ? cart.map(i => i.id === item.id ? { ...i, qty: (i.qty || 1) + 1 } : i)
      : [...cart, { ...item, qty: 1 }]
    setCart(next)
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
    setShowCart(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setShowCart(false), 4000)
  }

  const totalQty = cart.reduce((s, i) => s + (i.qty || 1), 0)
  const chipCls = active => `px-4 py-2 rounded-full font-black text-sm cursor-pointer border ${active ? 'bg-[#FF6B00] text-white border-[#FF6B00]' : 'bg-white text-gray-700 border-gray-200'}`

  return (
    <div className="rounded-3xl overflow-hidden bg-[linear-gradient(180deg,#FFF1E0_0%,#FFF8F0_35%,#FFFFFF_100%)] border border-orange-100 shadow-sm p-3 md:p-5 w-full max-w-full box-border">
      {cart.length > 0 && showCart && (
        <Link href="/checkout" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-[#5e5e5e] text-white px-5 py-3 rounded-full font-black shadow-xl whitespace-nowrap">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 w-auto object-contain" />
          عرض السلة ({totalQty}) →
          <span onClick={e => { e.preventDefault(); e.stopPropagation(); setShowCart(false); if (timerRef.current) clearTimeout(timerRef.current) }} className="w-6 h-6 rounded-full grid place-items-center text-xs cursor-pointer">✕</span>
        </Link>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-black truncate">
            {q ? <>نتائج البحث: <span className="text-[#FF6B00]">{q}</span></> : 'كلشي اللي عندنا'}
          </h1>
          <p className="text-gray-500 font-bold text-sm mt-1">
            {loading ? 'جارٍ البحث...' : `${filtered.length} نتيجة`}
            {sort === 'cheap' && ' • الأرخص لول'}
            {sort === 'expensive' && ' • الأغلى لول'}
            {showMode === 'fav' && ' • المفضلة'}
            {showMode === 'rated' && ' • الأعلى تقييماً'}
          </p>
        </div>
        <button type="button" onClick={() => setShowFilter(!showFilter)} aria-label="فلتر" className={`relative shrink-0 w-11 h-11 rounded-2xl grid place-items-center shadow-sm cursor-pointer active:scale-95 transition ${showFilter || filterActive ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-700 border border-orange-100'}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2" fill="white"/><circle cx="9" cy="17" r="2.2" fill="white"/></svg>
          {filterActive && <span className="absolute -top-1 -left-1 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />}
        </button>
      </div>

      {showFilter && (
        <div className="bg-white rounded-2xl border border-orange-100 shadow-sm p-4 mt-3 space-y-4">
          <div>
            <p className="font-black text-sm mb-2">رتّب بالثمن</p>
            <div className="flex gap-2 flex-wrap">
              <button type="button" onClick={() => setSort('newest')} className={chipCls(sort === 'newest')}>الأحدث</button>
              <button type="button" onClick={() => setSort('cheap')} className={chipCls(sort === 'cheap')}>الأرخص</button>
              <button type="button" onClick={() => setSort('expensive')} className={chipCls(sort === 'expensive')}>الأغلى</button>
            </div>
          </div>
          <div>
            <p className="font-black text-sm mb-2">إظهار</p>
            <div className="flex gap-2 flex-wrap">
              <button type="button" onClick={() => setShowMode('all')} className={chipCls(showMode === 'all')}>الكل</button>
              <button type="button" onClick={() => setShowMode('fav')} className={chipCls(showMode === 'fav')}>المفضلة ❤️</button>
              <button type="button" onClick={() => setShowMode('rated')} className={chipCls(showMode === 'rated')}>الأعلى تقييماً ⭐</button>
            </div>
          </div>
          {filterActive && (
            <button type="button" onClick={() => { setSort('newest'); setShowMode('all') }} className="text-red-500 font-black text-sm cursor-pointer">مسح الفلتر ✕</button>
          )}
        </div>
      )}

      {loading ? (
        <p className="text-center font-black py-14">جارٍ البحث... 🔍</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center mt-4 border border-orange-100">
          <div className="text-5xl">🔍</div>
          <p className="font-black text-lg mt-2">
            {showMode === 'fav' ? 'ما عندك حتى حاجة ف المفضلة' : q ? `ما لقينا والو على "${q}"` : 'ما كاين والو دابا'}
          </p>
          <p className="text-gray-500 text-sm font-bold mt-1">كتبها لينا ف "أي حاجة" و نجيبوها ليك لباب دارك</p>
          <Link href="/ay-haja" className="block mt-4 bg-[#F97316] text-white py-3.5 rounded-xl font-black cursor-pointer">
            اطلبها في "أي حاجة" 📦
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4 mt-4">
          {filtered.map(item => {
            const r = ratingsMap[item.id]
            return (
              <div key={item.id} className="bg-white rounded-[20px] overflow-hidden shadow-sm border border-orange-100 min-w-0">
                <Link href={`/${item.branch}/${item.id}`} className="block relative">
                  {item.image_url
                    ? <img src={item.image_url} alt={item.name} loading="lazy" className="w-full h-32 md:h-44 object-cover" />
                    : <div className="w-full h-32 md:h-44 bg-[#FFE4C7] flex items-center justify-center text-6xl">{BRANCH_EMOJI[item.branch] || '📦'}</div>}
                  <span className="absolute top-2 right-2 bg-white/95 text-[11px] font-black px-2.5 py-1 rounded-full shadow-sm">
                    {BRANCH_EMOJI[item.branch] || '📦'} {BRANCH_NAMES[item.branch] || item.branch}
                  </span>
                </Link>
                <div className="p-2.5 md:p-3 text-right">
                  <Link href={`/${item.branch}/${item.id}`} className="block">
                    <div className="font-black text-sm md:text-[15px] leading-tight line-clamp-2">{item.name}</div>
                    <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5 truncate">
                      👤 {item.seller_name || 'Jibaw'} <span className="text-gray-300">|</span> 📍 {item.city || 'بني ملال'}
                    </div>
                    {r && (
                      <div className="text-[11px] font-black text-[#FF6B00] mt-1">⭐ {r.avg.toFixed(1)} ({r.count})</div>
                    )}
                  </Link>
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="text-[#FF6B00] font-black text-base md:text-lg">{item.price} <span className="text-xs md:text-sm">درهم</span></div>
                    <button type="button" onClick={() => addToCart(item)} className="cursor-pointer shrink-0 active:scale-90 transition-transform">
                      <img src="/plus.png" alt="أضف" className="w-7 h-7 md:w-8 md:h-8 object-contain block" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="text-center font-black py-14">جارٍ البحث...</p>}>
      <SearchContent />
    </Suspense>
  )
}