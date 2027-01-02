'use client'
import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

const VOCAL_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/mic.png'
const GALLERY_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/image-.png'
const DEMO_JUTIA = [
  { id: 'demo1', title: 'iPhone 12', price: 2500, img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo2', title: 'Sneakers', price: 350, img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo3', title: 'كرسي خشبي', price: 200, img: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo4', title: 'Samsung TV', price: 1800, img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=80' },
]
const shuffle = arr => [...arr].sort(() => Math.random() - 0.5)
function goChat(msg, mode) {
  const p = new URLSearchParams()
  if (msg) p.set('msg', msg)
  if (mode) p.set('mode', mode)
  window.location.href = '/chat' + (p.toString() ? '?' + p : '')
}
const Arrow = ({ s = 14 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>

function OfferCarousel() {
  const [offers, setOffers] = useState([]), [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false), [loading, setLoading] = useState(true)
  const startX = useRef(null), swiped = useRef(false)
  useEffect(() => { (async () => {
    try {
      const [mf, jf, mp, jp] = await Promise.all([
        supabase.from('menu_items').select('*').eq('is_featured', true).eq('is_available', true).neq('branch', 'saydaliya').order('featured_order').limit(5),
        supabase.from('jutia_items').select('*').eq('is_featured', true).eq('status', 'approved').order('featured_order').limit(5),
        supabase.from('menu_items').select('*').eq('is_available', true).neq('branch', 'saydaliya').limit(50),
        supabase.from('jutia_items').select('*').eq('status', 'approved').limit(30)])
      const nm = p => ({ ...p, type: 'menu', title: p.name, img: p.image_url, link: `/${p.branch}/${p.id}` })
      const nj = p => ({ ...p, type: 'jutia', img: p.image_url || p.img, link: `/jutia/${p.id}` })
      const feat = [...(mf.data || []).map(nm), ...(jf.data || []).map(nj)].filter(p => p.img).sort((a, b) => (a.featured_order || 0) - (b.featured_order || 0))
      const ids = new Set(feat.map(p => p.type + p.id))
      const rand = shuffle([...(mp.data || []).map(nm), ...(jp.data || []).map(nj)]).filter(p => !ids.has(p.type + p.id) && p.img)
      setOffers([...feat, ...rand].slice(0, 5))
    } finally { setLoading(false) }
  })() }, [])
  useEffect(() => {
    if (paused || offers.length < 2) return
    const t = setInterval(() => setIndex(i => (i + 1) % offers.length), 4500)
    return () => clearInterval(t)
  }, [paused, offers.length])
  const onStart = x => { startX.current = x; swiped.current = false; setPaused(true) }
  const onEnd = (x, keep = false) => {
    if (startX.current === null) return
    const d = x - startX.current
    if (d < -40) { setIndex(i => (i + 1) % offers.length); swiped.current = true }
    if (d > 40) { setIndex(i => (i - 1 + offers.length) % offers.length); swiped.current = true }
    startX.current = null; setPaused(keep)
  }
  if (!offers.length) return (
    <div className="relative rounded-[24px] overflow-hidden h-full min-h-[240px] bg-orange-200 w-full shadow-lg">
      <img src="/hero.jpg" alt="Jibaw" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,0.65)_100%)]" />
      <span className="absolute top-3 right-3 bg-[#FF6B00] text-white text-xs font-black px-3 py-1.5 rounded-full shadow">🔥 عرض اليوم</span>
      <div className="absolute bottom-0 right-0 left-0 p-4 md:p-5 text-right">
        {loading ? <div className="animate-pulse"><div className="h-7 w-2/3 bg-white/70 rounded-full" /><div className="h-10 w-28 bg-white/80 rounded-full mt-3" /></div>
          : <div className="text-white font-black text-2xl md:text-3xl drop-shadow">🛵 التوصيل لباب دارك</div>}
      </div>
    </div>)
  const p = offers[index]
  const discount = p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => { setPaused(false); startX.current = null }}
      onTouchStart={e => onStart(e.touches[0].clientX)} onTouchEnd={e => onEnd(e.changedTouches[0].clientX)}
      onMouseDown={e => onStart(e.clientX)} onMouseUp={e => onEnd(e.clientX, true)}
      onClickCapture={e => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); swiped.current = false } }}
      className="relative rounded-[24px] overflow-hidden h-full min-h-[240px] bg-[#0A1F44] w-full shadow-lg cursor-grab active:cursor-grabbing select-none touch-pan-y">
      {offers.map((o, i) => (
        <div key={o.type + o.id} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`}>
          <img src={o.img} alt="" aria-hidden draggable={false} className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-70" />
          <img src={o.img} alt={o.title} draggable={false} className="relative w-full h-full object-contain" />
        </div>))}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,transparent_35%,rgba(0,0,0,0.78)_100%)]" />
      <div className="absolute top-3 right-3 flex items-center gap-2">
        <span className="bg-[#FF6B00] text-white text-xs font-black px-3 py-1.5 rounded-full shadow">🔥 عرض اليوم</span>
        {p.type === 'jutia' && <span className="bg-[#0A1F44]/90 text-white text-xs font-black px-3 py-1.5 rounded-full">جوطية Jibaw</span>}
      </div>
      {discount > 0 && <div className="absolute top-3 left-3 bg-[#E63946] text-white font-black rounded-full w-14 h-14 grid place-items-center rotate-[-8deg] shadow-lg"><span className="text-lg" dir="ltr">-{discount}%</span></div>}
      <div key={p.type + p.id} className="absolute bottom-0 right-0 left-0 p-4 md:p-5 text-right">
        <a href={p.link} draggable={false} className="block text-white font-black text-2xl md:text-3xl leading-tight drop-shadow line-clamp-1">{p.title}</a>
        <div className="flex items-end justify-between gap-3 mt-2">
          <div className="flex items-center gap-2">
            <span className="bg-white text-[#FF6B00] font-black text-xl md:text-2xl px-3 py-1 rounded-full shadow">{p.price} <span className="text-sm">درهم</span></span>
            {discount > 0 && <span className="text-white/80 font-black line-through">{p.old_price} درهم</span>}
          </div>
          <a href={p.link} draggable={false} className="shrink-0 bg-[#FF6B00] text-white font-black px-4 py-2.5 rounded-full shadow active:scale-95 transition">شوف المنتج</a>
        </div>
        <div className="flex gap-1.5 mt-3">{offers.map((o, i) => <button key={o.type + o.id} type="button" onClick={() => setIndex(i)} className={`h-1.5 rounded-full cursor-pointer transition-all ${i === index ? 'w-7 bg-[#FF6B00]' : 'w-1.5 bg-white/70'}`} />)}</div>
      </div>
    </div>)
}

function ProductSection({ title, sub, link, branch, items, addedId, addToCart }) {
  if (!items.length) return null
  return (
    <section className="rounded-[24px] mt-4 p-4 md:p-8 w-full box-border bg-white border border-orange-100 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="text-right">
          <h2 className="text-2xl md:text-3xl font-black">{title}</h2>
          <p className="text-gray-500 font-bold text-sm mt-0.5">{sub}</p>
        </div>
        <a href={link} className="shrink-0 flex items-center gap-1 bg-[#FFF1E0] text-[#FF6B00] font-black text-sm px-4 py-2 rounded-full">شوف الكل <Arrow /></a>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {items.map(item => (
          <div key={item.id} className="group relative bg-[#FFF8F0] rounded-[20px] overflow-hidden border border-orange-100 min-w-0 transition hover:-translate-y-1 hover:shadow-lg">
            <a href={`/${branch}/${item.id}`} aria-label={item.name} className="absolute inset-0 z-[1]" />
            {item.image_url
              ? <img src={item.image_url} alt={item.name} loading="lazy" decoding="async" className="w-full h-32 md:h-40 object-cover transition duration-500 group-hover:scale-105" />
              : <div className="w-full h-32 md:h-40 bg-[#FFE4C7] flex items-center justify-center text-5xl">🍲</div>}
            <div className="p-3 text-right">
              <div className="font-black text-[15px] leading-tight line-clamp-2">{item.name}</div>
              <div className="text-gray-500 text-xs font-bold truncate mt-0.5">👤 {item.seller_name || 'Jibaw'} | 📍 {item.city || 'بني ملال'}</div>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-[#FFB800] text-[13px] leading-none tracking-[1px]">★★★★★</span>
                <span className="text-gray-500 text-[11px] font-black">{item.rating || '4.9'}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="text-[#FF6B00] font-black text-lg">{item.price} <span className="text-sm">درهم</span></div>
                <button type="button" onClick={() => addToCart(item)} className={`relative z-[2] shrink-0 w-9 h-9 rounded-full grid place-items-center cursor-pointer shadow-sm active:scale-90 transition-transform ${addedId === item.id ? 'bg-green-500' : 'bg-[#FF6B00]'} text-white`}>
                  {addedId === item.id
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M20 6L9 17l-5-5" /></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" className="block"><path d="M12 5v14" /><path d="M5 12h14" /></svg>}
                </button>
              </div>
            </div>
          </div>))}
      </div>
    </section>)
}

export default function Home() {
  const [anything, setAnything] = useState(''), [jutiaItems, setJutiaItems] = useState(DEMO_JUTIA)
  const [popular, setPopular] = useState([]), [popularWroud, setPopularWroud] = useState([])
  const [addedId, setAddedId] = useState(null), [showCart, setShowCart] = useState(false), [cartQty, setCartQty] = useState(0)
  const [ph, setPh] = useState(''), [glow, setGlow] = useState(null)
  const cartTimerRef = useRef(null), jutiaRef = useRef(null), jutiaPauseRef = useRef(0), jutiaDragRef = useRef(null)

  useEffect(() => {
    supabase.from('jutia_items').select('*').eq('status', 'approved').order('created_at', { ascending: false }).limit(10)
      .then(({ data }) => { if (data?.length) setJutiaItems(data) })
    supabase.from('menu_items').select('*').eq('branch', 'makla').eq('is_available', true).limit(8)
      .then(({ data }) => { if (data) setPopular(data) })
    supabase.from('menu_items').select('*').eq('branch', 'wroud').eq('is_available', true).limit(8)
      .then(({ data }) => { if (data) setPopularWroud(data) })
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      const el = jutiaRef.current
      if (!el || Date.now() < jutiaPauseRef.current) return
      el.scrollLeft += 0.7
      if (el.scrollLeft >= el.scrollWidth / 2) el.scrollLeft = 0
    }, 30)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const phrases = [
      { text: 'شنو بغيتي نجيب ليك اليوم؟ اكتب هنا...', glow: null }, { text: 'بغيت طاكوس سخون...', glow: null },
      { text: 'بغيت دواء من الصيدلية...', glow: null }, { text: 'ما بغيتيش تكتب؟ صيفط vocal', glow: 'vocal' },
      { text: 'ولا صيفط صورة ديال شنو بغيتي...', glow: 'photo' }, { text: 'بغيت تقضية الدار كاملة...', glow: null }]
    let p = 0, c = 0, deleting = false, timer
    const tick = () => {
      const cur = phrases[p]; setGlow(cur.glow)
      if (!deleting) {
        setPh(cur.text.slice(0, ++c))
        if (c === cur.text.length) { deleting = true; timer = setTimeout(tick, 2600); return }
        timer = setTimeout(tick, 90)
      } else {
        setPh(cur.text.slice(0, --c))
        if (c === 0) { deleting = false; p = (p + 1) % phrases.length; timer = setTimeout(tick, 500); return }
        timer = setTimeout(tick, 35)
      }
    }
    tick(); return () => clearTimeout(timer)
  }, [])

  function addToCart(item) {
    let cart = []
    try { cart = JSON.parse(localStorage.getItem('jibaw_cart') || '[]') } catch {}
    const next = cart.find(i => i.id === item.id)
      ? cart.map(i => i.id === item.id ? { ...i, qty: (i.qty || 1) + 1 } : i)
      : [...cart, { ...item, qty: 1 }]
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
    setAddedId(item.id); setTimeout(() => setAddedId(null), 2000)
    setCartQty(next.reduce((s, i) => s + (i.qty || 1), 0)); setShowCart(true)
    if (cartTimerRef.current) clearTimeout(cartTimerRef.current)
    cartTimerRef.current = setTimeout(() => setShowCart(false), 4000)
  }

  const cats = [
    { name: 'ماكلة', desc: 'طاجين، بيتزا، برغر...', img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80', link: '/makla' },
    { name: 'أدوية / صيدلية', desc: 'دواء وفيتامينات', img: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=700&q=80', link: '/saydaliya' },
    { name: 'تقضية / بقالة', desc: 'تقضية الدار كاملة', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80', link: '/ba9ala' },
    { name: 'إلكترونيات', desc: 'إكسسوارات وصوتيات', img: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=80', link: '/electroniques' },
    { name: 'كتب', desc: 'كتب وأدوات مدرسية', img: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=700&q=80', link: '/kotob' },
    { name: 'ورود', desc: 'باقات ورد وهدايا', img: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=80', link: '/wroud' },
  ]

  return (
    <div className="w-full max-w-[1280px] mx-auto overflow-x-hidden">
      {showCart && (
        <a href="/checkout" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-[#5e5e5e] text-white px-5 py-3 rounded-full font-black shadow-xl whitespace-nowrap">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 w-auto object-contain" />
          عرض السلة ({cartQty}) →
          <span onClick={e => { e.preventDefault(); e.stopPropagation(); setShowCart(false) }} className="w-6 h-6 rounded-full grid place-items-center cursor-pointer">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </span>
        </a>)}

      <section className="grid lg:grid-cols-[1.9fr_1fr] gap-4 mt-4 lg:h-[320px]">
        <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#FF5A00,#FF8A00)] px-5 md:px-10 py-8 md:py-10 shadow-lg text-right flex flex-col justify-center">
          <span className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/20 pointer-events-none" />
          <span className="absolute -bottom-32 right-1/3 w-80 h-80 rounded-full bg-white/10 pointer-events-none" />
          <div className="relative z-10 lg:max-w-[68%]">
            <h1 className="font-black text-white leading-[1.15] text-3xl md:text-5xl whitespace-nowrap">شنو بغيتي <span className="text-[#14213D]">اليوم؟</span></h1>
            <p className="mt-2 text-white font-bold text-sm md:text-base leading-relaxed">من الماكلة، الدواء، تقضية الدار وأي حاجة أخرى... غير كتبها، وحنا نتكلفو بالباقي.</p>
            <form onSubmit={e => { e.preventDefault(); goChat(anything.trim()) }} className="mt-4 flex items-center gap-2 bg-white rounded-full p-2 shadow-xl">
              <span className="hidden sm:grid shrink-0 w-11 h-11 rounded-full bg-[#FFF1E0] place-items-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
              </span>
              <input dir={!anything || /[\u0600-\u06FF]/.test(anything) ? 'rtl' : 'ltr'} value={anything} onChange={e => setAnything(e.target.value)} placeholder={ph || 'شنو بغيتي نجيب ليك اليوم؟ اكتب هنا...'} className={`flex-1 min-w-0 bg-transparent outline-none font-bold text-sm md:text-base placeholder:text-gray-400 px-2 ${!anything || /[\u0600-\u06FF]/.test(anything) ? 'text-right' : 'text-left'}`} />
              <button type="button" title="صورة" onClick={() => goChat(anything.trim(), 'photo')} className={`shrink-0 w-10 h-10 rounded-full grid place-items-center cursor-pointer ${glow === 'photo' ? 'bg-[#FFD9A8] ring-2 ring-[#FF6B00]' : 'bg-orange-50'}`}><img src={GALLERY_ICON} alt="صورة" className="w-6 h-6 object-contain" /></button>
              <button type="button" title="Vocal" onClick={() => goChat(anything.trim(), 'vocal')} className={`shrink-0 w-10 h-10 rounded-full grid place-items-center cursor-pointer ${glow === 'vocal' ? 'bg-[#FFD9A8] ring-2 ring-[#FF6B00]' : 'bg-orange-50'}`}><img src={VOCAL_ICON} alt="Vocal" className="w-6 h-6 object-contain" /></button>
              <button type="submit" aria-label="صيفط" className="shrink-0 w-12 h-12 rounded-full bg-[linear-gradient(135deg,#FF8A00,#FF5A00)] text-white grid place-items-center shadow cursor-pointer active:scale-95 transition"><svg width="20" height="20" viewBox="0 0 24 24" fill="white" className="block -scale-x-100"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z" /></svg></button>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => goChat('بغيت طاكوس')} className="flex items-center gap-2 bg-white text-[#14213D] font-black text-sm rounded-full px-4 py-2.5 shadow cursor-pointer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2.2" strokeLinecap="round"><path d="M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 13v8M17 3c-2 2-2 7 0 9v9" /></svg>بغيت طاكوس</button>
              <button type="button" onClick={() => goChat('بغيت دواء')} className="flex items-center gap-2 bg-white text-[#14213D] font-black text-sm rounded-full px-4 py-2.5 shadow cursor-pointer"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2" strokeLinecap="round"><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)" /><path d="M8.5 8.5l7 7" /></svg>بغيت دواء</button>
              <button type="button" onClick={() => goChat('تقضية الدار')} className="flex items-center gap-2 bg-white text-[#14213D] font-black text-sm rounded-full px-4 py-2.5 shadow cursor-pointer"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l-1.5 11h-11L5 8z" /><path d="M8.5 8l3.5-5 3.5 5" /></svg>تقضية الدار</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-white font-black text-xs md:text-sm">
              <span>✓ توصيل سريع في 30 دقيقة</span><span>✓ دفع عند الاستلام</span><span>✓ بني ملال كاملة</span>
            </div>
          </div>
          <img src="/hero.jpg" alt="Livreur Jibaw" className="hidden lg:block absolute left-0 bottom-0 h-full w-[32%] object-cover [mask-image:linear-gradient(to_right,black_75%,transparent)]" />
        </div>
        <div className="relative [&>div]:h-full [&>div]:min-h-[300px]"><OfferCarousel /></div>
      </section>

      <section className="mt-4 w-full">
        <div className="flex items-baseline gap-2 mb-2.5 text-right">
          <h2 className="text-xl md:text-2xl font-black">تصفح <span className="text-[#FF6B00]">الخدمات</span></h2>
          <p className="text-gray-500 font-bold text-xs md:text-sm">اختار شنو بغيتي، وحنا نجيبوه ليك</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3">
          {cats.map((c, i) => (
            <a key={c.name} href={c.link} className={`group relative overflow-hidden rounded-[20px] h-32 md:h-44 shadow-sm ${i === 0 ? 'col-span-2' : ''}`}>
              <img src={c.img} alt={c.name} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(0,0,0,0.75)_100%)]" />
              {i === 0 && <span className="absolute top-3 right-3 bg-[#FF6B00] text-white text-[11px] font-black px-3 py-1 rounded-full shadow">🔥 الأكثر طلباً</span>}
              <div className="absolute bottom-0 right-0 left-0 p-3 md:p-4 flex items-end justify-between gap-2 text-right">
                <div className="min-w-0">
                  <div className="text-white font-black text-base md:text-xl leading-tight drop-shadow">{c.name}</div>
                  <div className="text-white/85 text-[11px] md:text-xs font-bold mt-0.5">{c.desc}</div>
                </div>
                <span className="shrink-0 w-8 h-8 bg-[#FF6B00] text-white rounded-full grid place-items-center shadow"><Arrow s={15} /></span>
              </div>
            </a>))}
          <a href="/jutia" className="group relative overflow-hidden rounded-[20px] h-32 md:h-44 shadow-sm">
            <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=700&q=80" alt="جوطية" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,22,51,0.25)_0%,rgba(6,22,51,0.88)_100%)]" />
            <div className="absolute bottom-0 right-0 left-0 p-3 md:p-4 flex items-end justify-between gap-2 text-right">
              <div className="min-w-0">
                <div className="text-white font-black text-base md:text-xl leading-tight">جوطية <span className="text-[#FF7A00]">Jibaw</span></div>
                <div className="text-white/85 text-[11px] md:text-xs font-bold mt-0.5">بيع وشري بثمن مزيان</div>
              </div>
              <span className="shrink-0 w-8 h-8 bg-[#FF7A00] text-white rounded-full grid place-items-center shadow"><Arrow s={15} /></span>
            </div>
          </a>
        </div>
        <a href="/chat" className="mt-2.5 md:mt-3 flex items-center justify-between gap-3 bg-[linear-gradient(120deg,#FF5A00,#FF6B00)] rounded-[20px] px-4 md:px-5 py-3.5 shadow-sm text-right group">
          <span className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 w-10 h-10 bg-white rounded-full grid place-items-center shadow">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
            </span>
            <span className="min-w-0">
              <span className="block text-white font-black text-base md:text-lg leading-tight">مالقيتيش شنو بغيتي؟</span>
              <span className="block text-white/85 font-bold text-xs md:text-sm">كتبها لينا، وحنا نجيبوها ليك</span>
            </span>
          </span>
          <span className="shrink-0 bg-white text-[#FF6B00] font-black text-sm px-4 py-2.5 rounded-full shadow transition group-hover:scale-105">كتب ف chat</span>
        </a>
      </section>

      <ProductSection title="الأكثر طلبا 🔥" sub="من الماكلة ديال بني ملال" link="/makla" branch="makla" items={popular} addedId={addedId} addToCart={addToCart} />
      <ProductSection title="الأكثر طلبا 🌹" sub="باقات ورد لكل المناسبات" link="/wroud" branch="wroud" items={popularWroud} addedId={addedId} addToCart={addToCart} />

      <section className="mt-8 w-full text-center">
        <h2 className="text-2xl md:text-3xl font-black text-[#14213D]">كيفاش خدام <span className="text-[#FF6B00]">Jibaw</span>؟</h2>
        <p className="text-gray-500 font-bold text-sm mt-0.5 mb-5">3 خطوات و حاجتك عندك</p>
        <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
          <span className="hidden sm:block absolute top-10 right-[18%] left-[18%] border-t-2 border-dashed border-orange-300" />
          {[
            ['1', 'كتب ولا صيفط vocal', 'قول لينا شنو بغيتي ف chat', 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'],
            ['2', 'كنعيطو ليك', 'كنأكدو الطلب و الثمن معاك', 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z'],
            ['3', 'التوصيل لباب دارك', 'و خلص ملي توصلك حاجتك', 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12'],
          ].map(([num, title, sub, d]) => (
            <div key={num} className="relative bg-white border border-orange-100 rounded-[20px] px-4 py-5 shadow-sm">
              <span className="relative z-10 mx-auto w-14 h-14 bg-[linear-gradient(135deg,#FF8A00,#FF5A00)] rounded-full grid place-items-center shadow-md ring-4 ring-white">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d={d} /></svg>
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-[#14213D] text-white text-xs font-black rounded-full grid place-items-center ring-2 ring-white">{num}</span>
              </span>
              <div className="font-black text-[#14213D] text-base mt-3">{title}</div>
              <div className="text-gray-500 text-xs font-bold mt-0.5">{sub}</div>
            </div>))}
        </div>
      </section>
    </div>
  )
}