'use client'
import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const DEMO = [
  { id: 'demo1', title: 'iPhone 12', price: 2500, condition: 'مستعمل بحال جديد', city: 'بني ملال', seller_name: 'يوسف', description: 'آيفون 12 أزرق، مستعمل بحال جديد.', img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=900&q=80' },
  { id: 'demo2', title: 'Sneakers', price: 350, condition: 'سباردريات', city: 'بني ملال', seller_name: 'سارة', description: '', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80' },
  { id: 'demo3', title: 'كرسي خشبي', price: 200, condition: '', city: 'بني ملال', seller_name: 'عمر', description: '', img: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=900&q=80' },
  { id: 'demo4', title: 'Samsung TV', price: 1800, condition: 'Samsung', city: 'بني ملال', seller_name: 'خديجة', description: '', img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80' },
]

function timeAgo(date) {
  if (!date) return 'دابا'
  const mins = Math.floor((Date.now() - new Date(date)) / 60000)
  if (mins < 60) return mins <= 1 ? 'دابا' : `قبل ${mins} دقيقة`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return hours === 1 ? 'قبل ساعة' : `قبل ${hours} سوايع`
  const days = Math.floor(hours / 24)
  return days === 1 ? 'قبل نهار' : `قبل ${days} أيام`
}

export default function JutiaProductPage() {
  const { id } = useParams()
  const router = useRouter()
  const [item, setItem] = useState(null)
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState(0)
  const [isFav, setIsFav] = useState(false)
  const [avg, setAvg] = useState(0)
  const [ratingCount, setRatingCount] = useState(0)
  const [myRating, setMyRating] = useState(0)
  const [selected, setSelected] = useState(0)
  const [hover, setHover] = useState(0)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [sendingRating, setSendingRating] = useState(false)
  const galleryRef = useRef(null)
  const similarRef = useRef(null)

  function goTo(i) {
    setActive(i)
    galleryRef.current?.scrollTo({ left: i * galleryRef.current.clientWidth, behavior: 'smooth' })
  }

  function scrollSimilar(dir) {
    similarRef.current?.scrollBy({ left: dir, behavior: 'smooth' })
  }

  useEffect(() => {
    async function load() {
      const demo = DEMO.find(d => d.id === id)
      if (demo) {
        setItem(demo)
        setSimilar(DEMO.filter(d => d.id !== id))
        setLoading(false)
      } else {
        const { data } = await supabase.from('jutia_items').select('*').eq('id', id).single()
        setItem(data)
        setLoading(false)
        if (data) loadSimilar(data)
        const { data: ratings } = await supabase.from('jutia_ratings').select('rating').eq('item_id', id).eq('status', 'approved')
        if (ratings && ratings.length) {
          setRatingCount(ratings.length)
          setAvg(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length)
        }
      }
      try {
        setIsFav(JSON.parse(localStorage.getItem('jutia_favs') || '[]').includes(id))
        setMyRating(Number(localStorage.getItem('jutia_rated_' + id) || 0))
      } catch {}
    }
    load()
  }, [id])

  async function loadSimilar(current) {
    let query = supabase.from('jutia_items').select('*')
      .eq('status', 'approved')
      .neq('id', current.id)
    if (current.category) query = query.eq('category', current.category)
    const { data } = await query.order('created_at', { ascending: false }).limit(8)

    if (data && data.length >= 4) {
      setSimilar(data)
      return
    }

    const { data: fallback } = await supabase.from('jutia_items').select('*')
      .eq('status', 'approved')
      .neq('id', current.id)
      .order('created_at', { ascending: false })
      .limit(8)

    const merged = [...(data || []), ...(fallback || [])]
      .filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i)
    setSimilar(merged.slice(0, 8))
  }

  async function submitRating() {
    if (!selected || myRating || sendingRating) return
    if (!code.trim()) { setCodeError('دخل كود التقييم لي عطيناك ملي شريتي'); return }
    setSendingRating(true)
    setCodeError('')
    if (!String(id).startsWith('demo')) {
      const { data, error } = await supabase.rpc('submit_jutia_rating', { p_item_id: id, p_code: code.trim(), p_rating: selected })
      if (error) { setCodeError('Erreur: ' + error.message); setSendingRating(false); return }
      if (!data) { setCodeError('هاد الكود غير صحيح أو تستعمل من قبل'); setSendingRating(false); return }
    }
    try { localStorage.setItem('jutia_rated_' + id, String(selected)) } catch {}
    const newCount = ratingCount + 1
    setAvg((avg * ratingCount + selected) / newCount)
    setRatingCount(newCount)
    setMyRating(selected)
    setSendingRating(false)
  }

  function toggleFav() {
    try {
      const favs = JSON.parse(localStorage.getItem('jutia_favs') || '[]')
      const next = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id]
      localStorage.setItem('jutia_favs', JSON.stringify(next))
      setIsFav(next.includes(id))
    } catch {}
  }

  async function share() {
    const data = { title: item.title, text: `${item.title} - ${item.price} درهم في Jibaw`, url: window.location.href }
    if (navigator.share) { try { await navigator.share(data) } catch {} }
    else { await navigator.clipboard.writeText(data.url); alert('تكوبيا الرابط ✅') }
  }

  if (loading) return <p className="text-center font-black py-16">جارِ البحث...</p>
  if (!item) return (
    <div className="text-center py-16">
      <p className="font-black text-xl">هاد الحاجة ما بقاتش كاينة</p>
      <button onClick={() => router.push('/jutia')} className="mt-4 bg-[#FF6B00] text-white font-black px-6 py-3 rounded-full cursor-pointer">رجع للجوطية</button>
    </div>
  )

  const imgs = Array.isArray(item.images) && item.images.length ? item.images : [item.image_url || item.img]
  const phone = (item.seller_phone || '').replace(/^0/, '212')
  const waText = encodeURIComponent(`سلام، بغيت نطلب هاد الحاجة من الجوطية: ${item.title} بـ ${item.price} درهم`)
  const shownStars = hover || selected || myRating || Math.round(avg)

  return (
    <div dir="rtl" className="rounded-3xl overflow-hidden bg-[linear-gradient(180deg,#FFF1E0_0%,#FFF8F0_45%,#FFFFFF_100%)] border border-orange-100 shadow-sm p-3 md:p-5 w-full max-w-full box-border">
      <div className="max-w-4xl mx-auto md:grid md:grid-cols-2 md:gap-5 md:items-start">
        <div className="min-w-0">
          <div className="relative">
            <div ref={galleryRef} dir="ltr" onScroll={e => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex overflow-x-auto snap-x snap-mandatory rounded-[26px] shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {imgs.map((src, i) => (
                <img key={i} src={src} alt={item.title} draggable={false} className="w-full min-w-full h-[300px] md:h-[400px] object-cover snap-center select-none" />
              ))}
            </div>
            <button type="button" onClick={() => router.back()} className="absolute top-3 left-3 w-11 h-11 md:w-10 md:h-10 bg-white rounded-full grid place-items-center shadow cursor-pointer">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
            </button>
            <button type="button" onClick={toggleFav} className="absolute top-3 right-3 w-11 h-11 md:w-10 md:h-10 bg-white rounded-full grid place-items-center shadow cursor-pointer">
              <svg width="20" height="20" viewBox="0 0 24 24" fill={isFav ? '#EF4444' : 'none'} stroke={isFav ? '#EF4444' : '#14213D'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
            </button>
            {imgs.length > 1 && (
              <>
                <button type="button" onClick={() => goTo(Math.max(0, active - 1))} className="hidden md:grid place-items-center absolute top-1/2 -translate-y-1/2 left-3 w-10 h-10 bg-white rounded-full shadow cursor-pointer">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M15 18l-6-6 6-6" /></svg>
                </button>
                <button type="button" onClick={() => goTo(Math.min(imgs.length - 1, active + 1))} className="hidden md:grid place-items-center absolute top-1/2 -translate-y-1/2 right-3 w-10 h-10 bg-white rounded-full shadow cursor-pointer">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M9 18l6-6-6-6" /></svg>
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {imgs.map((_, i) => <span key={i} className={`h-2 rounded-full shadow ${i === active ? 'w-5 bg-[#FF6B00]' : 'w-2 bg-white/80'}`} />)}
                </div>
              </>
            )}
            {item.condition && <span className="absolute bottom-3 left-3 max-w-[60%] truncate bg-[#FFF1D6]/95 text-[#14213D] font-black text-xs md:text-sm px-3 py-1.5 rounded-full shadow">✨ {item.condition}</span>}
            {imgs.length > 1 && <span className="absolute bottom-3 right-3 bg-black/50 text-white text-xs font-black px-2.5 py-1 rounded-full">{active + 1}/{imgs.length}</span>}
          </div>
          {imgs.length > 1 && (
            <div className="grid grid-cols-5 gap-2 mt-2.5" dir="ltr">
              {imgs.slice(0, 5).map((src, i) => (
                <button key={i} type="button" onClick={() => goTo(i)} className={`rounded-2xl overflow-hidden border-[3px] cursor-pointer ${i === active ? 'border-[#FF6B00]' : 'border-white opacity-70'}`}>
                  <img src={src} alt={item.title} className="w-full h-16 md:h-[72px] object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 md:bg-white md:rounded-[26px] md:p-5 md:shadow-sm md:border md:border-orange-100">
          <div className="flex items-start justify-between gap-3 mt-4 md:mt-0">
            <div className="text-right min-w-0">
              <h1 className="font-black text-2xl md:text-[28px] leading-tight text-[#14213D] break-words">{item.title}</h1>
              <div className="text-[#FF6B00] font-black text-2xl md:text-[28px] leading-tight mt-1">{item.price} <span className="text-lg md:text-xl">درهم</span></div>
            </div>
            <button type="button" onClick={share} className="shrink-0 w-11 h-11 md:w-10 md:h-10 bg-white md:bg-orange-50 rounded-full grid place-items-center shadow-sm cursor-pointer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M7 17L17 7" /><path d="M8 7h9v9" /></svg>
            </button>
          </div>

          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="bg-white md:bg-orange-50 rounded-full px-3.5 py-1.5 font-black text-[13px] shadow-sm md:shadow-none">📍 {item.city || 'بني ملال'}</span>
            <span className="bg-white md:bg-orange-50 rounded-full px-3.5 py-1.5 font-black text-[13px] shadow-sm md:shadow-none">🕐 {timeAgo(item.created_at)}</span>
          </div>

          <div className="bg-white md:bg-orange-50/60 rounded-3xl p-3.5 mt-3.5 shadow-sm md:shadow-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-11 h-11 md:w-12 md:h-12 shrink-0 bg-orange-100 text-[#FF6B00] rounded-full flex items-center justify-center font-black text-xl">{(item.seller_name || 'ب').charAt(0)}</span>
              <div className="min-w-0">
                <div className="font-black text-base md:text-lg leading-tight text-[#14213D] truncate">{item.seller_name || 'بائع'}</div>
                <div className="text-gray-500 font-bold text-xs md:text-[13px]">بائع موثّق من Jibaw <span className="text-[#FF6B00]">✔</span></div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-orange-100">
              <div dir="ltr" className="flex flex-row shrink-0" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" disabled={!!myRating || sendingRating} onClick={() => { setSelected(n); setCodeError('') }} onMouseEnter={() => !myRating && setHover(n)} className={`text-xl leading-none px-[1px] ${myRating ? 'cursor-default' : 'cursor-pointer'} ${n <= shownStars ? 'text-[#FF6B00]' : 'text-gray-300'}`}>★</button>
                ))}
              </div>
              <div className="text-gray-500 font-bold text-[11px] md:text-xs leading-tight">
                {myRating ? `✅ شكرا! ${avg.toFixed(1)} (${ratingCount})` : ratingCount ? `تقييم لي شراو: ${avg.toFixed(1)} (${ratingCount})` : 'رجاء أضف تقييم إذا اشتريت'}
              </div>
            </div>
          </div>

          {selected > 0 && !myRating && (
            <div className="bg-white md:bg-orange-50/60 rounded-3xl p-3.5 mt-2.5 shadow-sm md:shadow-none">
              <p className="font-black text-sm text-[#14213D]">لقد أضفت تقييماً من {selected} {selected === 1 ? 'نجمة' : 'نجوم'} ⭐</p>
              <p className="text-gray-500 font-bold text-xs mt-0.5">دخل كود التقييم لي عطيناك ملي شريتي هاد الحاجة</p>
              <div className="flex gap-2 mt-2.5">
                <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="JIBAW-0000" dir="ltr" className="flex-1 min-w-0 bg-white border border-orange-200 rounded-2xl px-3.5 py-2.5 font-black text-left outline-none placeholder:text-gray-300 focus:ring-2 focus:ring-[#FF6B00]" />
                <button type="button" onClick={submitRating} disabled={sendingRating} className="shrink-0 bg-[#FF6B00] text-white font-black px-4 py-2.5 rounded-2xl cursor-pointer shadow-sm">{sendingRating ? 'كانصيفطو...' : 'صيفط التقييم'}</button>
              </div>
              {codeError && <p className="text-red-500 font-bold text-xs mt-2">{codeError}</p>}
            </div>
          )}

          {item.description && (
            <div className="mt-4">
              <h2 className="font-black text-xl text-[#14213D]">وصف المنتج</h2>
              <p className="font-bold text-gray-700 text-[15px] leading-7 mt-0.5 whitespace-pre-line break-words">{item.description}</p>
            </div>
          )}

          <div className="bg-[#14213D] rounded-3xl p-3.5 mt-4 flex items-center gap-3">
            <span className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-xl shrink-0">🚚</span>
            <div>
              <div className="text-white font-black text-lg leading-tight">يوصلها ليك Jibaw</div>
              <div className="text-white/70 font-bold text-[13px]">لباب دارك</div>
            </div>
          </div>

          <a href={phone ? `https://wa.me/${phone}?text=${waText}` : '#'} target="_blank" rel="noreferrer" className="block text-center bg-[#FF6B00] text-white rounded-3xl py-3.5 mt-2.5 shadow-lg shadow-orange-200">
            <span className="font-black text-xl block leading-tight">طلب عبر Jibaw</span>
            <span className="font-bold text-[13px] text-white/85">الدفع عند الاستلام • Jibaw يضمن ليك حقك</span>
          </a>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="max-w-4xl mx-auto mt-5 text-right">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-black text-lg md:text-xl text-[#14213D]">شوف حتى هادو 👇</h2>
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
            {similar.map(p => (
              <Link key={p.id} href={`/jutia/${p.id}`} className="shrink-0 w-[148px] md:w-[180px] snap-start bg-white rounded-[20px] overflow-hidden border border-orange-100 shadow-sm">
                <img src={p.image_url || p.img} alt={p.title} loading="lazy" decoding="async" className="w-full h-28 md:h-36 object-cover" />
                <div className="p-2.5">
                  <div className="font-black text-sm truncate">{p.title}</div>
                  <div className="text-gray-500 text-[11px] font-bold truncate mt-0.5">👤 {p.seller_name || 'بائع'} | 📍 {p.city || 'بني ملال'}</div>
                  <div className="text-[#FF6B00] font-black mt-1">{p.price} <span className="text-xs">درهم</span></div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}