'use client'
import { useEffect, useState, useRef, useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const BRANCHES = {
  makla: { title: 'الأكل', emoji: '🍲', sell: 'سناك', sub: 'مع جيب او، بيع و شري الماكلة لي بغيتي، والتوصيل لباب دارك' },
  saydaliya: { title: 'أدوية / صيدلية', emoji: '💊', sell: 'بيع حاجتك', sub: 'مع جيب او، التوصيل لباب دارك ف بني ملال' },
  ba9ala: { title: 'تقضية / بقالة', emoji: '🧺', sell: 'بقال', sub: 'مع جيب او، التوصيل لباب دارك ف بني ملال' },
  electroniques: { title: 'إلكترونيات', emoji: '📱', sell: 'بيع الإكترونيات', sub: 'مع جيب او، التوصيل لباب دارك ف بني ملال' },
  kotob: { title: 'كتب', emoji: '📚', sell: 'بيع الكتب', sub: 'مع جيب او، التوصيل لباب دارك ف بني ملال' },
  wroud: { title: 'ورود', emoji: '🌹', sell: 'بيع الورود', sub: 'مع جيب او، التوصيل لباب دارك ف بني ملال' },
}

const CATEGORY_LABELS = {
  ftour: 'فطور 🍳', ghda: 'غداء 🍲', '3cha': 'عشاء 🌙', snack: 'سناك 🍟',
  pizza: 'بيتزا 🍕', burger: 'برغر 🍔', tajine: 'طاجين 🥘', salade: 'سلطات 🥗',
  jus: 'عصائر 🧃', dessert: 'تحلية 🍰', adwiya: 'أدوية 💊', vitamines: 'فيتامينات 💪',
  ta9diya: 'تقضية 🧺', accessoires: 'إكسسوارات 🎧', audio: 'صوتيات 🔊',
  madrasa: 'مدرسة 🎒', fournitures: 'أدوات 📚', bouquet: 'باقة ورد 💐',
  rose: 'ورد أحمر 🌹', single: 'وردة وحدة 🌷', combo: 'ورد + شوكولاطة 🍫🌹',
  newyear: 'رأس السنة 🎆', chocolat: 'كيك شوكولاطة 🍫', fruits: 'كيك فواكه 🍓',
  anniversaire: 'كيك عيد ميلاد 🎂', mini: 'كيك صغير 🧁', newyear_cake: 'كيك رأس السنة 🎆',
}

const FORM_CATS = {
  makla: ['ftour', 'ghda', '3cha', 'snack', 'pizza', 'burger', 'tajine', 'salade', 'jus', 'dessert'],
  saydaliya: ['adwiya', 'vitamines'],
  ba9ala: ['ta9diya'],
  electroniques: ['accessoires', 'audio'],
  kotob: ['madrasa', 'fournitures'],
  wroud: ['bouquet', 'rose', 'single', 'combo'],
  cakes: ['chocolat', 'fruits', 'anniversaire', 'mini'],
}

export default function BranchPage() {
  const { branch } = useParams()
  const [items, setItems] = useState([])
  const [ratingsMap, setRatingsMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedCat, setSelectedCat] = useState('all')
  const [q, setQ] = useState('')
  const [favs, setFavs] = useState([])
  const [favOnly, setFavOnly] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  const [sort, setSort] = useState('newest')
  const [showMode, setShowMode] = useState('all')
  const [imgIdx, setImgIdx] = useState({})
  const [showForm, setShowForm] = useState(false)
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [photos, setPhotos] = useState([])
  const [hasSizes, setHasSizes] = useState(false)
  const [formSizes, setFormSizes] = useState([
    { label: 'صغير', price: '', on: true },
    { label: 'متوسط', price: '', on: true },
    { label: 'كبير', price: '', on: false },
  ])
  const formCats = FORM_CATS[branch] || []
  const [form, setForm] = useState({ name: '', price: '', category: '', description: '', seller_name: '', seller_phone: '', city: 'بني ملال' })
  const timerRef = useRef(null)
  const fileRef = useRef(null)
  const info = BRANCHES[branch] || { title: branch, emoji: '📦', sell: 'بيع حاجتك', sub: 'مع جيب او، التوصيل لباب دارك ف بني ملال' }
  const showRating = branch !== 'saydaliya'
  const showSell = branch !== 'saydaliya'
  const filterActive = sort !== 'newest' || showMode !== 'all'

  const getSizes = item => Array.isArray(item?.sizes) ? item.sizes.filter(s => s?.label && Number(s.price) > 0) : []

  useEffect(() => {
    load()
    try { setFavs(JSON.parse(localStorage.getItem('jibaw_favs_' + branch) || '[]')) } catch {}
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [branch])

  useEffect(() => {
    if (!showForm) return
    const y = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${y}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.left = ''
      document.body.style.right = ''
      document.body.style.overflow = ''
      window.scrollTo(0, y)
    }
  }, [showForm])

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('menu_items').select('*').eq('branch', branch).eq('is_available', true).order('name')
    setItems(data || [])
    setSelectedCat('all')
    const { data: ratings } = await supabase.from('menu_ratings').select('item_id, rating').eq('status', 'approved')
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

  const categories = useMemo(() => [...new Set(items.map(i => i.category).filter(Boolean))], [items])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    const list = items.filter(i =>
      (!favOnly || favs.includes(i.id)) &&
      (showMode !== 'fav' || favs.includes(i.id)) &&
      (showMode !== 'rated' || ratingsMap[i.id]) &&
      (selectedCat === 'all' || i.category === selectedCat) &&
      (!query ||
        i.name?.toLowerCase().includes(query) ||
        i.description?.toLowerCase().includes(query) ||
        i.seller_name?.toLowerCase().includes(query) ||
        (CATEGORY_LABELS[i.category] || '').includes(query))
    )
    return [...list].sort((a, b) => {
      if (sort === 'cheap') return Number(a.price || 0) - Number(b.price || 0)
      if (sort === 'expensive') return Number(b.price || 0) - Number(a.price || 0)
      if (showMode === 'rated') return (ratingsMap[b.id]?.avg || 0) - (ratingsMap[a.id]?.avg || 0)
      return new Date(b.created_at || 0) - new Date(a.created_at || 0)
    })
  }, [items, q, favOnly, favs, selectedCat, sort, showMode, ratingsMap])

  function toggleFav(id) {
    setFavs(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
      localStorage.setItem('jibaw_favs_' + branch, JSON.stringify(next))
      return next
    })
  }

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

  function onPhoto(e) {
    const files = [...(e.target.files || [])]
    if (files.some(f => f.size > 5 * 1024 * 1024)) { setMsg('الصورة كبيرة بزاف - max 5MB'); return }
    setPhotos(prev => [...prev, ...files].slice(0, 5))
    e.target.value = ''
  }

  function removePhoto(i) {
    setPhotos(prev => prev.filter((_, x) => x !== i))
  }

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    let phone = form.seller_phone.replace(/[\s\-\.]/g, '')
    if (phone.startsWith('+212')) phone = '0' + phone.slice(4)
    if (phone.startsWith('212')) phone = '0' + phone.slice(3)
    if (!/^0[567]\d{8}$/.test(phone)) { setMsg('رقم الهاتف غير صحيح - مثال: 0612345678'); return }
    if (!photos.length) { setMsg('زيد صورة ديال الحاجة'); return }
    const sizes = branch === 'makla' && hasSizes
      ? formSizes.filter(s => s.on && Number(s.price) > 0).map(s => ({ label: s.label, price: Number(s.price) }))
      : []
    if (branch === 'makla' && hasSizes && sizes.length < 2) { setMsg('ختار على الأقل جوج أحجام و دير الثمن ديال كل واحد'); return }
    setSending(true)
    try {
      const urls = []
      for (const photo of photos) {
        const ext = (photo.name.split('.').pop() || 'jpg').toLowerCase()
        const path = `${branch}-${Date.now()}-${urls.length}.${ext}`
        const { error: upErr } = await supabase.storage.from('ay-haja').upload(path, photo)
        if (upErr) throw upErr
        urls.push(supabase.storage.from('ay-haja').getPublicUrl(path).data.publicUrl)
      }
      const { error } = await supabase.from('menu_items').insert({
        name: form.name.trim(), description: form.description.trim(),
        price: sizes.length ? Math.min(...sizes.map(s => s.price)) : Number(form.price),
        sizes: sizes.length ? sizes : null,
        category: form.category || formCats[0] || null, branch,
        image_url: urls[0], images: urls,
        seller_name: form.seller_name.trim(), seller_phone: phone, city: form.city.trim() || 'بني ملال',
        status: 'pending', is_available: false,
      })
      if (error) throw error
      setDone(true)
    } catch (err) { setMsg('Erreur: ' + err.message) } finally { setSending(false) }
  }

  const inputCls = "w-full bg-white rounded-2xl px-4 py-3.5 font-bold text-right outline-none shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00]"
  const chipCls = active => `px-4 py-2 rounded-full font-black text-sm cursor-pointer border ${active ? 'bg-[#FF6B00] text-white border-[#FF6B00]' : 'bg-white text-gray-700 border-gray-200'}`

  return (
    <div className="rounded-3xl overflow-hidden bg-[linear-gradient(180deg,#FFF1E0_0%,#FFF8F0_35%,#FFFFFF_100%)] border border-orange-100 shadow-sm p-3 md:p-5 w-full max-w-full box-border">
      {cart.length > 0 && showCart && (
        <Link href="/checkout" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-[#5e5e5e] text-white px-5 py-3 rounded-full font-black shadow-xl whitespace-nowrap">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 w-auto object-contain" />
          عرض السلة ({totalQty}) →
          <span onClick={e => { e.preventDefault(); e.stopPropagation(); setShowCart(false); if (timerRef.current) clearTimeout(timerRef.current) }} className="w-6 h-6 rounded-full grid place-items-center cursor-pointer">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </span>
        </Link>
      )}

      <div className="bg-[linear-gradient(180deg,#0A2A5E_0%,#123A7A_100%)] rounded-[26px] text-center px-4 py-6 shadow-sm">
        <p className="text-white/90 font-bold mt-1 text-sm md:text-base">{info.sub}</p>
      </div>

      {(branch === 'wroud' || branch === 'cakes') && (
        <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-2xl p-3.5 mt-4 text-center">
          <b>🎆 رأس السنة - اطلب دابا قبل ما يساليو!</b>
          <p className="text-[13px] text-gray-600 font-bold mt-1">التوصيل ف 25 دقيقة ف بني ملال - و نكتبو ليك الرسالة اللي بغيتي فابور</p>
        </div>
      )}

      <div className="flex items-center gap-2 mt-4">
        <div className="flex items-center gap-2 bg-white rounded-2xl px-3 py-2 shadow-sm border border-orange-100 flex-1 min-w-0">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/search%20(1).png" alt="بحث" className="shrink-0 w-5 h-5 object-contain" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={`قلب في ${info.title}...`} className="flex-1 min-w-0 outline-none font-bold text-sm placeholder:text-gray-400" />
          {q && (
            <button type="button" aria-label="مسح البحث" onClick={() => setQ('')} className="shrink-0 w-6 h-6 rounded-full bg-gray-100 text-gray-500 cursor-pointer grid place-items-center p-0">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
          )}
        </div>
        <button type="button" onClick={() => setShowFilter(!showFilter)} aria-label="فلتر" className={`relative shrink-0 w-11 h-11 rounded-2xl grid place-items-center shadow-sm cursor-pointer active:scale-95 transition ${showFilter || filterActive ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-700 border border-orange-100'}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2" fill="white"/><circle cx="9" cy="17" r="2.2" fill="white"/></svg>
          {filterActive && <span className="absolute -top-1 -left-1 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />}
        </button>
      </div>

      {showFilter && (
        <div className="bg-white rounded-2xl border border-orange-100 shadow-sm p-4 mt-2 space-y-4">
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
              <button type="button" onClick={() => { setShowMode('all'); setFavOnly(false) }} className={chipCls(showMode === 'all')}>الكل</button>
              <button type="button" onClick={() => setShowMode('fav')} className={chipCls(showMode === 'fav')}>المفضلة ❤️</button>
              <button type="button" onClick={() => setShowMode('rated')} className={chipCls(showMode === 'rated')}>الأعلى تقييماً ⭐</button>
            </div>
          </div>
          {filterActive && (
            <button type="button" onClick={() => { setSort('newest'); setShowMode('all'); setFavOnly(false) }} className="text-red-500 font-black text-sm cursor-pointer">مسح الفلتر ✕</button>
          )}
        </div>
      )}

      <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" onClick={() => { setSelectedCat('all'); setFavOnly(false) }} className={`shrink-0 px-3 py-1.5 md:px-4 md:py-2 rounded-full font-black text-xs md:text-sm cursor-pointer shadow-sm ${selectedCat === 'all' && !favOnly ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-800 border border-orange-100'}`}>
          الكل ({items.length})
        </button>
        {categories.map(c => (
          <button key={c} type="button" onClick={() => { setSelectedCat(c); setFavOnly(false) }} className={`shrink-0 px-3 py-1.5 md:px-4 md:py-2 rounded-full font-black text-xs md:text-sm cursor-pointer shadow-sm ${selectedCat === c && !favOnly ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-800 border border-orange-100'}`}>
            {CATEGORY_LABELS[c] || c} ({items.filter(i => i.category === c).length})
          </button>
        ))}
        <button type="button" onClick={() => setFavOnly(!favOnly)} className={`shrink-0 flex items-center gap-1 px-3 py-1.5 md:px-4 md:py-2 rounded-full font-black text-xs md:text-sm cursor-pointer shadow-sm ${favOnly ? 'bg-red-500 text-white' : 'bg-white text-gray-800 border border-orange-100'}`}>
          المفضلة
          <svg width="14" height="14" viewBox="0 0 24 24" fill={favOnly ? 'white' : 'none'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
          {favs.length > 0 && <span className={`text-[11px] px-1.5 rounded-full ${favOnly ? 'bg-white text-red-500' : 'bg-red-100 text-red-500'}`}>{favs.length}</span>}
        </button>
      </div>

      {loading ? <p className="text-center text-[#14213D] font-black py-10">جارِ البحث...</p>
      : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center mt-4 border border-orange-100">
          <div className="text-5xl">{info.emoji}</div>
          <p className="font-black mt-2">{favOnly || showMode === 'fav' ? 'ما درتي قلب لحتى حاجة' : q ? `ما لقينا والو على "${q}"` : 'ما كاين حتى حاجة هنا دابا'}</p>
          <p className="text-gray-500 text-sm font-bold">{favOnly || showMode === 'fav' ? 'برك على القلب فوق أي حاجة عجباتك و غادي تبان ليك هنا' : 'كون نتا لول لي يبيع حاجتو'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4 mt-4">
          {filtered.map(item => {
            const imgs = Array.isArray(item.images) && item.images.length ? item.images : (item.image_url ? [item.image_url] : [])
            const idx = imgIdx[item.id] || 0
            const isFav = favs.includes(item.id)
            const r = ratingsMap[item.id]
            const sizes = getSizes(item)
            return (
              <div key={item.id} className="bg-white rounded-[20px] overflow-hidden shadow-sm border border-orange-100 min-w-0">
                <div className="relative">
                  {imgs.length ? (
                    <div dir="ltr" onScroll={e => setImgIdx(prev => ({ ...prev, [item.id]: Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth) }))}
                      className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {imgs.map((src, i) => (
                        <Link key={i} href={`/${branch}/${item.id}`} className="block w-full min-w-full snap-center">
                          <img src={src} alt={item.name} loading="lazy" draggable={false} className="w-full h-32 md:h-44 object-cover select-none" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <Link href={`/${branch}/${item.id}`} className="flex w-full h-32 md:h-44 items-center justify-center text-6xl bg-[#FFE4C7]">{info.emoji}</Link>
                  )}
                  <button type="button" onClick={() => toggleFav(item.id)} className="absolute top-2 left-2 w-8 h-8 bg-white rounded-full grid place-items-center shadow cursor-pointer">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill={isFav ? '#EF4444' : 'none'} stroke={isFav ? '#EF4444' : '#4B5563'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
                  </button>
                  {sizes.length > 0 && <span className="absolute bottom-2 right-2 bg-[#FF6B00] text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow">عندو أحجام</span>}
                  {imgs.length > 1 && (
                    <>
                      <span className="absolute top-2 right-2 bg-black/50 text-white text-[11px] font-black px-2 py-0.5 rounded-full">{idx + 1}/{imgs.length}</span>
                      <div className="absolute bottom-2 left-2 flex gap-1">
                        {imgs.map((_, i) => <span key={i} className={`h-1.5 rounded-full ${i === idx ? 'w-4 bg-[#FF6B00]' : 'w-1.5 bg-white/80'}`} />)}
                      </div>
                    </>
                  )}
                </div>
                <div className="p-2.5 md:p-3 text-right">
                  <Link href={`/${branch}/${item.id}`} className="block">
                    <div className="font-black text-sm md:text-[15px] truncate">{item.name}</div>
                    <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5 truncate">
                      👤 {item.seller_name || 'Jibaw'} <span className="text-gray-300">|</span> 📍 {item.city || 'بني ملال'}
                    </div>
                    {showRating && (
                      <div className="flex items-center gap-1 mt-1 min-w-0">
                        <span dir="ltr" className="flex flex-row shrink-0 text-[12px] leading-none">
                          {[1, 2, 3, 4, 5].map(n => <span key={n} className={r && n <= Math.round(r.avg) ? 'text-[#FF6B00]' : 'text-gray-300'}>★</span>)}
                        </span>
                        <span className="text-gray-500 text-[10px] md:text-[11px] font-bold truncate">{r ? `${r.avg.toFixed(1)} (${r.count})` : 'مزال ما كاين تقييم'}</span>
                      </div>
                    )}
                  </Link>
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="text-[#FF6B00] font-black text-base md:text-lg">
                      {sizes.length ? `ابتداءً من ${Math.min(...sizes.map(s => Number(s.price)))}` : item.price} <span className="text-xs md:text-sm">درهم</span>
                    </div>
                    {sizes.length ? (
                      <Link href={`/${branch}/${item.id}`} className="cursor-pointer shrink-0 active:scale-90 transition-transform">
                        <img src="/plus.png" alt="أضف" className="w-7 h-7 md:w-8 md:h-8 object-contain block" />
                      </Link>
                    ) : (
                      <button type="button" onClick={() => addToCart(item)} className="cursor-pointer shrink-0 active:scale-90 transition-transform">
                        <img src="/plus.png" alt="أضف" className="w-7 h-7 md:w-8 md:h-8 object-contain block" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className={`grid gap-3 mt-6 ${showSell ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {showSell && (
          <button type="button" onClick={() => { setShowForm(true); setDone(false); setMsg(''); setHasSizes(false); setFormSizes([{ label: 'صغير', price: '', on: true }, { label: 'متوسط', price: '', on: true }, { label: 'كبير', price: '', on: false }]); setForm(f => ({ ...f, category: formCats[0] || '' })) }}
            className="bg-[#FF6B00] rounded-[24px] p-4 text-center text-white cursor-pointer shadow-lg shadow-orange-200 min-w-0">
            <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="w-10 h-10 object-contain mx-auto" />
            <div className="font-black text-base md:text-lg mt-1">{info.sell}</div>
            <div className="text-white/85 font-bold text-xs mt-0.5">حط حاجتك وحنا نتكلفو بالتوصيل</div>
            <span className="inline-block mt-3 bg-white text-[#FF6B00] font-black text-sm px-5 py-2 rounded-full">بيع دابا</span>
          </button>
        )}
        <Link href="/ay-haja" className="bg-[#FFF7ED] border-2 border-dashed border-[#F97316] rounded-[24px] p-4 text-center block min-w-0">
          <div className="text-4xl">🤔</div>
          <div className="font-black text-base md:text-lg mt-1">ما لقيتيش داكشي اللي بغيتي؟</div>
          <div className="text-gray-500 font-bold text-xs mt-0.5">كتبو لينا ف أي حاجة ونجيبوه ليك لباب دارك</div>
          <span className="inline-block mt-3 bg-[#F97316] text-white font-black text-sm px-4 md:px-5 py-2 rounded-full">كتب لينا ف أي حاجة ✍️</span>
        </Link>
      </div>

      {showForm && showSell && (
        <div className="fixed inset-0 z-[80] bg-black/60 flex items-end md:items-center justify-center p-0 md:p-3 overscroll-none" onClick={() => setShowForm(false)}>
          <div className="relative bg-[linear-gradient(180deg,#FFF7ED_0%,#FFE8D2_100%)] rounded-t-[28px] md:rounded-[28px] w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
            <button type="button" aria-label="سد" onClick={() => setShowForm(false)} className="absolute top-4 left-4 z-20 w-9 h-9 bg-white rounded-full text-gray-500 cursor-pointer shadow grid place-items-center p-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
            <div className="max-h-[94dvh] overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] p-5 m-1.5 [direction:ltr] [&>*]:[direction:rtl] [scrollbar-width:thin] [scrollbar-color:#FF6B00_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#FF6B00] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
              {done ? (
                <div className="text-center py-10">
                  <div className="text-6xl">✅</div>
                  <h2 className="font-black text-xl mt-2 px-10">وصلاتنا حاجتك!</h2>
                  <p className="text-gray-500 font-bold text-sm mt-1">غادي نراجعوها و نعيطو ليك، و ملي توافق غادي تبان هنا و حنا نتكلفو بالتوصيل.</p>
                  <button type="button" onClick={() => setShowForm(false)} className="mt-4 bg-[#FF6B00] text-white font-black px-6 py-3 rounded-full cursor-pointer">صافي</button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <div className="relative text-center">
                    <h2 className="font-black text-2xl md:text-3xl text-[#14213D] px-10">{info.sell} في <span className="text-[#FF6B00]">Jibaw</span> {info.emoji}</h2>
                    <p className="font-bold text-gray-600 mt-1">حط صور، حدد الثمن، وحنا نتكلفو بالتوصيل!</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1 row-span-2 relative">
                      <button type="button" onClick={() => fileRef.current?.click()} className="relative bg-white rounded-3xl overflow-hidden min-h-[180px] w-full h-full border-4 border-white shadow cursor-pointer block">
                        {photos[0] ? <>
                          <img src={URL.createObjectURL(photos[0])} alt="الصورة الرئيسية" className="absolute inset-0 w-full h-full object-cover" />
                          <span className="absolute top-2 right-2 w-7 h-7 bg-[#FF6B00] text-white rounded-full flex items-center justify-center font-black">✓</span>
                          <span className="absolute bottom-2 right-2 left-2 bg-white/95 rounded-full text-xs font-black py-1">📷 الصورة الرئيسية</span>
                        </> : <span className="flex flex-col items-center justify-center h-full gap-2 font-black text-gray-600"><span className="w-11 h-11 bg-orange-100 text-[#FF6B00] rounded-full flex items-center justify-center text-2xl">+</span>الصورة الرئيسية</span>}
                      </button>
                      {photos[0] && (
                        <button type="button" aria-label="مسح الصورة" onClick={() => removePhoto(0)} className="absolute top-2 left-2 w-7 h-7 bg-red-500 text-white rounded-full cursor-pointer shadow z-10 grid place-items-center p-0">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
                        </button>
                      )}
                    </div>
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="relative">
                        <button type="button" onClick={() => fileRef.current?.click()} className="relative aspect-square w-full bg-white/60 border-2 border-dashed border-orange-300 rounded-3xl overflow-hidden cursor-pointer block">
                          {photos[i] ? <img src={URL.createObjectURL(photos[i])} alt="صورة" className="absolute inset-0 w-full h-full object-cover" />
                          : <span className="flex flex-col items-center justify-center h-full gap-1 text-xs font-black text-gray-600"><span className="w-8 h-8 bg-orange-100 text-[#FF6B00] rounded-full flex items-center justify-center text-xl">+</span>زيد صورة</span>}
                        </button>
                        {photos[i] && (
                          <button type="button" aria-label="مسح الصورة" onClick={() => removePhoto(i)} className="absolute top-1.5 left-1.5 w-6 h-6 bg-red-500 text-white rounded-full cursor-pointer shadow z-10 grid place-items-center p-0">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-center text-xs font-bold text-gray-500">ⓘ زيد حتى 5 صور {photos.length > 0 && `(${photos.length}/5)`}</p>
                  <input ref={fileRef} type="file" accept="image/*" multiple onChange={onPhoto} className="hidden" />
                  <div>
                    <label className="font-black block mb-2">شنو كتبيع؟</label>
                    <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="اسم المنتج :" className={inputCls} />
                  </div>
                  <div>
                    <label className="font-black block mb-2">الثمن بالدرهم {branch === 'makla' && hasSizes && <span className="text-gray-400 text-sm">(غادي يتخاد من أصغر حجم)</span>}</label>
                    <div className="relative">
                      <input required={!(branch === 'makla' && hasSizes)} disabled={branch === 'makla' && hasSizes} type="number" min="1" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="مثلا: 50" className={inputCls + ' disabled:opacity-50'} />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 bg-orange-100 text-[#FF6B00] font-black text-sm px-3 py-1 rounded-full">د.م.</span>
                    </div>
                  </div>

                  {branch === 'makla' && (
                    <div className="bg-white rounded-3xl p-4 shadow-sm">
                      <button type="button" onClick={() => setHasSizes(!hasSizes)} className="w-full flex items-center justify-between gap-2 cursor-pointer text-right">
                        <span className="font-black">عندو أحجام؟ <span className="text-gray-400 text-sm">(صغير / متوسط / كبير)</span></span>
                        <span className={`shrink-0 w-12 h-7 rounded-full p-1 transition ${hasSizes ? 'bg-[#FF6B00]' : 'bg-gray-200'}`}>
                          <span className={`block w-5 h-5 bg-white rounded-full shadow transition ${hasSizes ? '-translate-x-5' : ''}`} />
                        </span>
                      </button>
                      {hasSizes && (
                        <div className="space-y-2 mt-4">
                          {formSizes.map((s, i) => (
                            <div key={s.label} className={`flex items-center gap-2 rounded-2xl border-2 p-2 transition ${s.on ? 'border-[#FF6B00] bg-[#FFF1E0]' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
                              <button type="button" onClick={() => setFormSizes(formSizes.map((x, j) => j === i ? { ...x, on: !x.on } : x))}
                                className={`w-7 h-7 shrink-0 rounded-lg grid place-items-center font-black text-sm cursor-pointer ${s.on ? 'bg-[#FF6B00] text-white' : 'bg-white border-2 border-gray-200 text-transparent'}`}>✓</button>
                              <span className="font-black w-14 shrink-0">{s.label}</span>
                              <div className="relative flex-1">
                                <input type="number" min="1" disabled={!s.on} value={s.price}
                                  onChange={e => setFormSizes(formSizes.map((x, j) => j === i ? { ...x, price: e.target.value } : x))}
                                  placeholder="الثمن" className="w-full bg-white rounded-xl px-3 py-2.5 font-bold text-right outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00] disabled:bg-gray-100" />
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 bg-orange-100 text-[#FF6B00] font-black text-xs px-2 py-0.5 rounded-full">د.م.</span>
                              </div>
                            </div>
                          ))}
                          <p className="text-xs font-bold text-gray-500">ختار غير الأحجام اللي عندك، و دير الثمن ديال كل واحد. مثلا غير صغير و كبير.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {formCats.length > 0 && (
                    <div>
                      <label className="font-black block mb-2">التصنيف</label>
                      <div className="flex gap-2 flex-wrap">
                        {formCats.map(c => (
                          <button key={c} type="button" onClick={() => setForm({ ...form, category: c })} className={`px-4 py-2.5 rounded-full font-black cursor-pointer shadow-sm ${form.category === c ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-800'}`}>{CATEGORY_LABELS[c] || c}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="font-black block mb-2">الوصف</label>
                    <div className="relative">
                      <textarea rows={3} maxLength={500} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف الحاجة ديالك..." className={inputCls} />
                      <span className="absolute bottom-2 left-3 text-xs font-bold text-gray-400">{form.description.length}/500</span>
                    </div>
                  </div>
                  <input required value={form.seller_name} onChange={e => setForm({ ...form, seller_name: e.target.value })} placeholder="اسم المتجر أو اسمك " className={inputCls} />
                  <input required type="tel" inputMode="numeric" value={form.seller_phone} onChange={e => setForm({ ...form, seller_phone: e.target.value })} placeholder="رقم الهاتف - 0612345678 *" className={inputCls} />
                  <input required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="المدينة - مثلا: بني ملال *" className={inputCls} />
                  {msg && <p className="text-red-500 font-bold text-sm">{msg}</p>}
                  <button disabled={sending} className="w-full bg-[#FF6B00] text-white py-4 rounded-2xl font-black text-lg cursor-pointer shadow-lg">
                    {sending ? 'كانصيفطو... ⏳' : 'صيفط للمراجعة ✈'}
                  </button>
                  <p className="text-center text-xs font-bold text-gray-600 pb-2">🛡 غادي نراجعو الإعلان ديالك، إلا تقبل غادي يبان في <span className="text-[#FF6B00]">Jibaw</span> وحنا نتكلفو بالتوصيل</p>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}