'use client'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

const CATS = [
  { id: 'all', label: 'الكل', icon: '▦' },
  { id: 'electronique', label: 'إلكترونيك', icon: '📱' },
  { id: 'mlabes', label: 'ملابس', icon: '👕' },
  { id: 'dar', label: 'دار', icon: '🏠' },
  { id: 'atat', label: 'أثاث', icon: '🪑' },
]

const FORM_CATS = [
  { id: 'electronique', label: 'إلكترونيات', icon: '📱' },
  { id: 'mlabes', label: 'ملابس', icon: '👕' },
  { id: 'dar', label: 'دار', icon: '🏠' },
  { id: 'atat', label: 'أثاث', icon: '🪑' },
  { id: 'autre', label: 'أخرى', icon: '▦' },
]

const DEMO = [
  { id: 'demo1', title: 'iPhone 12', price: 2500, category: 'electronique', condition: 'مستعمل بحال جديد', city: 'بني ملال', seller_name: 'يوسف', img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo2', title: 'Sneakers', price: 350, category: 'mlabes', condition: 'سباردريات', city: 'بني ملال', seller_name: 'سارة', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo3', title: 'كرسي خشبي', price: 200, category: 'atat', condition: '', city: 'بني ملال', seller_name: 'عمر', img: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo4', title: 'Samsung TV', price: 1800, category: 'electronique', condition: 'Samsung', city: 'بني ملال', seller_name: 'خديجة', img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=80' },
]

