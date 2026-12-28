'use client'
import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { getJibawStatus } from './horaires'

const VOCAL_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/mic.png'
const GALLERY_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/image-.png'
const MAP_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/map.png'

const DEMO_JUTIA = [
  { id: 'demo1', title: 'iPhone 12', price: 2500, img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo2', title: 'Sneakers', price: 350, img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo3', title: 'كرسي خشبي', price: 200, img: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=600&q=80' },
  { id: 'demo4', title: 'Samsung TV', price: 1800, img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=80' },
]

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

function OfferCarousel() {
  const [offers, setOffers] = useState([])
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [loadingOffers, setLoadingOffers] = useState(true)
  const startX = useRef(null)
  const swiped = useRef(false)

  useEffect(() => {
    async function load() {
      try {
        const [menuFeatured, jutiaFeatured, menuPool, jutiaPool] = await Promise.all([
          supabase.from('menu_items').select('*')
            .eq('is_featured', true).eq('is_available', true)
            .neq('branch', 'saydaliya')
            .order('featured_order', { ascending: true }).limit(5),
          supabase.from('jutia_items').select('*')
            .eq('is_featured', true).eq('status', 'approved')
            .order('featured_order', { ascending: true }).limit(5),
          supabase.from('menu_items').select('*')
            .eq('is_available', true)
            .neq('branch', 'saydaliya')
            .limit(50),
          supabase.from('jutia_items').select('*')
            .eq('status', 'approved')
            .limit(30),
        ])

        const normalizeMenu = p => ({
          ...p, type: 'menu', title: p.name, img: p.image_url,
          link: `/${p.branch}/${p.id}`,
        })
        const normalizeJutia = p => ({
          ...p, type: 'jutia', title: p.title, img: p.image_url || p.img,
          link: `/jutia/${p.id}`,
        })

        const featured = [
          ...(menuFeatured.data || []).map(normalizeMenu),
          ...(jutiaFeatured.data || []).map(normalizeJutia),
        ].filter(p => p.img)
          .sort((a, b) => (a.featured_order || 0) - (b.featured_order || 0))

        const featuredIds = new Set(featured.map(p => p.type + p.id))
        const random = shuffle([
          ...(menuPool.data || []).map(normalizeMenu),
          ...(jutiaPool.data || []).map(normalizeJutia),
        ]).filter(p => !featuredIds.has(p.type + p.id) && p.img)

        setOffers([...featured, ...random].slice(0, 5))
      } finally {
        setLoadingOffers(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (paused || offers.length < 2) return
    const t = setInterval(() => setIndex(i => (i + 1) % offers.length), 4500)
    return () => clearInterval(t)
  }, [paused, offers.length])

  function onStart(x) {
    startX.current = x
    swiped.current = false
    setPaused(true)
  }

  function onEnd(x, keepPaused = false) {
    if (startX.current === null) return
    const diff = x - startX.current
    if (diff < -40) {
      setIndex(i => (i + 1) % offers.length)
      swiped.current = true
    }
    if (diff > 40) {
      setIndex(i => (i - 1 + offers.length) % offers.length)
      swiped.current = true
    }
    startX.current = null
    setPaused(keepPaused)
  }

  if (!offers.length) {
    return (
      <div className="relative rounded-2xl overflow-hidden h-[300px] md:h-[360px] md:mt-2 bg-orange-200 min-w-0 w-full max-w-full shadow-lg">
        <img src="/hero.jpg" alt="Jibaw" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,0.65)_100%)]" />
        <span className="absolute top-3 right-3 bg-[#FF6B00] text-white text-xs font-black px-3 py-1.5 rounded-full shadow">🔥 عرض اليوم</span>
        <div className="absolute bottom-0 right-0 left-0 p-4 md:p-5 text-right">
          {loadingOffers ? (
            <div className="animate-pulse">
              <div className="h-7 w-2/3 bg-white/70 rounded-full" />
              <div className="flex items-center justify-between gap-3 mt-3">
                <div className="h-10 w-28 bg-white/80 rounded-full" />
                <div className="h-10 w-28 bg-[#FF6B00]/80 rounded-full" />
              </div>
              <div className="flex gap-1.5 mt-3">
                <span className="h-1.5 w-7 bg-[#FF6B00] rounded-full" />
                <span className="h-1.5 w-1.5 bg-white/70 rounded-full" />
                <span className="h-1.5 w-1.5 bg-white/70 rounded-full" />
              </div>
            </div>
          ) : (
            <div className="text-white font-black text-2xl md:text-3xl drop-shadow">🛵 التوصيل لباب دارك</div>
          )}
        </div>
      </div>
    )
  }

  const p = offers[index]
  const discount = p.old_price > p.price
    ? Math.round((1 - p.price / p.old_price) * 100)
    : 0

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); startX.current = null }}
      onTouchStart={e => onStart(e.touches[0].clientX)}
      onTouchEnd={e => onEnd(e.changedTouches[0].clientX)}
      onMouseDown={e => onStart(e.clientX)}
      onMouseUp={e => onEnd(e.clientX, true)}
      onClickCapture={e => {
        if (swiped.current) {
          e.preventDefault()
          e.stopPropagation()
          swiped.current = false
        }
      }}
      className="relative rounded-2xl overflow-hidden h-[300px] md:h-[360px] md:mt-2 bg-[#0A1F44] min-w-0 w-full max-w-full shadow-lg cursor-grab active:cursor-grabbing select-none touch-pan-y"
    >
      {offers.map((o, i) => (
        <img key={o.type + o.id} src={o.img} alt={o.title} draggable={false}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${i === index ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`} />
      ))}

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,transparent_35%,rgba(0,0,0,0.78)_100%)]" />

      <div className="absolute top-3 right-3 flex items-center gap-2">
        <span className="bg-[#FF6B00] text-white text-xs font-black px-3 py-1.5 rounded-full shadow">🔥 عرض اليوم</span>
        {p.type === 'jutia' && (
          <span className="bg-[#0A1F44]/90 text-white text-xs font-black px-3 py-1.5 rounded-full">جوطية Jibaw</span>
        )}
      </div>

      {discount > 0 && (
        <div className="absolute top-3 left-3 bg-[#E63946] text-white font-black rounded-full w-14 h-14 grid place-items-center rotate-[-8deg] shadow-lg leading-none">
          <span className="text-lg" dir="ltr">-{discount}%</span>
        </div>
      )}

      <div key={p.type + p.id} className="absolute bottom-0 right-0 left-0 p-4 md:p-5 text-right">
        <a href={p.link} draggable={false} className="block text-white font-black text-2xl md:text-3xl leading-tight drop-shadow line-clamp-1 cursor-pointer">{p.title}</a>

        <div className="flex items-end justify-between gap-3 mt-2">
          <div className="flex items-center gap-2">
            <span className="bg-white text-[#FF6B00] font-black text-xl md:text-2xl px-3 py-1 rounded-full shadow">
              {p.price} <span className="text-sm">درهم</span>
            </span>
            {discount > 0 && (
              <span className="text-white/80 font-black line-through">{p.old_price} درهم</span>
            )}
          </div>

          <a href={p.link} draggable={false} className="shrink-0 bg-[#FF6B00] text-white font-black px-4 py-2.5 rounded-full shadow cursor-pointer active:scale-95 transition">
            شوف المنتج
          </a>
        </div>

        <div className="flex gap-1.5 mt-3">
          {offers.map((o, i) => (
            <button key={o.type + o.id} type="button" onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full cursor-pointer transition-all ${i === index ? 'w-7 bg-[#FF6B00]' : 'w-1.5 bg-white/70'}`} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [anything, setAnything] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [doneClosed, setDoneClosed] = useState(false)
  const [isOpen, setIsOpen] = useState(true)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioPreview, setAudioPreview] = useState('')
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [jutiaItems, setJutiaItems] = useState(DEMO_JUTIA)
  const [popular, setPopular] = useState([])
  const [addedId, setAddedId] = useState(null)
  const [showCart, setShowCart] = useState(false)
  const [cartQty, setCartQty] = useState(0)
  const [ph, setPh] = useState('')
  const [glow, setGlow] = useState(null)
  const [addressMode, setAddressMode] = useState('address')
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const cartTimerRef = useRef(null)
  const fileRef = useRef(null)
  const jutiaRef = useRef(null)
  const jutiaPauseRef = useRef(0)
  const jutiaDragRef = useRef(null)

  useEffect(() => {
    const update = () => setIsOpen(getJibawStatus().isOpen)
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(''), 6000)
    return () => clearTimeout(t)
  }, [msg])

  useEffect(() => {
    supabase.from('jutia_items').select('*').eq('status', 'approved').order('created_at', { ascending: false }).limit(10)
      .then(({ data }) => { if (data && data.length) setJutiaItems(data) })
    supabase.from('menu_items').select('*').eq('branch', 'makla').eq('is_available', true).limit(8)
      .then(({ data }) => { if (data) setPopular(data) })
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
      { text: 'بغيت طاكوس سخون...', glow: null },
      { text: 'بغيت دواء من الصيدلية...', glow: null },
      { text: 'ما بغيتيش تكتب؟ صيفط vocal', glow: 'vocal' },
      { text: 'كتب شنو بغيتي...', glow: 'photo' },
      { text: 'بغيت تقضية الدار كاملة...', glow: null },
    ]
    let p = 0, c = 0, deleting = false, timer
    function tick() {
      const cur = phrases[p]
      setGlow(cur.glow)
      if (!deleting) {
        c++
        setPh(cur.text.slice(0, c))
        if (c === cur.text.length) { deleting = true; timer = setTimeout(tick, 2600); return }
        timer = setTimeout(tick, 110)
      } else {
        c--
        setPh(cur.text.slice(0, c))
        if (c === 0) { deleting = false; p = (p + 1) % phrases.length; timer = setTimeout(tick, 500); return }
        timer = setTimeout(tick, 45)
      }
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  const jutiaLoop = (() => {
    let arr = [...jutiaItems]
    while (arr.length < 8) arr = [...arr, ...jutiaItems]
    return [...arr, ...arr]
  })()

  function jutiaDragStart(x) {
    const el = jutiaRef.current
    if (!el) return
    jutiaDragRef.current = { x, left: el.scrollLeft, moved: false }
    jutiaPauseRef.current = Date.now() + 4000
  }

  function jutiaDragMove(x) {
    const el = jutiaRef.current
    const d = jutiaDragRef.current
    if (!el || !d) return
    if (Math.abs(x - d.x) > 5) d.moved = true
    el.scrollLeft = d.left - (x - d.x)
  }

  function jutiaDragEnd() {
    setTimeout(() => { jutiaDragRef.current = null }, 50)
  }

  function addToCart(item) {
    let cart = []
    try { cart = JSON.parse(localStorage.getItem('jibaw_cart') || '[]') } catch {}
    const found = cart.find(i => i.id === item.id)
    const next = found
      ? cart.map(i => i.id === item.id ? { ...i, qty: (i.qty || 1) + 1 } : i)
      : [...cart, { ...item, qty: 1 }]
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
    setAddedId(item.id)
    setTimeout(() => setAddedId(null), 2000)
    setCartQty(next.reduce((s, i) => s + (i.qty || 1), 0))
    setShowCart(true)
    if (cartTimerRef.current) clearTimeout(cartTimerRef.current)
    cartTimerRef.current = setTimeout(() => setShowCart(false), 4000)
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
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        })
        setLocating(false)
      },
      () => {
        setLocating(false)
        setLocMsg('تعذّر تحديد موقعك، يرجى السماح بالوصول إلى الموقع أو كتابة العنوان يدوياً')
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
  }

  const cats = [
    { name: 'ماكلة', desc: 'طاجين، بيتزا، برغر...', bg: 'bg-[#FFF1E0]', border: 'border-orange-200', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/burger.png', link: '/makla' },
    { name: 'أدوية / صيدلية', desc: 'دواء وفيتامينات', bg: 'bg-white', border: 'border-orange-100', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/medicine.png', link: '/saydaliya' },
    { name: 'تقضية / بقالة', desc: 'تقضية الدار كاملة', bg: 'bg-[#FFF7ED]', border: 'border-orange-100', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/store.png', link: '/ba9ala' },
    { name: 'إلكترونيات', desc: 'إكسسوارات وصوتيات', bg: 'bg-[#FFE8D2]', border: 'border-orange-200', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/electronic-devices.png', link: '/electroniques' },
    { name: 'كتب', desc: 'كتب وأدوات مدرسية', bg: 'bg-white', border: 'border-orange-100', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/stack-of-books.png', link: '/kotob' },
    { name: 'ورود', desc: 'باقات ورد وهدايا', bg: 'bg-[#FFF1E0]', border: 'border-orange-200', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/flower-bouquet.png', link: '/wroud' },
    { name: 'أي حاجة', desc: 'كتبها ونجيبوها ليك', bg: 'bg-[#FFD9A8]', border: 'border-orange-300', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/donot-know.png', link: '/ay-haja' },
  ]

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      const recorder = new MediaRecorder(stream, { mimeType: mime })
      chunksRef.current = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime })
        setAudioBlob(blob)
        setAudioPreview(URL.createObjectURL(blob))
        setShowForm(true)
        stream.getTracks().forEach(t => t.stop())
      }
      recorderRef.current = recorder
      recorder.start()
      setRecording(true)
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } catch {
      setMsg('ما قدرناش نفتحو الميكرو - عطي permission للميكرو و عاود جرب')
    }
  }

  function stopRecording() {
    recorderRef.current?.stop()
    setRecording(false)
    clearInterval(timerRef.current)
  }

  function onPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setMsg('الصورة كبيرة بزاف - max 5MB'); return }
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
    setShowForm(true)
    e.target.value = ''
  }

  async function uploadFile(file, ext) {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('ay-haja').upload(path, file)
    if (error) throw error
    const { data } = supabase.storage.from('ay-haja').getPublicUrl(path)
    return data.publicUrl
  }

  function openInfos() {
    if (!anything.trim() && !audioBlob && !photo) {
      setMsg('كتب شنو بغيتي، ولا صيفط vocal، ولا صورة')
      return
    }
    setMsg('')
    setShowForm(true)
  }

  function onFormKeyDown(e) {
    if (e.key !== 'Enter') return
    if (!showForm) return
    const el = e.target
    if (el.tagName !== 'INPUT') return
    e.preventDefault()
    const inputs = [...e.currentTarget.querySelectorAll('input:not([type="file"]):not([disabled])')]
    const next = inputs[inputs.indexOf(el) + 1]
    if (next) next.focus()
    else el.blur()
  }

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!anything.trim() && !audioBlob && !photo) {
      setMsg('كتب شنو بغيتي، ولا صيفط vocal، ولا صورة')
      return
    }
    let cleanPhone = form.phone.replace(/[\s\-\.]/g, '')
    if (cleanPhone.startsWith('+212')) cleanPhone = '0' + cleanPhone.slice(4)
    if (cleanPhone.startsWith('212')) cleanPhone = '0' + cleanPhone.slice(3)
    if (!/^0[567]\d{8}$/.test(cleanPhone)) { setMsg('رقم الهاتف غير صحيح - مثال: 0612345678'); return }
    if (!form.name.trim()) { setMsg('يرجى كتابة الاسم الكامل'); return }
    if (addressMode === 'address' && !form.address.trim()) { setMsg('يرجى كتابة الحي / العنوان'); return }
    if (addressMode === 'gps' && !location) { setMsg('يرجى إرسال موقعك أولاً، أو اختيار كتابة العنوان'); return }

    const mapsLink = location ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : ''
    const finalAddress = addressMode === 'gps'
      ? `الموقع الجغرافي${form.address.trim() ? ' - ' + form.address.trim() : ''}`
      : form.address.trim()

    setLoading(true)
    try {
      let extra = ''
      if (audioBlob) {
        const ext = audioBlob.type.includes('mp4') ? 'mp4' : 'webm'
        extra += ` | 🎙️ Vocal: ${await uploadFile(audioBlob, ext)}`
      }
      if (photo) {
        const ext = (photo.name.split('.').pop() || 'jpg').toLowerCase()
        extra += ` | 📷 Photo: ${await uploadFile(photo, ext)}`
      }
      if (mapsLink) extra += ` | 📍 Localisation: ${mapsLink}`

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: cleanPhone,
          address: finalAddress,
          note: `📦 أي حاجة: ${anything.trim() || '(vocal / صورة)'} | ملاحظة: من الصفحة الرئيسية${extra}`,
          total: 0,
          website: ''
        })
      })
      const text = await res.text()
      let data = {}
      try { data = text ? JSON.parse(text) : {} } catch { data = {} }
      if (!res.ok) throw new Error(data.error || 'Erreur - 3awd jreb')
      setDoneClosed(!getJibawStatus().isOpen)
      setDone(true)
    } catch (err) {
      setMsg('Erreur: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden">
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

      {showCart && (
        <a href="/checkout" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-[#5e5e5e] text-white px-5 py-3 rounded-full font-black shadow-xl whitespace-nowrap">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 w-auto object-contain" />
          عرض السلة ({cartQty}) →
          <span onClick={e => { e.preventDefault(); e.stopPropagation(); setShowCart(false); if (cartTimerRef.current) clearTimeout(cartTimerRef.current) }} className="w-6 h-6 rounded-full grid place-items-center cursor-pointer">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </span>
        </a>
      )}

      {msg && (
        <div className="error-toast fixed top-3 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[100] bg-white rounded-[20px] shadow-[0_16px_40px_rgba(10,31,68,0.22)] border border-orange-200 overflow-hidden">
          <div className="flex items-center gap-3 p-3.5">
            <span className="shrink-0 w-11 h-11 rounded-full bg-[#FFF1E0] grid place-items-center">
              <span className="w-6 h-6 rounded-full bg-[#FF6B00] text-white grid place-items-center font-black text-sm leading-none">!</span>
            </span>
            <div className="flex-1 min-w-0 text-right">
              <p className="font-black text-[#14213D] text-sm leading-tight">أوبس، كاين مشكل</p>
              <p className="font-bold text-gray-500 text-[13px] leading-snug mt-0.5 break-words">{msg}</p>
            </div>
            <button type="button" aria-label="سد" onClick={() => setMsg('')} className="shrink-0 w-8 h-8 rounded-full bg-orange-50 text-gray-500 cursor-pointer grid place-items-center p-0">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
          </div>
          <div className="h-1 bg-orange-100">
            <div key={msg} className="error-progress h-full bg-[#FF6B00] rounded-full" />
          </div>
        </div>
      )}

      <section className="relative bg-[#FFD9A8] rounded-2xl overflow-hidden grid md:grid-cols-2 gap-6 p-5 md:p-10 items-start w-full max-w-full box-border">
        <span className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-400/20 pointer-events-none" />
        <span className="absolute -bottom-24 right-1/3 w-64 h-64 rounded-full bg-white/25 pointer-events-none" />
        <div className="relative min-w-0 w-full max-w-full text-center md:text-right">
          <h1 className="text-3xl md:text-6xl font-black leading-tight break-words">
            <span className="text-jibaw">اللي بغيتي،</span><br />
            <span className="text-gray-800">نجيبوه ليك</span>
          </h1>
          <p className="text-gray-700 mt-3 font-bold">سلام 👋 شنو نجيبو ليك اليوم؟</p>
          <p className="text-gray-600 text-sm mt-1 break-words">كتب، صيفط vocal، ولا صيفط صورة... وحنا نجيبوها ليك لباب دارك.</p>

          {done ? (
            <div className="mt-5 bg-white rounded-2xl p-5 text-center shadow-sm w-full max-w-full box-border">
              <div className="text-4xl">{doneClosed ? '🌙' : '✅'}</div>
              <div className="font-black text-lg mt-1">
                {doneClosed ? 'وصلنا طلبك، وحنا مسدودين دابا' : 'وصلنا طلبك!'}
              </div>
              <p className="text-gray-500 text-sm break-words">
                {doneClosed
                  ? `غادي نعيطو ليك ف ${form.phone} ملي نفتحو مع 09:00 باش نأكدو التمن و التوصيل.`
                  : `غادي نعيطو ليك ف ${form.phone} باش نأكدو التمن و التوصيل.`}
              </p>
              <button onClick={() => { setDone(false); setDoneClosed(false); setAnything(''); setAudioBlob(null); setAudioPreview(''); setPhoto(null); setPhotoPreview(''); setShowForm(false); setLocation(null) }} className="mt-3 bg-jibaw text-white px-5 py-2 rounded-full font-bold text-sm cursor-pointer">طلب آخر</button>
            </div>
          ) : (
            <form onKeyDown={onFormKeyDown} onSubmit={e => { if (!showForm) { e.preventDefault(); openInfos(); return } submit(e) }} className="mt-5 w-full max-w-full">
              <div className="flex items-center gap-1.5 bg-white rounded-full p-2 shadow-lg border border-orange-200 w-full max-w-full box-border overflow-hidden">
                <button type="button" onClick={() => showForm ? setShowForm(false) : openInfos()} disabled={loading || recording} title={showForm ? 'سد' : 'كمل الطلب'} className="shrink-0 w-11 h-11 rounded-full bg-[#F97316] text-white font-black text-xl flex items-center justify-center cursor-pointer">
                  <span className={`block transition-transform duration-500 ${showForm ? '-rotate-90' : 'rotate-0'}`}>{loading ? '⏳' : '‹'}</span>
                </button>
                <input value={anything} onChange={e => setAnything(e.target.value)} placeholder={ph || 'كتب شنو بغيتي...'} className="flex-1 min-w-0 w-0 bg-transparent outline-none font-bold text-sm placeholder:text-gray-400 px-1 text-right" />
                <button type="button" title="صورة من galerie ولا camera" onClick={() => fileRef.current?.click()} className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 ${glow === 'photo' ? 'bg-[#FFD9A8] ring-2 ring-[#FF6B00]' : 'bg-orange-50'}`}>
                  <img src={GALLERY_ICON} alt="صورة" className="w-6 h-6 object-contain" />
                </button>
                {!recording ? (
                  <button type="button" title="Vocal" onClick={startRecording} className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 ${glow === 'vocal' ? 'bg-[#FFD9A8] ring-2 ring-[#FF6B00]' : 'bg-gray-100'}`}>
                    <img src={VOCAL_ICON} alt="Vocal" className="w-6 h-6 object-contain" />
                  </button>
                ) : (
                  <span className="shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                  </span>
                )}
                <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
              </div>

              {!showForm && !recording && (
                <p className="mt-2.5 text-xs font-bold text-gray-600 text-center md:text-right">كتب شنو بغيتي و برك على Enter ولا السهم باش تكمل 👈</p>
              )}

              {recording && (
                <div className="mt-3 bg-red-500 text-white rounded-2xl p-4 shadow-sm w-full max-w-full box-border">
                  <div className="flex items-center justify-center gap-2 font-black">
                    <span className="w-3 h-3 rounded-full bg-white animate-ping shrink-0" />
                    <span>كيتسجل دابا... {seconds} ثانية</span>
                  </div>
                  <button type="button" onClick={stopRecording} className="mt-3 w-full bg-white text-red-600 py-3.5 rounded-xl font-black text-lg cursor-pointer">وقف التسجيل</button>
                  <p className="text-center text-sm mt-2 text-red-100">هضر، و ملي تسالي برك على وقف التسجيل</p>
                </div>
              )}

              {audioPreview && !recording && (
                <div className="mt-3 bg-white border border-orange-200 rounded-2xl p-3 w-full max-w-full box-border text-right">
                  <div className="flex justify-between items-center mb-2">
                    <b className="text-sm flex items-center gap-2"><img src={VOCAL_ICON} alt="Vocal" className="w-5 h-5 object-contain" /> الvocal ديالك</b>
                    <button type="button" onClick={() => { setAudioBlob(null); setAudioPreview('') }} className="text-red-500 font-black text-sm cursor-pointer">مسح ✕</button>
                  </div>
                  <audio controls src={audioPreview} className="w-full max-w-full" />
                </div>
              )}

              {photoPreview && (
                <div className="mt-3 bg-white border border-orange-200 rounded-2xl p-3 w-full max-w-full box-border text-right">
                  <div className="flex justify-between items-center mb-2">
                    <b className="text-sm flex items-center gap-2"><img src={GALLERY_ICON} alt="صورة" className="w-5 h-5 object-contain" /> الصورة ديالك</b>
                    <button type="button" onClick={() => { setPhoto(null); setPhotoPreview('') }} className="text-red-500 font-black text-sm cursor-pointer">مسح ✕</button>
                  </div>
                  <img src={photoPreview} alt="صورة" className="w-full max-w-full max-h-56 object-contain rounded-xl" />
                </div>
              )}

              <div className={`grid transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${showForm && !recording ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'}`}>
                <div className="overflow-hidden min-h-0">
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-orange-200 space-y-3 w-full max-w-full box-border text-right">
                    <div className="font-black">معلومات التوصيل</div>
                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full max-w-full box-border p-3 border rounded-xl" />
                    <input type="tel" inputMode="numeric" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="رقم الهاتف - 0612345678 *" className="w-full max-w-full box-border p-3 border rounded-xl" />

                    <div>
                      <p className="font-black text-sm mb-2">عنوان التوصيل</p>
                      <div className="grid grid-cols-2 gap-2 bg-orange-50 border border-orange-100 p-1.5 rounded-2xl">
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
                      <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان - بني ملال *" className="w-full max-w-full box-border p-3 border rounded-xl" />
                    ) : (
                      <div className="space-y-2">
                        {!location ? (
                          <button type="button" onClick={getLocation} disabled={locating} className="w-full py-3.5 rounded-xl font-black bg-gray-800 text-white cursor-pointer flex items-center justify-center gap-2">
                            <img src={MAP_ICON} alt="الموقع" className="w-6 h-6 object-contain" />
                            {locating ? 'جارٍ تحديد موقعك...' : 'إرسال موقعي الحالي'}
                          </button>
                        ) : (
                          <div className="bg-green-50 border border-green-200 rounded-xl p-3.5">
                            <div className="flex justify-between items-center gap-2">
                              <b className="text-green-700 flex items-center gap-2">
                                <img src={MAP_ICON} alt="الموقع" className="w-5 h-5 object-contain" />
                                تم استلام موقعك بنجاح
                              </b>
                              <button type="button" onClick={() => setLocation(null)} className="text-red-500 font-black text-sm cursor-pointer">حذف ✕</button>
                            </div>
                            <p className="text-xs text-gray-500 font-bold mt-1">دقة الموقع: حوالي {location.accuracy} متر</p>
                            <a href={`https://www.google.com/maps?q=${location.lat},${location.lng}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-2 bg-green-600 text-white px-4 py-2 rounded-full font-black text-sm">
                              <img src={MAP_ICON} alt="الخريطة" className="w-4 h-4 object-contain" />
                              عرض الموقع على الخريطة
                            </a>
                          </div>
                        )}
                        {locMsg && <p className="text-red-500 font-bold text-sm">{locMsg}</p>}
                        <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="تفاصيل إضافية: الطابق، لون الباب، علامة قريبة... (اختياري)" className="w-full max-w-full box-border p-3 border rounded-xl" />
                      </div>
                    )}

                    {!isOpen && (
                      <div className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 text-sm font-bold text-gray-700">
                        🌙 حنا مسدودين دابا، كنفتحو مع 09:00. صيفط الطلب ديالك وغادي نعيطو ليك ملي نفتحو.
                      </div>
                    )}

                    <button disabled={loading || recording} className="w-full bg-[#F97316] text-white py-3.5 rounded-xl font-black cursor-pointer">
                      {loading ? 'كانصيفطو... ⏳' : 'صيفط الطلب ›'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        <OfferCarousel />

        <div className="relative md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
          {[
            ['🛵', 'توصيل سريع', 'في 30 دقيقة ف بني ملال'],
            ['💵', 'الدفع عند الاستلام', 'خلص ملي توصلك حاجتك'],
            ['📍', 'بني ملال كاملة', 'كنوصلو لجميع الأحياء'],
            ['📞', 'كنعيطو ليك', 'للتأكيد قبل التوصيل'],
          ].map(([icon, title, sub]) => (
            <div key={title} className="bg-white border border-orange-100 rounded-[20px] p-3.5 flex items-center gap-3 shadow-sm text-right">
              <span className="w-11 h-11 shrink-0 bg-[#FFF1E0] rounded-full flex items-center justify-center text-xl">{icon}</span>
              <div className="min-w-0">
                <div className="font-black text-[13px] md:text-sm leading-tight">{title}</div>
                <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative mt-4 rounded-[28px] overflow-hidden text-right w-full box-border bg-[linear-gradient(135deg,#FFF7ED_0%,#FFE8D2_55%,#FFD9A8_100%)] border border-orange-200 p-4 md:p-6 shadow-sm">
        <span className="absolute -top-14 -left-14 w-44 h-44 rounded-full bg-white/60 pointer-events-none" />
        <span className="absolute -bottom-20 right-1/4 w-56 h-56 rounded-full bg-orange-300/20 pointer-events-none" />

        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 w-12 h-12 md:w-14 md:h-14 bg-white rounded-2xl shadow-sm grid place-items-center overflow-hidden">
              <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/AA/logo%20--.jpeg" alt="جوطية" className="w-9 h-9 md:w-11 md:h-11 object-contain" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-black text-xl md:text-3xl text-[#14213D] leading-tight whitespace-nowrap">جوطية <span className="text-[#FF6B00]">Jibaw</span></h2>
                <span className="bg-[#E63946] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">جديد</span>
              </div>
              <p className="text-gray-600 text-xs md:text-sm font-bold mt-0.5">بيع وشري مع الناس بثمن مزيان، والتوصيل علينا</p>
            </div>
          </div>
          <a href="/jutia" className="shrink-0 flex items-center gap-1.5 bg-[#14213D] text-white font-black text-sm px-4 md:px-5 py-2.5 rounded-full cursor-pointer shadow active:scale-95 transition">
            دخل للجوطية
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
          </a>
        </div>

        <div ref={jutiaRef} dir="ltr"
          onMouseEnter={() => { jutiaPauseRef.current = Date.now() + 999999 }}
          onMouseLeave={() => { jutiaPauseRef.current = Date.now() + 1500; jutiaDragEnd() }}
          onTouchStart={() => { jutiaPauseRef.current = Date.now() + 4000 }}
          onMouseDown={e => jutiaDragStart(e.clientX)}
          onMouseMove={e => jutiaDragMove(e.clientX)}
          onMouseUp={jutiaDragEnd}
          onClickCapture={e => { if (jutiaDragRef.current?.moved) { e.preventDefault(); e.stopPropagation() } }}
          className="relative overflow-x-auto mt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] cursor-grab active:cursor-grabbing select-none">
          <div className="flex gap-3 w-max px-1">
            {jutiaLoop.map((p, i) => (
              <a key={p.id + '-' + i} href={String(p.id).startsWith('demo') ? '/jutia' : `/jutia/${p.id}`} draggable={false}
                className="group relative shrink-0 w-[132px] md:w-[190px] bg-white rounded-[22px] overflow-hidden border border-orange-100 shadow-sm cursor-pointer transition hover:-translate-y-1 hover:shadow-lg">
                <img src={p.image_url || p.img} alt={p.title} loading="lazy" decoding="async" draggable={false}
                  className="w-full h-28 md:h-40 object-cover select-none pointer-events-none transition duration-500 group-hover:scale-105" />
                <span className="absolute top-2 left-2 bg-white/95 text-[#FF6B00] text-[11px] md:text-xs font-black px-2.5 py-1 rounded-full shadow">{p.price} درهم</span>
                <div className="p-3 text-right" dir="rtl">
                  <div className="font-black text-sm text-[#14213D] truncate">{p.title}</div>
                  <div className="text-gray-400 text-[11px] font-bold mt-0.5 truncate">👤 {p.seller_name || 'JIBAW'} <span className="text-gray-300">|</span> 📍 {p.city || 'بني ملال'}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[24px] mt-4 p-3 md:p-8 w-full max-w-full box-border bg-[linear-gradient(180deg,#FFF7ED_0%,#FFFFFF_100%)] border border-orange-100 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-black text-center mb-1">شنو بغيتي اليوم؟ </h2>
        <p className="text-center text-gray-500 font-bold mb-5">ختار شنو بغيتي و حنا نجيبوه ليك لباب دارك</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
          {cats.map((c) => (
            <a key={c.name} href={c.link} className={`${c.bg} border ${c.border} rounded-[20px] p-2.5 md:p-3.5 flex items-center gap-2 md:gap-3 text-right min-w-0 cursor-pointer shadow-sm transition hover:-translate-y-0.5 hover:shadow-md group`}>
              <div className="w-11 h-11 md:w-14 md:h-14 shrink-0 bg-white rounded-2xl shadow-sm flex items-center justify-center overflow-hidden transition group-hover:scale-105">
                <img src={c.icon} alt={c.name} loading="lazy" decoding="async" className="w-8 h-8 md:w-11 md:h-11 object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-black text-[13px] md:text-base leading-tight">{c.name}</div>
                <div className="text-gray-500 text-[10px] md:text-xs font-bold mt-0.5 leading-tight">{c.desc}</div>
              </div>
              <span className="hidden md:grid place-items-center shrink-0 w-7 h-7 bg-[#FF6B00] text-white rounded-full shadow-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
              </span>
            </a>
          ))}
          <a href="/jutia" className="bg-[linear-gradient(160deg,#123A7A_0%,#061633_100%)] border border-[#123A7A] rounded-[20px] p-2.5 md:p-3.5 flex items-center gap-2 md:gap-3 text-right min-w-0 cursor-pointer shadow-sm transition hover:-translate-y-0.5 hover:shadow-md group">
            <div className="w-11 h-11 md:w-14 md:h-14 shrink-0 bg-white rounded-2xl shadow-sm flex items-center justify-center overflow-hidden transition group-hover:scale-105">
              <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/AA/logo%20--.jpeg" alt="جوطية" loading="lazy" decoding="async" className="w-8 h-8 md:w-11 md:h-11 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-black text-[13px] md:text-base leading-tight text-white">جوطية <span className="text-[#FF7A00]">Jibaw</span></div>
              <div className="text-white/70 text-[10px] md:text-xs font-bold mt-0.5 leading-tight">بيع وشري بثمن مزيان</div>
            </div>
            <span className="hidden md:grid place-items-center shrink-0 w-7 h-7 bg-[#FF7A00] text-white rounded-full shadow-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
            </span>
          </a>
        </div>
        <a href="/ay-haja" className="block mt-4 text-center bg-white py-3.5 rounded-2xl font-black text-[#F97316] break-words cursor-pointer">
          مالقيتيش شنو بغيتي؟ كتبها لينا ف "أي حاجة" و نجيبوها ليك ✍️
        </a>
      </section>

      {popular.length > 0 && (
        <section className="rounded-[24px] mt-4 p-4 md:p-8 w-full max-w-full box-border bg-white border border-orange-100 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="text-right">
              <h2 className="text-2xl md:text-3xl font-black">الأكثر طلبا 🔥</h2>
              <p className="text-gray-500 font-bold text-sm mt-0.5">من الماكلة ديال بني ملال</p>
            </div>
            <a href="/makla" className="shrink-0 flex items-center gap-1 bg-[#FFF1E0] text-[#FF6B00] font-black text-sm px-4 py-2 rounded-full cursor-pointer">
              شوف الكل
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {popular.map(item => (
              <div key={item.id} className="group relative bg-[#FFF8F0] rounded-[20px] overflow-hidden border border-orange-100 min-w-0 cursor-pointer transition hover:-translate-y-1 hover:shadow-lg">
                <a href={`/makla/${item.id}`} aria-label={item.name} className="absolute inset-0 z-[1]" />
                {item.image_url
                  ? <img src={item.image_url} alt={item.name} loading="lazy" decoding="async" className="w-full h-32 md:h-40 object-cover transition duration-500 group-hover:scale-105" />
                  : <div className="w-full h-32 md:h-40 bg-[#FFE4C7] flex items-center justify-center text-5xl">🍲</div>}
                <div className="p-3 text-right">
                  <div className="font-black text-[15px] leading-tight line-clamp-2">{item.name}</div>
                  <div className="text-gray-500 text-xs font-bold truncate mt-0.5">👤 {item.seller_name || 'Jibaw'} | 📍 {item.city || 'بني ملال'}</div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="text-[#FF6B00] font-black text-lg">{item.price} <span className="text-sm">درهم</span></div>
                    <button type="button" onClick={() => addToCart(item)} className={`relative z-[2] shrink-0 w-9 h-9 rounded-full grid place-items-center cursor-pointer shadow-sm active:scale-90 transition-transform ${addedId === item.id ? 'bg-green-500 text-white' : 'bg-[#FF6B00] text-white'}`}>
                      {addedId === item.id
                        ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M20 6L9 17l-5-5" /></svg>
                        : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" className="block"><path d="M12 5v14" /><path d="M5 12h14" /></svg>}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-[24px] mt-4 px-4 py-5 md:px-6 w-full max-w-full box-border bg-[linear-gradient(135deg,#FFF7ED_0%,#FFE8D2_100%)] border border-orange-200 shadow-sm text-center">
        <h2 className="text-xl md:text-2xl font-black text-[#14213D]">كيفاش خدام <span className="text-[#FF6B00]">Jibaw</span>؟</h2>
        <p className="text-gray-500 font-bold text-sm mt-0.5 mb-4">3 خطوات و حاجتك عندك</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl mx-auto">
          <div className="relative bg-white border border-orange-100 rounded-[18px] p-3.5 flex items-center gap-3 text-right shadow-sm">
            <span className="absolute -top-2 -right-2 w-6 h-6 bg-[#FF6B00] text-white text-xs font-black rounded-full flex items-center justify-center shadow">1</span>
            <span className="w-12 h-12 shrink-0 bg-[#FFF1E0] rounded-full flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
            </span>
            <div className="min-w-0">
              <div className="font-black text-[#14213D] text-sm md:text-base leading-tight">ختار ولا كتب</div>
              <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5">ختار ولا كتب شنو بغيتي</div>
            </div>
          </div>

          <div className="relative bg-white border border-orange-100 rounded-[18px] p-3.5 flex items-center gap-3 text-right shadow-sm">
            <span className="absolute -top-2 -right-2 w-6 h-6 bg-[#FF6B00] text-white text-xs font-black rounded-full flex items-center justify-center shadow">2</span>
            <span className="w-12 h-12 shrink-0 bg-[#FFF1E0] rounded-full flex items-center justify-center">
              <svg width="23" height="23" viewBox="0 0 24 24" fill="#FF6B00" className="block"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.4 21 3 13.6 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" /></svg>
            </span>
            <div className="min-w-0">
              <div className="font-black text-[#14213D] text-sm md:text-base leading-tight">كنعيطو ليك</div>
              <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5">كنأكدو الطلب و الثمن معاك</div>
            </div>
          </div>

          <div className="relative bg-white border border-orange-100 rounded-[18px] p-3.5 flex items-center gap-3 text-right shadow-sm">
            <span className="absolute -top-2 -right-2 w-6 h-6 bg-[#FF6B00] text-white text-xs font-black rounded-full flex items-center justify-center shadow">3</span>
            <span className="w-12 h-12 shrink-0 bg-[#FFF1E0] rounded-full flex items-center justify-center">
              <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="block"><circle cx="5" cy="18" r="3" /><circle cx="19" cy="18" r="3" /><path d="M5 18h4l2-6h4" /><path d="M11 12l2.5 6H19" /><path d="M15 6h2l2 6" /><path d="M6 8h4" /></svg>
            </span>
            <div className="min-w-0">
              <div className="font-black text-[#14213D] text-sm md:text-base leading-tight">التوصيل لباب دارك</div>
              <div className="text-gray-500 text-[11px] md:text-xs font-bold mt-0.5">و خلص ملي توصلك حاجتك</div>
            </div>
          </div>
        </div>
      <section className="bg-[#FFE4C7] rounded-[24px] mt-4 p-6 text-center">
        <div className="font-black text-[#FF6B00] text-xl">خليك مرتاح... <span className="text-black">جيب او!</span> هنا باش يجيب ليك كلشي</div>
        <div className="text-gray-700 font-bold mt-1">أكثر من 100 طلب تم توصيله بنجاح في بني ملال</div>
      </section>
      </section>
    </div>
  )
}