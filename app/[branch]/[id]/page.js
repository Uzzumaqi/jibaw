'use client'
import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getJibawStatus } from '../../horaires'

const MAP_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/map.png'

const BRANCHES = {
  makla: { title: 'الأكل', emoji: '🍲' },
  saydaliya: { title: 'أدوية / صيدلية', emoji: '💊' },
  ba9ala: { title: 'تقضية / بقالة', emoji: '🧺' },
  electroniques: { title: 'إلكترونيات', emoji: '📱' },
  kotob: { title: 'كتب', emoji: '📚' },
  wroud: { title: 'ورود', emoji: '🌹' },
  cakes: { title: 'كيك / عيد ميلاد', emoji: '🎂' },
}

const getSizes = item => Array.isArray(item?.sizes) ? item.sizes.filter(s => s?.label && Number(s.price) > 0) : []

function ErrorToast({ msg, onClose }) {
  if (!msg) return null
  return (
    <div className="error-toast fixed top-3 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[100] bg-white rounded-[20px] shadow-[0_16px_40px_rgba(10,31,68,0.22)] border border-orange-200 overflow-hidden">
      <div className="flex items-center gap-3 p-3.5">
        <span className="shrink-0 w-11 h-11 rounded-full bg-[#FFF1E0] grid place-items-center">
          <span className="w-6 h-6 rounded-full bg-[#FF6B00] text-white grid place-items-center font-black text-sm leading-none">!</span>
        </span>
        <div className="flex-1 min-w-0 text-right">
          <p className="font-black text-[#14213D] text-sm leading-tight">أوبس، كاين مشكل</p>
          <p className="font-bold text-gray-500 text-[13px] leading-snug mt-0.5 break-words">{msg}</p>
        </div>
        <button type="button" aria-label="سد" onClick={onClose} className="shrink-0 w-8 h-8 rounded-full bg-orange-50 text-gray-500 cursor-pointer grid place-items-center p-0">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      </div>
      <div className="h-1 bg-orange-100">
        <div key={msg} className="error-progress h-full bg-[#FF6B00] rounded-full" />
      </div>
    </div>
  )
}