export default function JutiaPage() {
  const [items, setItems] = useState([])
  const [ratingsMap, setRatingsMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [showFilter, setShowFilter] = useState(false)
  const [sort, setSort] = useState('new')
  const [cond, setCond] = useState('all')
  const [favs, setFavs] = useState([])
  const [favOnly, setFavOnly] = useState(false)
  const [imgIdx, setImgIdx] = useState({})
  const [showForm, setShowForm] = useState(false)
  const [preview, setPreview] = useState(null)
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [photos, setPhotos] = useState([])
  const [form, setForm] = useState({ title: '', price: '', category: 'electronique', condition: 'جديد', description: '', seller_name: '', seller_phone: '' })
  const fileRef = useRef(null)

  useEffect(() => {
    load()
    try { setFavs(JSON.parse(localStorage.getItem('jutia_favs') || '[]')) } catch {}
  }, [])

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

  function toggleFav(id) {
    setFavs(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
      localStorage.setItem('jutia_favs', JSON.stringify(next))
      return next
    })
  }

  async function load() {
    const { data } = await supabase.from('jutia_items').select('*').eq('status', 'approved').order('created_at', { ascending: false })
    setItems(data && data.length ? data : DEMO)
    const { data: ratings } = await supabase.from('jutia_ratings').select('item_id, rating').eq('status', 'approved')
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

  const filtered = items
    .filter(i => (!favOnly || favs.includes(i.id)) && (cat === 'all' || i.category === cat) && (cond === 'all' || i.condition === cond) && (!q.trim() || i.title.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => sort === 'cheap' ? a.price - b.price : sort === 'expensive' ? b.price - a.price : 0)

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
    setSending(true)
    try {
      const urls = []
      for (const photo of photos) {
        const ext = (photo.name.split('.').pop() || 'jpg').toLowerCase()
        const path = `jutia-${Date.now()}-${urls.length}.${ext}`
        const { error: upErr } = await supabase.storage.from('ay-haja').upload(path, photo)
        if (upErr) throw upErr
        urls.push(supabase.storage.from('ay-haja').getPublicUrl(path).data.publicUrl)
      }
      const { error } = await supabase.from('jutia_items').insert({
        title: form.title.trim(), description: form.description.trim(), price: Number(form.price),
        category: form.category, condition: form.condition, image_url: urls[0], images: urls,
        seller_name: form.seller_name.trim(), seller_phone: phone, city: 'بني ملال', status: 'pending',
      })
      if (error) throw error
      setDone(true)
    } catch (err) { setMsg('Erreur: ' + err.message) } finally { setSending(false) }
  }

  const inputCls = "w-full bg-white rounded-2xl px-4 py-3.5 font-bold text-right outline-none shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00]"

  return (
    <div className="rounded-3xl overflow-hidden bg-[linear-gradient(180deg,#FFF1E0_0%,#FFF8F0_35%,#FFFFFF_100%)] border border-orange-100 shadow-sm p-3 md:p-5 w-full max-w-full box-border">
      <div className="bg-[linear-gradient(180deg,#0A2A5E_0%,#123A7A_100%)] rounded-[26px] text-center px-4 py-5 md:py-6 shadow-sm">
        <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/AA/logo..M..jpeg" alt="Jutia Jibaw Souqkoum" className="h-24 md:h-32 w-auto object-contain mx-auto mix-blend-lighten" />
        <p className="text-white font-bold mt-2 text-sm md:text-base">مع جيب او، بيع و شري لي بغيتي، والتوصيل لباب دارك</p>
      </div>

      <div className="flex items-center gap-2 bg-white rounded-2xl px-3 py-2 mt-4 shadow-sm border border-orange-100">
        <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/search%20(1).png" alt="بحث" className="shrink-0 w-5 h-5 object-contain" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="قلب في الجوطية..." className="flex-1 min-w-0 outline-none font-bold text-sm placeholder:text-gray-400" />
        <button type="button" onClick={() => setShowFilter(!showFilter)} className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${showFilter ? 'bg-[#FF6B00] text-white' : 'bg-orange-50 text-orange-500'}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="block">
            <line x1="4" y1="7" x2="20" y2="7" /><circle cx="9" cy="7" r="2.5" fill="white" />
            <line x1="4" y1="17" x2="20" y2="17" /><circle cx="15" cy="17" r="2.5" fill="white" />
          </svg>
        </button>
      </div>

      {showFilter && (
        <div className="bg-white rounded-2xl p-3 mt-3 shadow-sm border border-orange-100 space-y-3">
          <div>
            <p className="font-black text-sm mb-2">رتّب بالثمن</p>
            <div className="flex gap-2 flex-wrap">
              {[['new', 'الأحدث'], ['cheap', 'الأرخص'], ['expensive', 'الأغلى']].map(([v, label]) => (
                <button key={v} type="button" onClick={() => setSort(v)} className={`px-4 py-2 rounded-full font-black text-sm cursor-pointer ${sort === v ? 'bg-[#FF6B00] text-white' : 'bg-orange-50 text-gray-700'}`}>{label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="font-black text-sm mb-2">الحالة</p>
            <div className="flex gap-2 flex-wrap">
              {['all', 'جديد', 'مستعمل بحال جديد', 'مستعمل'].map(v => (
                <button key={v} type="button" onClick={() => setCond(v)} className={`px-4 py-2 rounded-full font-black text-sm cursor-pointer ${cond === v ? 'bg-[#FF6B00] text-white' : 'bg-orange-50 text-gray-700'}`}>{v === 'all' ? 'الكل' : v}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CATS.map(c => (
          <button key={c.id} type="button" onClick={() => { setCat(c.id); setFavOnly(false) }} className={`shrink-0 flex items-center gap-1 px-3 py-1.5 md:px-4 md:py-2 rounded-full font-black text-xs md:text-sm cursor-pointer shadow-sm ${cat === c.id && !favOnly ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-800 border border-orange-100'}`}>
            {c.label} <span className="text-[13px] leading-none">{c.icon}</span>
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
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="جوطية" className="w-20 h-20 object-contain mx-auto" />
          <p className="font-black mt-2">{favOnly ? 'ما درتي قلب لحتى حاجة' : 'ما كاين حتى حاجة هنا دابا'}</p>
          <p className="text-gray-500 text-sm font-bold">{favOnly ? 'برك على القلب فوق أي حاجة عجباتك و غادي تبان ليك هنا' : 'كون نتا لول لي يبيع حاجتو'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4 mt-4">
          {filtered.map(item => {
            const imgs = Array.isArray(item.images) && item.images.length ? item.images : [item.image_url || item.img]
            const idx = imgIdx[item.id] || 0
            const isFav = favs.includes(item.id)
            const r = ratingsMap[item.id]
            return (
              <div key={item.id} className="bg-white rounded-[20px] overflow-hidden shadow-sm border border-orange-100 min-w-0">
                <div className="relative">
                  <div dir="ltr" onScroll={e => setImgIdx(prev => ({ ...prev, [item.id]: Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth) }))} className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {imgs.map((src, i) => (
                      <Link key={i} href={`/jutia/${item.id}`} className="block w-full min-w-full snap-center">
                        <img src={src} alt={item.title} loading="lazy" draggable={false} className="w-full h-32 md:h-44 object-cover select-none" />
                      </Link>
                    ))}
                  </div>
                  <button type="button" onClick={() => toggleFav(item.id)} className="absolute top-2 left-2 w-8 h-8 bg-white rounded-full grid place-items-center shadow cursor-pointer">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill={isFav ? '#EF4444' : 'none'} stroke={isFav ? '#EF4444' : '#4B5563'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
                  </button>
                  {imgs.length > 1 && (
                    <>
                      <span className="absolute top-2 right-2 bg-black/50 text-white text-[11px] font-black px-2 py-0.5 rounded-full">{idx + 1}/{imgs.length}</span>
                      <div className="absolute bottom-2 left-2 flex gap-1">
                        {imgs.map((_, i) => <span key={i} className={`h-1.5 rounded-full ${i === idx ? 'w-4 bg-[#FF6B00]' : 'w-1.5 bg-white/80'}`} />)}
                      </div>
                    </>
                  )}
                  {item.condition && <span className="absolute bottom-2 right-2 max-w-[72%] truncate bg-[#FFE8C7] text-[#7A4A00] text-[10px] md:text-[11px] font-black px-2 py-1 rounded-full">✦ {item.condition}</span>}
                </div>
                <Link href={`/jutia/${item.id}`} className="block p-2.5 md:p-3 text-right">
                  <div className="font-black text-sm md:text-[15px] truncate">{item.title}</div>
                  <div className="text-[#FF6B00] font-black text-base md:text-lg mt-0.5">{item.price} <span className="text-xs md:text-sm">درهم</span></div>
                  <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5 truncate">👤 {item.seller_name || 'بائع'} <span className="text-gray-300">|</span> 📍 {item.city || 'بني ملال'}</div>
                  <div className="flex items-center gap-1 mt-1 min-w-0">
                    <span dir="ltr" className="flex flex-row shrink-0 text-[12px] leading-none">
                      {[1, 2, 3, 4, 5].map(n => <span key={n} className={r && n <= Math.round(r.avg) ? 'text-[#FF6B00]' : 'text-gray-300'}>★</span>)}
                    </span>
                    <span className="text-gray-500 text-[10px] md:text-[11px] font-bold truncate">{r ? `${r.avg.toFixed(1)} (${r.count})` : 'مزال ما كاين تقييم'}</span>
                  </div>
                </Link>
              </div>
            )
          })}
        </div>
      )}

      <button type="button" onClick={() => { setShowForm(true); setDone(false); setMsg(''); setPreview(null) }} className="flex items-center justify-center gap-2.5 mx-auto mt-6 bg-[#FF6B00] text-white font-black text-lg px-8 py-3 rounded-2xl cursor-pointer shadow-lg shadow-orange-200">
        <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="w-6 h-6 object-contain" />
        </span>
        بيع حاجتك
      </button>

      {showForm && (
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
                  <p className="text-gray-500 font-bold text-sm mt-1">غادي نراجعوها و نعيطو ليك، و ملي توافق غادي تبان في الجوطية.</p>
                  <button type="button" onClick={() => setShowForm(false)} className="mt-4 bg-[#FF6B00] text-white font-black px-6 py-3 rounded-full cursor-pointer">صافي</button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <div className="relative text-center">
                    <h2 className="font-black text-2xl md:text-3xl text-[#14213D] px-10">بيع حاجتك في <span className="text-[#FF6B00]">Jibaw</span> 📦</h2>
                    <p className="font-bold text-gray-600 mt-1">حط صور، حدد الثمن، وحنا نتكلفو بالباقي!</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1 row-span-2 relative">
                      <button type="button" onClick={() => photos[0] ? setPreview(0) : fileRef.current?.click()} className="relative bg-white rounded-3xl overflow-hidden min-h-[180px] w-full h-full border-4 border-white shadow cursor-pointer block">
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
                        <button type="button" onClick={() => photos[i] ? setPreview(i) : fileRef.current?.click()} className="relative aspect-square w-full bg-white/60 border-2 border-dashed border-orange-300 rounded-3xl overflow-hidden cursor-pointer block">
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
                  <p className="text-center text-xs font-bold text-gray-500">ⓘ زيد حتى 5 صور {photos.length > 0 && `(${photos.length}/5)`} - برك على صورة باش تشوفها</p>
                  <input ref={fileRef} type="file" accept="image/*" multiple onChange={onPhoto} className="hidden" />
                  <div>
                    <label className="font-black block mb-2">شنو كتبيع؟</label>
                    <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="مثلا: iPhone 12" className={inputCls} />
                  </div>
                  <div>
                    <label className="font-black block mb-2">الثمن بالدرهم</label>
                    <div className="relative">
                      <input required type="number" min="1" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="مثلا: 2500" className={inputCls} />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 bg-orange-100 text-[#FF6B00] font-black text-sm px-3 py-1 rounded-full">د.م.</span>
                    </div>
                  </div>
                  <div>
                    <label className="font-black block mb-2">الحالة</label>
                    <div className="flex gap-2 flex-wrap">
                      {['جديد', 'مستعمل بحال جديد', 'مستعمل'].map(v => (
                        <button key={v} type="button" onClick={() => setForm({ ...form, condition: v })} className={`px-5 py-2.5 rounded-full font-black cursor-pointer shadow-sm ${form.condition === v ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-800'}`}>{form.condition === v ? '✓ ' : ''}{v}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="font-black block mb-2">التصنيف</label>
                    <div className="flex gap-2 flex-wrap">
                      {FORM_CATS.map(c => (
                        <button key={c.id} type="button" onClick={() => setForm({ ...form, category: c.id })} className={`px-4 py-2.5 rounded-full font-black cursor-pointer shadow-sm ${form.category === c.id ? 'bg-[#FF6B00] text-white' : 'bg-white text-gray-800'}`}>{c.icon} {c.label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="font-black block mb-2">الوصف</label>
                    <div className="relative">
                      <textarea rows={3} maxLength={500} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف الحاجة ديالك..." className={inputCls} />
                      <span className="absolute bottom-2 left-3 text-xs font-bold text-gray-400">{form.description.length}/500</span>
                    </div>
                  </div>
                  <input required value={form.seller_name} onChange={e => setForm({ ...form, seller_name: e.target.value })} placeholder="اسم المتجر أو اسمك" className={inputCls} />
                  <input required type="tel" inputMode="numeric" value={form.seller_phone} onChange={e => setForm({ ...form, seller_phone: e.target.value })} placeholder="رقم الهاتف - 0612345678 *" className={inputCls} />
                  {msg && <p className="text-red-500 font-bold text-sm">{msg}</p>}
                  <button disabled={sending} className="w-full bg-[#FF6B00] text-white py-4 rounded-2xl font-black text-lg cursor-pointer shadow-lg">{sending ? 'كانصيفطو... ⏳' : 'صيفط للمراجعة ✈'}</button>
                  <p className="text-center text-xs font-bold text-gray-600 pb-2">🛡 غادي نراجعو الإعلان ديالك، إلا تقبل غادي يبان في <span className="text-[#FF6B00]">Jibaw</span> وحنا نتكلفو بالتوصيل</p>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {preview !== null && photos[preview] && (
        <div className="fixed inset-0 z-[90] bg-black flex items-center justify-center cursor-pointer" onClick={() => setPreview(null)}>
          <img src={URL.createObjectURL(photos[preview])} alt="الصورة" className="max-w-full max-h-full w-full h-full object-contain" />
          <button type="button" aria-label="سد" onClick={() => setPreview(null)} className="absolute top-4 right-4 w-11 h-11 bg-white/20 text-white rounded-full cursor-pointer grid place-items-center p-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
          <span className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white/20 text-white text-xs font-black px-3 py-1 rounded-full">{preview + 1}/{photos.length}</span>
        </div>
      )}
    </div>
  )
}