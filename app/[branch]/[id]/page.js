'use client'
import { useEffect, useState, useRef } from 'react'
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

export default function ProductPage() {
  const { branch, id } = useParams()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [imgIdx, setImgIdx] = useState(0)
  const [isFav, setIsFav] = useState(false)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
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
  const info = BRANCHES[branch] || { title: branch, emoji: '📦' }
  const showRating = branch !== 'saydaliya'
  const scrollRef = useRef(null)

  function goTo(i) {
    const el = scrollRef.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  useEffect(() => { load() }, [branch, id])

  async function load() {
    const { data } = await supabase.from('menu_items').select('*').eq('id', id).eq('branch', branch).single()
    setItem(data || null)
    try {
      const favs = JSON.parse(localStorage.getItem('jibaw_favs_' + branch) || '[]')
      setIsFav(favs.includes(Number(id)))
    } catch {}
    await loadRatings()
    setLoading(false)
  }

  async function loadRatings() {
    const { data } = await supabase.from('menu_ratings').select('rating').eq('item_id', id).eq('status', 'approved')
    if (data && data.length) {
      setCount(data.length)
      setAvg(data.reduce((s, r) => s + r.rating, 0) / data.length)
    } else {
      setCount(0)
      setAvg(0)
    }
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
    const found = cart.find(i => i.id === item.id)
    const next = found
      ? cart.map(i => i.id === item.id ? { ...i, qty: (i.qty || 1) + qty } : i)
      : [...cart, { ...item, qty }]
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
    setAdded(true)
    setTimeout(() => setAdded(false), 3000)
  }

  async function buyNow(e) {
    e.preventDefault()
    setBuyMsg('')
    let phone = buyForm.phone.replace(/[\s\-\.]/g, '')
    if (phone.startsWith('+212')) phone = '0' + phone.slice(4)
    if (phone.startsWith('212')) phone = '0' + phone.slice(3)
    if (!/^0[567]\d{8}$/.test(phone)) {
      setBuyMsg('رقم الهاتف غير صحيح - مثال: 0612345678')
      return
    }
    const total = item.price * qty + 10
    setBuying(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: buyForm.name,
          phone,
          address: buyForm.address,
          note: `Items: ${item.name} x${qty} | ${buyForm.note}`,
          total,
          website: '',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.order?.id) {
        setBuyMsg(data.error || 'حدث خطأ - حاول مرة أخرى')
        setBuying(false)
        return
      }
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
    const { data, error } = await supabase.rpc('submit_menu_rating', {
      p_item_id: Number(id),
      p_code: code.trim(),
      p_rating: myRating,
    })
    if (error || !data) { setRatingMsg('الكود غلط ولا تستعمل من قبل'); return }
    setRatingDone(true)
    loadRatings()
  }

  if (loading) return <p className="text-center font-black py-16">كانقلبو...</p>

  if (!item) return (
    <div className="text-center py-16 px-4">
      <div className="text-6xl">{info.emoji}</div>
      <p className="font-black text-lg mt-2">ما لقينا حتى حاجة هنا</p>
      <Link href={`/${branch}`} className="inline-block mt-4 bg-[#FF6B00] text-white font-black px-6 py-3 rounded-full">رجع ل {info.title}</Link>
    </div>
  )

  const imgs = Array.isArray(item.images) && item.images.length ? item.images : (item.image_url ? [item.image_url] : [])
  const buyTotal = item.price * qty + 10
  const buyInputCls = "w-full bg-white rounded-2xl px-4 py-3.5 font-bold text-right outline-none shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00]"

  return (
    <div className="rounded-3xl overflow-hidden bg-[linear-gradient(180deg,#FFF1E0_0%,#FFF8F0_35%,#FFFFFF_100%)] border border-orange-100 shadow-sm p-3 md:p-5">
      <Link href={`/${branch}`} className="inline-flex items-center gap-1 font-black text-sm text-gray-700 bg-white border border-orange-100 rounded-full px-4 py-2 shadow-sm">
        → رجع ل {info.title}
      </Link>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-orange-100 self-start">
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

            <button type="button" onClick={toggleFav} className="absolute top-3 left-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow cursor-pointer text-lg leading-none">
              <span className={isFav ? 'text-red-500' : 'text-gray-600'}>{isFav ? '♥' : '♡'}</span>
            </button>

            {imgs.length > 1 && (
              <>
                <span className="absolute top-3 right-3 bg-black/50 text-white text-xs font-black px-2.5 py-1 rounded-full">{imgIdx + 1}/{imgs.length}</span>
                <button type="button" dir="ltr" onClick={() => goTo(Math.max(0, imgIdx - 1))} className="absolute top-1/2 -translate-y-1/2 left-3 w-10 h-10 bg-white rounded-full shadow flex items-center justify-center font-black text-xl cursor-pointer">‹</button>
                <button type="button" dir="ltr" onClick={() => goTo(Math.min(imgs.length - 1, imgIdx + 1))} className="absolute top-1/2 -translate-y-1/2 right-3 w-10 h-10 bg-white rounded-full shadow flex items-center justify-center font-black text-xl cursor-pointer">›</button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {imgs.map((_, i) => <span key={i} className={`h-2 rounded-full ${i === imgIdx ? 'w-5 bg-[#FF6B00]' : 'w-2 bg-white/80'}`} />)}
                </div>
              </>
            )}
          </div>

          {imgs.length > 1 && (
            <div className="flex gap-2 p-2 bg-white overflow-x-auto">
              {imgs.map((src, i) => (
                <button key={i} type="button" onClick={() => goTo(i)} className={`shrink-0 rounded-xl overflow-hidden border-2 cursor-pointer ${i === imgIdx ? 'border-[#FF6B00]' : 'border-transparent opacity-60'}`}>
                  <img src={src} alt="صورة" className="w-16 h-16 object-cover block" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[24px] shadow-sm border border-orange-100 p-5 text-right">
          <h1 className="font-black text-2xl">{item.name}</h1>

          {showRating && (
            <div className="flex items-center gap-2 mt-2">
              <span dir="ltr" className="flex flex-row text-lg leading-none tracking-tight">
                {[1, 2, 3, 4, 5].map(n => <span key={n} className={count && n <= Math.round(avg) ? 'text-[#FF6B00]' : 'text-gray-300'}>★</span>)}
              </span>
              <span className="text-gray-500 text-sm font-bold">{count ? `${avg.toFixed(1)} (${count} تقييم)` : 'مزال ما كاين تقييم'}</span>
            </div>
          )}

          <div className="text-[#FF6B00] font-black text-3xl mt-3">{item.price} <span className="text-lg">درهم</span></div>

          <div className="text-gray-500 font-bold mt-2">
            👤 {item.seller_name || 'JIBAW - جيب او!'} <span className="text-gray-300">|</span> 📍 {item.city || 'بني ملال'}
          </div>

          {item.description && (
            <p className="text-gray-700 font-bold leading-relaxed mt-4 whitespace-pre-line">{item.description}</p>
          )}

          <div className="flex items-center gap-3 mt-6">
            <div className="flex items-center gap-3 bg-orange-50 rounded-full px-3 py-2">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 bg-white rounded-full font-black cursor-pointer shadow-sm">−</button>
              <span className="font-black w-5 text-center">{qty}</span>
              <button type="button" onClick={() => setQty(qty + 1)} className="w-8 h-8 bg-white rounded-full font-black cursor-pointer shadow-sm">+</button>
            </div>
            <button type="button" onClick={addToCart} className="flex-1 bg-white border-2 border-[#FF6B00] text-[#FF6B00] font-black text-lg py-3 rounded-2xl cursor-pointer">
              {added ? 'تزادت ف السلة ✅' : 'زيد ف السلة 🛒'}
            </button>
          </div>

          <button type="button" onClick={() => setShowBuy(true)} className="w-full bg-[#FF6B00] text-white font-black text-lg py-3.5 rounded-2xl cursor-pointer shadow-lg shadow-orange-200 mt-3">
            ⚡ شري دابا - {buyTotal} درهم
          </button>

          {added && (
            <Link href="/checkout" className="block text-center mt-3 bg-[#14213D] text-white font-black py-3.5 rounded-2xl">
              كمّل الطلب →
            </Link>
          )}

          <p className="text-center text-xs font-bold text-gray-500 mt-3">🛵 التوصيل 10 درهم لباب دارك ف بني ملال - الدفع عند الاستلام</p>
        </div>
      </div>

      {showRating && (
        <div className="bg-white rounded-[24px] shadow-sm border border-orange-100 p-5 mt-4 text-right">
          <h2 className="font-black text-lg">قيّم هاد الحاجة ⭐</h2>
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
                <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="الكود - مثلا: JIBAW-1234"
                  className="flex-1 min-w-0 bg-orange-50 rounded-2xl px-4 py-3 font-black text-center outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00]" />
                <button type="button" onClick={submitRating} className="bg-[#FF6B00] text-white font-black px-6 rounded-2xl cursor-pointer">صيفط</button>
              </div>
              {ratingMsg && <p className="text-red-500 font-bold text-sm mt-2">{ratingMsg}</p>}
            </>
          )}
        </div>
      )}

      {showBuy && (
        <div className="fixed inset-0 z-[80] bg-black/60 flex items-end md:items-center justify-center p-0 md:p-3" onClick={() => setShowBuy(false)}>
          <div className="bg-[linear-gradient(180deg,#FFF7ED_0%,#FFE8D2_100%)] rounded-t-[28px] md:rounded-[28px] w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="max-h-[94vh] overflow-y-auto p-5 m-1.5 [direction:ltr] [&>*]:[direction:rtl] [scrollbar-width:thin] [scrollbar-color:#FF6B00_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#FF6B00] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
              <div className="relative text-center">
                <button type="button" onClick={() => setShowBuy(false)} className="absolute left-0 top-0 w-9 h-9 bg-white rounded-full font-black text-gray-500 cursor-pointer shadow-sm">✕</button>
                <h2 className="font-black text-2xl text-[#14213D]">⚡ شري دابا</h2>
                <p className="font-bold text-gray-600 mt-1">عمّر المعلومات و حنا نعيطو ليك للتأكيد</p>
              </div>

              <div className="bg-white rounded-2xl p-3.5 mt-4 shadow-sm flex items-center gap-3">
                {imgs[0] && <img src={imgs[0]} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />}
                <div className="flex-1 min-w-0 text-right">
                  <div className="font-black truncate">{item.name}</div>
                  <div className="text-gray-500 text-sm font-bold">{item.price} درهم × {qty}</div>
                </div>
                <div className="text-left shrink-0">
                  <div className="text-gray-500 text-xs font-bold">+ توصيل 10 درهم</div>
                  <div className="text-[#FF6B00] font-black text-xl">{buyTotal} درهم</div>
                </div>
              </div>

              <form onSubmit={buyNow} className="space-y-3 mt-4">
                <input required value={buyForm.name} onChange={e => setBuyForm({ ...buyForm, name: e.target.value })} placeholder="الاسم الكامل *" className={buyInputCls} />
                <input required type="tel" maxLength={10} inputMode="numeric" value={buyForm.phone} onChange={e => setBuyForm({ ...buyForm, phone: e.target.value.replace(/[^0-9]/g, '') })} placeholder="رقم الهاتف - 0612345678 *" className={buyInputCls} />
                <input value="بني ملال" disabled className={buyInputCls + ' bg-gray-50 text-gray-500'} />
                <input required value={buyForm.address} onChange={e => setBuyForm({ ...buyForm, address: e.target.value })} placeholder="الحي / العنوان *" className={buyInputCls} />
                <input value={buyForm.note} onChange={e => setBuyForm({ ...buyForm, note: e.target.value })} placeholder="ملاحظة (اختياري)" className={buyInputCls} />

                <div className="bg-orange-50 border-2 border-[#FF6B00] p-3.5 rounded-2xl text-right">
                  <div className="font-black">✅ الدفع عند الاستلام (نقداً)</div>
                  <div className="text-sm text-gray-500 font-bold">اضغط على أكّد الطلب، وسنتصل بك للتأكيد</div>
                </div>

                {buyMsg && <p className="text-red-500 font-bold text-sm">{buyMsg}</p>}
                <button disabled={buying} className="w-full bg-[#FF6B00] text-white py-4 rounded-2xl font-black text-lg cursor-pointer shadow-lg">
                  {buying ? 'جارٍ الإرسال... ⏳' : `أكّد الطلب - ${buyTotal} درهم`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}