export default function ProductPage() {
  const { branch, id } = useParams()
  const [item, setItem] = useState(null)
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [imgIdx, setImgIdx] = useState(0)
  const [isFav, setIsFav] = useState(false)
  const [qty, setQty] = useState(1)
  const [selSize, setSelSize] = useState(0)
  const [showCart, setShowCart] = useState(false)
  const [cartQty, setCartQty] = useState(0)
  const [avg, setAvg] = useState(0)
  const [count, setCount] = useState(0)
  const [myRating, setMyRating] = useState(0)
  const [code, setCode] = useState('')
  const [ratingMsg, setRatingMsg] = useState('')
  const [ratingDone, setRatingDone] = useState(false)
  const [showBuy, setShowBuy] = useState(false)
  const [buyForm, setBuyForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [buyMsg, setBuyMsg] = useState('')
  const [buying, setBuying] = useState(false)
  const [isOpen, setIsOpen] = useState(true)
  const [addressMode, setAddressMode] = useState('address')
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const info = BRANCHES[branch] || { title: branch, emoji: '📦' }
  const showRating = branch !== 'saydaliya'
  const scrollRef = useRef(null)
  const similarRef = useRef(null)
  const cartTimerRef = useRef(null)

  const sizes = getSizes(item)
  const size = sizes[selSize] || null
  const price = size ? Number(size.price) : Number(item?.price || 0)
  const displayName = size ? `${item?.name} (${size.label})` : item?.name

  useEffect(() => {
    const update = () => setIsOpen(getJibawStatus().isOpen)
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!buyMsg && !ratingMsg) return
    const t = setTimeout(() => { setBuyMsg(''); setRatingMsg('') }, 6000)
    return () => clearTimeout(t)
  }, [buyMsg, ratingMsg])

  useEffect(() => {
    if (!showBuy) return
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
  }, [showBuy])

  function goTo(i) {
    const el = scrollRef.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  function scrollSimilar(dir) {
    similarRef.current?.scrollBy({ left: dir, behavior: 'smooth' })
  }

  function getLocation() {
    setLocMsg('')
    if (!navigator.geolocation) {
      setLocMsg('خدمة تحديد الموقع غير متوفرة على هذا الجهاز، يرجى كتابة العنوان يدوياً')
      setAddressMode('address')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) })
        setLocating(false)
      },
      () => {
        setLocating(false)
        setLocMsg('تعذّر تحديد موقعك، يرجى السماح بالوصول إلى الموقع أو كتابة العنوان يدوياً')
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
  }

  useEffect(() => { load() }, [branch, id])

  async function load() {
    setLoading(true)
    setSelSize(0)
    setQty(1)
    setImgIdx(0)
    const { data } = await supabase.from('menu_items').select('*').eq('id', id).eq('branch', branch).single()
    setItem(data || null)
    if (data) loadSimilar(data)
    try {
      const favs = JSON.parse(localStorage.getItem('jibaw_favs_' + branch) || '[]')
      setIsFav(favs.includes(Number(id)))
    } catch {}
    await loadRatings()
    setLoading(false)
  }

  async function loadSimilar(current) {
    let query = supabase.from('menu_items').select('*').eq('branch', branch).eq('is_available', true).neq('id', current.id)
    if (current.category) query = query.eq('category', current.category)
    const { data } = await query.limit(8)
    if (data && data.length >= 4) { setSimilar(data); return }
    const { data: fallback } = await supabase.from('menu_items').select('*').eq('branch', branch).eq('is_available', true).neq('id', current.id).limit(8)
    const merged = [...(data || []), ...(fallback || [])].filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i)
    setSimilar(merged.slice(0, 8))
  }

  async function loadRatings() {
    const { data } = await supabase.from('menu_ratings').select('rating').eq('item_id', id).eq('status', 'approved')
    if (data && data.length) {
      setCount(data.length)
      setAvg(data.reduce((s, r) => s + r.rating, 0) / data.length)
    } else { setCount(0); setAvg(0) }
  }

  function toggleFav() {
    try {
      let favs = JSON.parse(localStorage.getItem('jibaw_favs_' + branch) || '[]')
      favs = favs.includes(item.id) ? favs.filter(f => f !== item.id) : [...favs, item.id]
      localStorage.setItem('jibaw_favs_' + branch, JSON.stringify(favs))
      setIsFav(favs.includes(item.id))
    } catch {}
  }

  function addToCart() {
    let cart = []
    try { cart = JSON.parse(localStorage.getItem('jibaw_cart') || '[]') } catch {}
    const key = size ? `${item.id}__${size.label}` : item.id
    const entry = { ...item, id: key, item_id: item.id, name: displayName, price, size: size?.label || null }
    const found = cart.find(i => i.id === key)
    const next = found
      ? cart.map(i => i.id === key ? { ...i, qty: (i.qty || 1) + qty } : i)
      : [...cart, { ...entry, qty }]
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
    setCartQty(next.reduce((s, i) => s + (i.qty || 1), 0))
    setShowCart(true)
    if (cartTimerRef.current) clearTimeout(cartTimerRef.current)
    cartTimerRef.current = setTimeout(() => setShowCart(false), 4000)
  }

  function onBuyKeyDown(e) {
    if (e.key !== 'Enter') return
    const el = e.target
    if (el.tagName !== 'INPUT') return
    e.preventDefault()
    const inputs = [...e.currentTarget.querySelectorAll('input:not([disabled])')]
    const next = inputs[inputs.indexOf(el) + 1]
    if (next) next.focus()
    else el.blur()
  }

  async function buyNow(e) {
    e.preventDefault()
    setBuyMsg('')
    if (!buyForm.name.trim()) { setBuyMsg('يرجى كتابة الاسم الكامل'); return }
    let phone = buyForm.phone.replace(/[\s\-\.]/g, '')
    if (phone.startsWith('+212')) phone = '0' + phone.slice(4)
    if (phone.startsWith('212')) phone = '0' + phone.slice(3)
    if (!/^0[567]\d{8}$/.test(phone)) { setBuyMsg('رقم الهاتف غير صحيح - مثال: 0612345678'); return }
    if (addressMode === 'address' && !buyForm.address.trim()) { setBuyMsg('يرجى كتابة الحي / العنوان'); return }
    if (addressMode === 'gps' && !location) { setBuyMsg('يرجى إرسال موقعك أولاً، أو اختيار كتابة العنوان'); return }

    const mapsLink = location ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : ''
    const finalAddress = addressMode === 'gps'
      ? `الموقع الجغرافي${buyForm.address.trim() ? ' - ' + buyForm.address.trim() : ''}`
      : buyForm.address.trim()

    const total = price * qty + 10
    setBuying(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: buyForm.name,
          phone,
          address: finalAddress,
          note: `Items: ${displayName} x${qty} | ${buyForm.note}${mapsLink ? ` | 📍 Localisation: ${mapsLink}` : ''}`,
          total,
          website: '',
          items: [{
            id: item.id,
            name: displayName,
            branch: branch,
            image_url: item.image_url || '',
            qty: qty,
          }],
        }),
        
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.order?.id) { setBuyMsg(data.error || 'حدث خطأ - حاول مرة أخرى'); setBuying(false); return }
      try {
        localStorage.setItem('jibaw_last_branches', JSON.stringify([branch]))
        localStorage.setItem('jibaw_last_order_id', data.order.id)
        const old = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
        old.unshift({ id: data.order.id, total, date: new Date().toISOString() })
        localStorage.setItem('jibaw_my_orders', JSON.stringify(old.slice(0, 10)))
      } catch {}
      window.location.href = `/track/${data.order.id}`
    } catch (err) {
      setBuyMsg('خطأ في الاتصال - حاول مرة أخرى')
      setBuying(false)
    }
  }

  async function submitRating() {
    setRatingMsg('')
    if (!myRating) { setRatingMsg('ختار شحال من نجمة'); return }
    if (!code.trim()) { setRatingMsg('دخل الكود ديال التقييم'); return }
    const { data, error } = await supabase.rpc('submit_menu_rating', { p_item_id: Number(id), p_code: code.trim(), p_rating: myRating })
    if (error || !data) { setRatingMsg('الكود غلط ولا تستعمل من قبل'); return }
    setRatingDone(true)
    loadRatings()
  }

  if (loading) return <p className="text-center font-black py-16">جارِ البحث...</p>

  if (!item) return (
    <div className="text-center py-16 px-4">
      <div className="text-6xl">{info.emoji}</div>
      <p className="font-black text-lg mt-2">ما لقينا حتى حاجة هنا</p>
      <Link href={`/${branch}`} className="inline-block mt-4 bg-[#FF6B00] text-white font-black px-6 py-3 rounded-full">رجع ل {info.title}</Link>
    </div>
  )

  const imgs = Array.isArray(item.images) && item.images.length ? item.images : (item.image_url ? [item.image_url] : [])
  const buyTotal = price * qty + 10
  const buyInputCls = "w-full bg-white rounded-2xl px-4 py-3.5 font-bold text-right outline-none shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00]"

  return (
    <div className="rounded-3xl overflow-hidden bg-[linear-gradient(180deg,#FFF1E0_0%,#FFF8F0_35%,#FFFFFF_100%)] border border-orange-100 shadow-sm p-3 md:p-5 w-full max-w-full box-border">
      <style jsx>{`
        @keyframes error-in {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .error-toast { animation: error-in 0.35s ease-out; }
        @keyframes error-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
        .error-progress { animation: error-progress 6s linear forwards; }
      `}</style>

      <ErrorToast msg={buyMsg || ratingMsg} onClose={() => { setBuyMsg(''); setRatingMsg('') }} />

      {showCart && (
        <Link href="/checkout" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-[#5e5e5e] text-white px-5 py-3 rounded-full font-black shadow-xl whitespace-nowrap">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 w-auto object-contain" />
          عرض السلة ({cartQty})
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
          <span onClick={e => { e.preventDefault(); e.stopPropagation(); setShowCart(false); if (cartTimerRef.current) clearTimeout(cartTimerRef.current) }} className="w-6 h-6 rounded-full grid place-items-center cursor-pointer">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" className="block"><path d="M18 6L6 18" /><path d="M6 6l12 12" /></svg>
          </span>
        </Link>
      )}

      <Link href={`/${branch}`} className="inline-flex items-center gap-1.5 font-black text-sm text-gray-700 bg-white border border-orange-100 rounded-full px-4 py-2 shadow-sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
        رجع ل {info.title}
      </Link>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-orange-100 self-start min-w-0">
          <div className="relative">
            {imgs.length ? (
              <div ref={scrollRef} dir="ltr" onScroll={e => setImgIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
                className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {imgs.map((src, i) => (
                  <img key={i} src={src} alt={item.name} draggable={false} className="w-full min-w-full snap-center h-72 md:h-96 object-cover select-none" />
                ))}
              </div>
            ) : (
              <div className="flex w-full h-72 md:h-96 items-center justify-center text-8xl bg-[#FFE4C7]">{info.emoji}</div>
            )}
            <button type="button" onClick={toggleFav} className="absolute top-3 left-3 w-10 h-10 bg-white rounded-full grid place-items-center shadow cursor-pointer">
              <svg width="19" height="19" viewBox="0 0 24 24" fill={isFav ? '#EF4444' : 'none'} stroke={isFav ? '#EF4444' : '#4B5563'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
            </button>
            {sizes.length > 0 && <span className="absolute bottom-3 right-3 bg-[#FF6B00] text-white text-xs font-black px-3 py-1 rounded-full shadow">عندو أحجام</span>}
            {imgs.length > 1 && (
              <>
                <span className="absolute top-3 right-3 bg-black/50 text-white text-xs font-black px-2.5 py-1 rounded-full">{imgIdx + 1}/{imgs.length}</span>
                <button type="button" onClick={() => goTo(Math.max(0, imgIdx - 1))} className="hidden md:grid place-items-center absolute top-1/2 -translate-y-1/2 left-3 w-10 h-10 bg-white rounded-full shadow cursor-pointer">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M15 18l-6-6 6-6" /></svg>
                </button>
                <button type="button" onClick={() => goTo(Math.min(imgs.length - 1, imgIdx + 1))} className="hidden md:grid place-items-center absolute top-1/2 -translate-y-1/2 right-3 w-10 h-10 bg-white rounded-full shadow cursor-pointer">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M9 18l6-6-6-6" /></svg>
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {imgs.map((_, i) => <span key={i} className={`h-2 rounded-full ${i === imgIdx ? 'w-5 bg-[#FF6B00]' : 'w-2 bg-white/80'}`} />)}
                </div>
              </>
            )}
          </div>
          {imgs.length > 1 && (
            <div className="flex gap-2 p-2 bg-white overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {imgs.map((src, i) => (
                <button key={i} type="button" onClick={() => goTo(i)} className={`shrink-0 rounded-xl overflow-hidden border-2 cursor-pointer ${i === imgIdx ? 'border-[#FF6B00]' : 'border-transparent opacity-60'}`}>
                  <img src={src} alt="صورة" className="w-16 h-16 object-cover block" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[24px] shadow-sm border border-orange-100 p-4 md:p-5 text-right min-w-0">
          <h1 className="font-black text-xl md:text-2xl break-words">{item.name}</h1>

          {showRating && (
            <div className="flex items-center gap-2 mt-2">
              <span dir="ltr" className="flex flex-row shrink-0 text-lg leading-none">
                {[1, 2, 3, 4, 5].map(n => <span key={n} className={count && n <= Math.round(avg) ? 'text-[#FF6B00]' : 'text-gray-300'}>★</span>)}
              </span>
              <span className="text-gray-500 text-sm font-bold">{count ? `${avg.toFixed(1)} (${count} تقييم)` : ' لا يوجد تقييم'}</span>
            </div>
          )}

          <div className="text-[#FF6B00] font-black text-3xl mt-3">{price} <span className="text-lg">درهم</span></div>

          <div className="text-gray-500 font-bold mt-2 truncate">
            👤 {item.seller_name || 'JIBAW - جيب او!'} <span className="text-gray-300">|</span> 📍 {item.city || 'بني ملال'}
          </div>

          {item.description && (
            <p className="text-gray-700 font-bold leading-relaxed mt-4 whitespace-pre-line break-words">{item.description}</p>
          )}

          {sizes.length > 0 && (
            <div className="mt-5">
              <p className="font-black mb-2">ختار الحجم</p>
              <div className="grid grid-cols-3 gap-2">
                {sizes.map((s, i) => (
                  <button key={i} type="button" onClick={() => setSelSize(i)}
                    className={`relative rounded-2xl border-2 p-3 cursor-pointer transition active:scale-95 ${i === selSize ? 'border-[#FF6B00] bg-[#FFF1E0] shadow-sm' : 'border-gray-200 bg-white'}`}>
                    {i === selSize && <span className="absolute -top-2 -left-2 w-5 h-5 bg-[#FF6B00] text-white rounded-full grid place-items-center text-[11px] font-black shadow">✓</span>}
                    <div className="font-black">{s.label}</div>
                    <div className={`font-black text-sm mt-0.5 ${i === selSize ? 'text-[#FF6B00]' : 'text-gray-500'}`}>{s.price} درهم</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-stretch gap-2.5 mt-6">
            <div className="flex items-center gap-2 bg-orange-50 rounded-2xl px-2 shrink-0">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 bg-white rounded-full grid place-items-center font-black cursor-pointer shadow-sm active:scale-90 transition-transform">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="3" strokeLinecap="round" className="block"><path d="M5 12h14" /></svg>
              </button>
              <span className="font-black w-5 text-center">{qty}</span>
              <button type="button" onClick={() => setQty(qty + 1)} className="w-8 h-8 bg-white rounded-full grid place-items-center font-black cursor-pointer shadow-sm active:scale-90 transition-transform">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="3" strokeLinecap="round" className="block"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
              </button>
            </div>
            <button type="button" onClick={addToCart} className="flex-1 min-w-0 h-[52px] flex items-center justify-center gap-2 whitespace-nowrap bg-white border-2 border-[#FF6B00] text-[#FF6B00] font-black text-base md:text-lg rounded-2xl cursor-pointer transition-transform duration-150 active:scale-[0.98]">
              زيد ف السلة <span className="text-lg leading-none">🛒</span>
            </button>
          </div>

          <button type="button" onClick={() => { setBuyMsg(''); setShowBuy(true) }} className="w-full h-[52px] flex items-center justify-center gap-2 whitespace-nowrap bg-[#FF6B00] text-white font-black text-base md:text-lg rounded-2xl cursor-pointer shadow-lg shadow-orange-200 mt-3 transition-transform duration-150 active:scale-[0.98]">
            {isOpen ? `⚡ شري دابا - ${buyTotal} درهم` : `🌙 طلب دابا - ${buyTotal} درهم`}
          </button>

          <p className="text-center text-xs font-bold text-gray-500 mt-3">
            {isOpen
              ? '🛵 التوصيل 10 درهم لباب دارك ف بني ملال - الدفع عند الاستلام'
              : '🌙 حنا مسدودين دابا، كنفتحو مع 09:00 - غادي نعيطو ليك ملي نفتحو'}
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-4 text-right">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-black text-lg md:text-xl">شوف حتى هادو 👇</h2>
            <div className="hidden md:flex gap-2">
              <button type="button" onClick={() => scrollSimilar(400)} className="w-9 h-9 bg-white border border-orange-100 rounded-full grid place-items-center shadow-sm cursor-pointer hover:bg-orange-50">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M9 18l6-6-6-6" /></svg>
              </button>
              <button type="button" onClick={() => scrollSimilar(-400)} className="w-9 h-9 bg-white border border-orange-100 rounded-full grid place-items-center shadow-sm cursor-pointer hover:bg-orange-50">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
            </div>
          </div>
          <div ref={similarRef} className="flex gap-2.5 mt-3 overflow-x-auto pb-1 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {similar.map(p => {
              const pSizes = getSizes(p)
              return (
                <Link key={p.id} href={`/${branch}/${p.id}`} className="shrink-0 w-[148px] md:w-[180px] snap-start bg-white rounded-[20px] overflow-hidden border border-orange-100 shadow-sm">
                  <div className="relative">
                    {p.image_url
                      ? <img src={p.image_url} alt={p.name} loading="lazy" decoding="async" className="w-full h-28 md:h-36 object-cover" />
                      : <div className="w-full h-28 md:h-36 bg-[#FFE4C7] flex items-center justify-center text-5xl">{info.emoji}</div>}
                    {pSizes.length > 0 && <span className="absolute bottom-2 right-2 bg-[#FF6B00] text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow">عندو أحجام</span>}
                  </div>
                  <div className="p-2.5">
                    <div className="font-black text-sm truncate">{p.name}</div>
                    <div className="text-gray-500 text-[11px] font-bold truncate mt-0.5">👤 {p.seller_name || 'Jibaw'} | 📍 {p.city || 'بني ملال'}</div>
                    <div className="text-[#FF6B00] font-black mt-1">
                      {pSizes.length ? `ابتداءً من ${Math.min(...pSizes.map(s => Number(s.price)))}` : p.price} <span className="text-xs">درهم</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {showRating && (
        <div className="bg-white rounded-[24px] shadow-sm border border-orange-100 p-4 md:p-5 mt-4 text-right">
          <h2 className="font-black text-lg">أضف تقييماً ⭐</h2>
          {ratingDone ? (
            <p className="font-black text-green-600 mt-2">شكرا! التقييم ديالك تسجل ✅</p>
          ) : (
            <>
              <p className="text-gray-500 text-sm font-bold mt-1">إلا شريتي هاد الحاجة، غادي يوصلك كود ديال التقييم. دخلو هنا و ختار التقييم.</p>
              <div dir="ltr" className="flex flex-row gap-1 mt-3 justify-end">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => setMyRating(n)} className={`text-4xl leading-none cursor-pointer ${n <= myRating ? 'text-[#FF6B00]' : 'text-gray-300'}`}>★</button>
                ))}
              </div>
              <div className="flex gap-2 mt-3">
                <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} onKeyDown={e => { if (e.key === 'Enter') submitRating() }} placeholder="الكود - مثلا: JIBAW-1234"
                  className="flex-1 min-w-0 bg-orange-50 rounded-2xl px-4 py-3 font-black text-center outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00]" />
                <button type="button" onClick={submitRating} className="shrink-0 bg-[#FF6B00] text-white font-black px-5 md:px-6 rounded-2xl cursor-pointer active:scale-[0.98] transition-transform">صيفط</button>
              </div>
            </>
          )}
        </div>
      )}

      {showBuy && (
        <div className="fixed inset-0 z-[80] bg-black/60 flex items-end md:items-center justify-center p-0 md:p-3 overscroll-none" onClick={() => setShowBuy(false)}>
          <div className="relative bg-[linear-gradient(180deg,#FFF7ED_0%,#FFE8D2_100%)] rounded-t-[28px] md:rounded-[28px] w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
            <button type="button" aria-label="سد" onClick={() => setShowBuy(false)} className="absolute top-4 left-4 z-20 w-9 h-9 bg-white rounded-full text-gray-500 cursor-pointer shadow grid place-items-center p-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
            <div className="max-h-[94dvh] overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] p-5 m-1.5 [direction:ltr] [&>*]:[direction:rtl] [scrollbar-width:thin] [scrollbar-color:#FF6B00_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#FF6B00] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
              <div className="relative text-center">
                <h2 className="font-black text-2xl text-[#14213D] px-10">{isOpen ? '⚡ شري دابا' : '🌙 طلب دابا'}</h2>
                <p className="font-bold text-gray-600 mt-1">
                  {isOpen ? 'عمّر المعلومات و حنا نعيطو ليك للتأكيد' : 'حنا مسدودين دابا، عمّر المعلومات وغادي نعيطو ليك ملي نفتحو مع 09:00'}
                </p>
              </div>

              {!isOpen && (
                <div className="bg-white border border-orange-200 rounded-2xl p-3.5 mt-4 text-center">
                  <p className="font-black">🌙 كنفتحو مع 09:00</p>
                  <p className="text-sm font-bold text-gray-600 mt-1">الطلب ديالك غادي يتسجل دابا، وغادي نعيطو ليك للتأكيد ملي نفتحو.</p>
                </div>
              )}

              <div className="bg-white rounded-2xl p-3.5 mt-4 shadow-sm flex items-center gap-3">
                {imgs[0] && <img src={imgs[0]} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />}
                <div className="flex-1 min-w-0 text-right">
                  <div className="font-black truncate">{displayName}</div>
                  <div className="text-gray-500 text-sm font-bold">{price} درهم × {qty}</div>
                </div>
                <div className="text-left shrink-0">
                  <div className="text-gray-500 text-xs font-bold">+ توصيل 10 درهم</div>
                  <div className="text-[#FF6B00] font-black text-xl">{buyTotal} درهم</div>
                </div>
              </div>

              <form onKeyDown={onBuyKeyDown} onSubmit={buyNow} className="space-y-3 mt-4">
                <input value={buyForm.name} onChange={e => setBuyForm({ ...buyForm, name: e.target.value })} placeholder="الاسم الكامل *" className={buyInputCls} />
                <input type="tel" maxLength={10} inputMode="numeric" value={buyForm.phone} onChange={e => setBuyForm({ ...buyForm, phone: e.target.value.replace(/[^0-9]/g, '') })} placeholder="رقم الهاتف - 0612345678 *" className={buyInputCls} />
                <input value="بني ملال" disabled className={buyInputCls + ' bg-gray-50 text-gray-500'} />

                <div>
                  <p className="font-black text-sm mb-2 text-right">عنوان التوصيل</p>
                  <div className="grid grid-cols-2 gap-2 bg-white/60 border border-orange-100 p-1.5 rounded-2xl">
                    <button type="button" onClick={() => setAddressMode('address')} className={`py-2.5 rounded-xl font-black text-sm cursor-pointer ${addressMode === 'address' ? 'bg-[#FF6B00] text-white shadow' : 'bg-white text-gray-600'}`}>
                      كتابة العنوان
                    </button>
                    <button type="button" onClick={() => setAddressMode('gps')} className={`py-2.5 rounded-xl font-black text-sm cursor-pointer flex items-center justify-center gap-2 ${addressMode === 'gps' ? 'bg-[#FF6B00] text-white shadow' : 'bg-white text-gray-600'}`}>
                      <img src={MAP_ICON} alt="الموقع" className="w-5 h-5 object-contain" />
                      إرسال موقعي
                    </button>
                  </div>
                </div>

                {addressMode === 'address' ? (
                  <input value={buyForm.address} onChange={e => setBuyForm({ ...buyForm, address: e.target.value })} placeholder="الحي / العنوان *" className={buyInputCls} />
                ) : (
                  <div className="space-y-2">
                    {!location ? (
                      <button type="button" onClick={getLocation} disabled={locating} className="w-full py-4 rounded-2xl font-black bg-gray-800 text-white cursor-pointer flex items-center justify-center gap-2">
                        <img src={MAP_ICON} alt="الموقع" className="w-6 h-6 object-contain" />
                        {locating ? 'جارٍ تحديد موقعك...' : 'إرسال موقعي الحالي'}
                      </button>
                    ) : (
                      <div className="bg-green-50 border border-green-200 rounded-2xl p-3.5">
                        <div className="flex justify-between items-center gap-2">
                          <b className="text-green-700 flex items-center gap-2">
                            <img src={MAP_ICON} alt="الموقع" className="w-5 h-5 object-contain" />
                            تم استلام موقعك بنجاح
                          </b>
                          <button type="button" onClick={() => setLocation(null)} className="text-red-500 font-black text-sm cursor-pointer">حذف ✕</button>
                        </div>
                        <p className="text-xs text-gray-500 font-bold mt-1 text-right">دقة الموقع: حوالي {location.accuracy} متر</p>
                        <a href={`https://www.google.com/maps?q=${location.lat},${location.lng}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-2 bg-green-600 text-white px-4 py-2 rounded-full font-black text-sm">
                          <img src={MAP_ICON} alt="الخريطة" className="w-4 h-4 object-contain" />
                          عرض الموقع على الخريطة
                        </a>
                      </div>
                    )}
                    {locMsg && <p className="text-red-500 font-bold text-sm text-right">{locMsg}</p>}
                    <input value={buyForm.address} onChange={e => setBuyForm({ ...buyForm, address: e.target.value })} placeholder="تفاصيل إضافية: الطابق، لون الباب، علامة قريبة... (اختياري)" className={buyInputCls} />
                  </div>
                )}

                <input value={buyForm.note} onChange={e => setBuyForm({ ...buyForm, note: e.target.value })} placeholder="ملاحظة (اختياري)" className={buyInputCls} />

                <div className="bg-orange-50 border-2 border-[#FF6B00] p-3.5 rounded-2xl text-right">
                  <div className="font-black">✅ الدفع عند الاستلام (نقداً)</div>
                  <div className="text-sm text-gray-500 font-bold">
                    {isOpen
                      ? 'اضغط على أكّد الطلب، وسنتصل بك للتأكيد'
                      : 'اضغط على أكّد الطلب، وسنتصل بك عند فتحنا مع 09:00 للتأكيد'}
                  </div>
                </div>

                <button disabled={buying} className="w-full bg-[#FF6B00] text-white py-4 rounded-2xl font-black text-lg cursor-pointer shadow-lg active:scale-[0.98] transition-transform">
                  {buying ? 'جارٍ الإرسال... ⏳' : isOpen ? `أكّد الطلب - ${buyTotal} درهم` : `أكّد الطلب - غادي نعيطو ليك مع 09:00`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}