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

const SLIDES = [
  { img: '/hero.jpg', label: '🛵 التوصيل لباب دارك' },
  { img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80', label: '🍔 ماكلة سخونة' },
  { img: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80', label: '💊 دواء من الصيدلية' },
  { img: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80', label: '💐 ورد وهدايا' },
]

const TOASTS = [
  '🛵 يوسف من حي التقدم طلب طاكوس • قبل 5 دقائق',
  '💐 سارة طلبات باقة ورد • قبل 12 دقيقة',
  '💊 خديجة طلبات دواء من الصيدلية • قبل 20 دقيقة',
  '🧺 عمر طلب تقضية الدار • قبل 31 دقيقة',
]

export default function Home() {
  const [anything, setAnything] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioPreview, setAudioPreview] = useState('')
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [jutiaItems, setJutiaItems] = useState(DEMO_JUTIA)
  const [popular, setPopular] = useState([])
  const [addedId, setAddedId] = useState(null)
  const [slide, setSlide] = useState(0)
  const [toast, setToast] = useState(0)
  const [toastOn, setToastOn] = useState(true)
  const [ph, setPh] = useState('')
  const [glow, setGlow] = useState(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const fileRef = useRef(null)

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
    const t = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 7000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      setToastOn(false)
      setTimeout(() => { setToast(x => (x + 1) % TOASTS.length); setToastOn(true) }, 600)
    }, 8000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const phrases = [
      { text: 'بغيت طاكوس سخون...', glow: null },
      { text: 'بغيت دواء من الصيدلية...', glow: null },
      { text: 'ما بغيتيش تكتب؟ صيفط vocal', glow: 'vocal' },
      { text: 'ولا صوّر الحاجة اللي بغيتي', glow: 'photo' },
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
    if (!form.name.trim() || !form.address.trim()) { setMsg('عمر الاسم و العنوان'); return }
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
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: cleanPhone,
          address: form.address,
          note: `📦 أي حاجة: ${anything.trim() || '(vocal / صورة)'} | ملاحظة: من الصفحة الرئيسية${extra}`,
          total: 0,
          website: ''
        })
      })
      const text = await res.text()
      let data = {}
      try { data = text ? JSON.parse(text) : {} } catch { data = {} }
      if (!res.ok) throw new Error(data.error || 'Erreur - 3awd jreb')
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
        @keyframes jutia-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .jutia-track { animation: jutia-marquee 44s linear infinite; }
        .jutia-track:hover, .jutia-track:active { animation-play-state: paused; }
        @keyframes error-in {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .error-toast { animation: error-in 0.35s ease-out; }
      `}</style>

      {msg && (
        <div className="error-toast fixed top-3 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[100] bg-red-500 text-white rounded-2xl px-4 py-3.5 shadow-2xl flex items-start gap-3">
          <span className="text-xl shrink-0">⚠️</span>
          <p className="flex-1 font-black text-sm leading-snug break-words">{msg}</p>
          <button type="button" onClick={() => setMsg('')} className="shrink-0 w-7 h-7 rounded-full bg-white/20 font-black cursor-pointer">✕</button>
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
              <div className="text-4xl">✅</div>
              <div className="font-black text-lg mt-1">وصلنا طلبك!</div>
              <p className="text-gray-500 text-sm break-words">غادي نعيطو ليك ف {form.phone} باش نأكدو التمن و التوصيل.</p>
              <button onClick={() => { setDone(false); setAnything(''); setAudioBlob(null); setAudioPreview(''); setPhoto(null); setPhotoPreview(''); setShowForm(false) }} className="mt-3 bg-jibaw text-white px-5 py-2 rounded-full font-bold text-sm cursor-pointer">طلب آخر</button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 w-full max-w-full">
              <div className="flex items-center gap-1.5 bg-white rounded-full p-2 shadow-lg border border-orange-200 w-full max-w-full box-border overflow-hidden">
                <button type="button" onClick={() => setShowForm(v => !v)} disabled={loading || recording} title={showForm ? 'سد' : 'كمل الطلب'} className="shrink-0 w-11 h-11 rounded-full bg-[#F97316] text-white font-black text-xl flex items-center justify-center cursor-pointer">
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
                <p className="mt-2.5 text-xs font-bold text-gray-600 text-center md:text-right">كتب شنو بغيتي و برك على السهم باش تكمل 👈</p>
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
                    <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان - بني ملال *" className="w-full max-w-full box-border p-3 border rounded-xl" />
                    <button disabled={loading || recording} className="w-full bg-[#F97316] text-white py-3.5 rounded-xl font-black cursor-pointer">
                      {loading ? 'كانصيفطو... ⏳' : 'صيفط الطلب ›'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        <div className="relative rounded-2xl overflow-hidden h-[280px] md:h-[360px] md:mt-2 bg-orange-200 min-w-0 w-full max-w-full">
          {SLIDES.map((s, i) => (
            <img key={s.img} src={s.img} alt={s.label} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${i === slide ? 'opacity-100' : 'opacity-0'}`} />
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(0,0,0,0.45)_100%)] pointer-events-none" />
          <div className="absolute top-3 left-3 bg-white/95 rounded-full pl-3 pr-2 py-1.5 flex items-center gap-2 shadow-lg">
            <span className="w-7 h-7 bg-[#FFF1E0] rounded-full flex items-center justify-center text-sm">⭐</span>
            <span className="font-black text-xs" dir="ltr">4.9</span>
          </div>
          <div className={`absolute bottom-14 right-3 bg-white/95 rounded-full px-3.5 py-2 shadow-lg font-bold text-xs transition-all duration-500 ${toastOn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>{TOASTS[toast]}</div>
          <div className="absolute bottom-3 right-3 left-3">
            <div key={slide} className="text-white font-black text-lg md:text-xl drop-shadow">{SLIDES[slide].label}</div>
            <div className="flex gap-1.5 mt-2">
              {SLIDES.map((_, i) => (
                <button key={i} type="button" onClick={() => setSlide(i)} className={`h-1.5 rounded-full cursor-pointer transition-all ${i === slide ? 'w-6 bg-[#FF6B00]' : 'w-1.5 bg-white/70'}`} />
              ))}
            </div>
          </div>
        </div>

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

      <section className="relative mt-4 rounded-[24px] overflow-hidden text-right w-full box-border bg-[radial-gradient(circle_at_85%_20%,#1B3A6B_0%,#0A1F44_50%,#061633_100%)] p-4 md:px-6 md:py-5 shadow-lg">
        <span className="absolute top-3 left-4 text-[#FFD166] text-xs pointer-events-none">✦</span>
        <div className="absolute -top-20 right-1/3 w-56 h-56 rounded-full bg-orange-500/10 blur-2xl pointer-events-none" />
        <div className="relative md:flex md:items-center md:gap-6">
          <div className="flex items-center justify-between gap-3 md:shrink-0">
            <div className="min-w-0">
              <h2 className="font-black text-[22px] md:text-[28px] leading-tight text-white whitespace-nowrap">جوطية <span className="text-[#FF7A00]">Jibaw</span></h2>
              <p className="text-white/90 text-[12px] md:text-[13px] font-bold mt-1 whitespace-nowrap">بيع وشري مع الناس بثمن مزيان</p>
              <div className="relative inline-block mt-3.5">
                <span className="absolute -top-2.5 right-4 z-10 bg-[#E63946] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">جديد</span>
                <a href="/jutia" className="flex items-center justify-center gap-2 bg-[#FF7A00] text-white font-black text-sm w-[165px] py-2.5 rounded-full cursor-pointer shadow">
                  دخل للجوطية
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>
                </a>
              </div>
            </div>
            <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/AA/jutia.jpeg" alt="جوطية Jibaw" loading="lazy" decoding="async" className="w-[92px] h-[92px] md:hidden object-contain mix-blend-lighten shrink-0" />
          </div>
          <div dir="ltr" className="relative overflow-hidden mt-4 md:mt-0 md:flex-1 md:min-w-0 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="jutia-track flex gap-2.5 md:gap-3 w-max">
              {jutiaLoop.map((p, i) => (
                <a key={p.id + '-' + i} href={String(p.id).startsWith('demo') ? '/jutia' : `/jutia/${p.id}`} className="bg-white rounded-[18px] p-1.5 pb-2.5 text-center cursor-pointer w-[104px] md:w-[170px] shrink-0 block overflow-hidden">
                  <img src={p.image_url || p.img} alt={p.title} loading="lazy" decoding="async" draggable={false} className="w-full h-24 md:h-[180px] object-cover rounded-[14px] select-none" />
                  <div className="text-[#111827] text-[12px] font-bold mt-2 truncate">{p.title}</div>
                  <div className="text-[#FF7A00] text-[13px] font-black whitespace-nowrap">{p.price} درهم</div>
                </a>
              ))}
            </div>
          </div>
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/AA/jutia.jpeg" alt="جوطية Jibaw" loading="lazy" decoding="async" className="hidden md:block w-[120px] h-[140px] object-contain mix-blend-lighten shrink-0" />
        </div>
      </section>

      <section className="rounded-[24px] mt-4 p-3 md:p-8 w-full max-w-full box-border bg-[linear-gradient(180deg,#FFF7ED_0%,#FFFFFF_100%)] border border-orange-100 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-black text-center mb-1">شنو بغيتي اليوم؟ 🤔</h2>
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
              <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="جوطية" loading="lazy" decoding="async" className="w-8 h-8 md:w-11 md:h-11 object-contain" />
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
              <div key={item.id} className="bg-[#FFF8F0] rounded-[20px] overflow-hidden border border-orange-100 min-w-0">
                <a href={`/makla/${item.id}`} className="block">
                  {item.image_url
                    ? <img src={item.image_url} alt={item.name} loading="lazy" decoding="async" className="w-full h-32 md:h-40 object-cover" />
                    : <div className="w-full h-32 md:h-40 bg-[#FFE4C7] flex items-center justify-center text-5xl">🍲</div>}
                </a>
                <div className="p-3 text-right">
                  <a href={`/makla/${item.id}`} className="font-black text-[15px] truncate block">{item.name}</a>
                  <div className="text-gray-500 text-xs font-bold truncate mt-0.5">👤 {item.seller_name || 'Jibaw'} | 📍 {item.city || 'بني ملال'}</div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="text-[#FF6B00] font-black text-lg">{item.price} <span className="text-sm">درهم</span></div>
                    <button type="button" onClick={() => addToCart(item)} className={`shrink-0 w-9 h-9 rounded-full grid place-items-center cursor-pointer shadow-sm active:scale-90 transition-transform ${addedId === item.id ? 'bg-green-500 text-white' : 'bg-[#FF6B00] text-white'}`}>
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

      <section className="rounded-[24px] mt-4 px-4 py-5 md:px-8 md:py-6 w-full max-w-full box-border bg-[linear-gradient(180deg,#0A2A5E_0%,#123A7A_100%)] shadow-sm text-center">
        <h2 className="text-xl md:text-2xl font-black text-white">كيفاش خدام Jibaw؟</h2>
        <p className="text-white/70 font-bold text-sm mt-0.5 mb-4">3 خطوات و حاجتك عندك</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl mx-auto">
          {[
            ['1', '✍️', 'ختار ولا كتب', 'ختار من الموقع ولا كتب شنو بغيتي'],
            ['2', '📞', 'كنعيطو ليك', 'كنأكدو الطلب و الثمن معاك'],
            ['3', '🛵', 'التوصيل لباب دارك', 'و خلص ملي توصلك حاجتك'],
          ].map(([num, icon, title, sub]) => (
            <div key={num} className="relative bg-white/10 border border-white/15 rounded-[18px] p-3.5 flex items-center gap-3 text-right">
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-[#FF6B00] text-white text-xs font-black rounded-full flex items-center justify-center shadow">{num}</span>
              <span className="w-12 h-12 shrink-0 bg-white rounded-full flex items-center justify-center text-2xl shadow-sm">{icon}</span>
              <div className="min-w-0">
                <div className="font-black text-white text-sm md:text-base leading-tight">{title}</div>
                <div className="text-white/70 text-[11px] md:text-xs font-bold mt-0.5">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="rounded-[24px] mt-4 mb-2 p-5 md:p-8 w-full max-w-full box-border bg-[#FFF1E0] border border-orange-100 text-right">
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <div className="font-black text-2xl">Jibaw <span className="text-[#FF6B00]">جيب او!</span></div>
            <p className="text-gray-600 font-bold text-sm mt-1.5">اللي بغيتي، نجيبوه ليك لباب دارك ف بني ملال 🛵</p>
          </div>
          <div>
            <div className="font-black mb-2">شنو عندنا</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-bold text-gray-600">
              {cats.map(c => <a key={c.name} href={c.link} className="hover:text-[#FF6B00] cursor-pointer">{c.name}</a>)}
              <a href="/jutia" className="hover:text-[#FF6B00] cursor-pointer">جوطية Jibaw</a>
            </div>
          </div>
          <div>
            <div className="font-black mb-2">معلومات</div>
            <p className="text-sm font-bold text-gray-600">📍 بني ملال، المغرب</p>
            <p className="text-sm font-bold text-gray-600 mt-1">🛵 التوصيل 10 درهم - الدفع عند الاستلام</p>
            <a href="/checkout" className="inline-block mt-2.5 bg-[#FF6B00] text-white text-sm font-black px-4 py-2 rounded-full cursor-pointer">طلباتي 📦</a>
          </div>
        </div>
        <div className="border-t border-orange-200 mt-5 pt-3.5 text-center text-xs font-bold text-gray-500">
          © {new Date().getFullYear()} Jibaw - جيب او! • بني ملال ❤️
        </div>
      </footer>
    </div>
  )
}