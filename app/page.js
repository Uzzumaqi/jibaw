'use client'
import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

const VOCAL_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/music.png'
const GALLERY_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/image-.png'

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
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const fileRef = useRef(null)

  const cats = [
    { name: 'ماكلة', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/fast-food.png', link: '/makla' },
    { name: 'أدوية / صيدلية', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/medicine.png', link: '/saydaliya' },
    { name: 'تقضية / بقالة', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/store.png', link: '/ba9ala' },
    { name: 'إلكترونيات', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/responsive.png', link: '/electroniques' },
    { name: 'كتب', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/books-stack-of-three.png', link: '/kotob' },
    { name: 'ورود', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/flower-bouquet.png', link: '/wroud' },
    { name: 'أي حاجة', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/question-mark.png', link: '/ay-haja' },
  ]

  const chips = [
    { label: 'طاكوس 🍔', text: 'بغيت طاكوس' },
    { label: 'دواء 💊', text: 'بغيت دواء من الصيدلية: ' },
    { label: 'كيك 🎂', text: 'بغيت كيك' },
    { label: 'تقضية 🛒', text: 'بغيت تقضية: ' },
    { label: 'ورد 💐', text: 'بغيت باقة ورد' },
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
      setShowForm(true)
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
    if (file.size > 5 * 1024 * 1024) { setMsg('الصورة كبيرة بزاف - max 5MB'); setShowForm(true); return }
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
    if (!showForm) {
      if (!anything.trim() && !audioBlob && !photo) setMsg('كتب شنو بغيتي، ولا صيفط vocal، ولا صورة')
      setShowForm(true)
      return
    }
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
      <section className="bg-[#FFD9A8] rounded-2xl overflow-hidden grid md:grid-cols-2 gap-6 p-5 md:p-10 items-center w-full max-w-full box-border">
        <div className="min-w-0 w-full max-w-full text-center md:text-right">
          <h1 className="text-3xl md:text-6xl font-black leading-tight break-words">
            <span className="text-jibaw">اللي بغيتي،</span> <span className="text-gray-800">نجيبوه ليك</span>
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
              <div className="flex items-center gap-1.5 bg-white rounded-full p-1.5 shadow-sm border border-orange-200 w-full max-w-full box-border overflow-hidden">
                <button type="submit" disabled={loading || recording} title="صيفط" className="shrink-0 w-10 h-10 rounded-full bg-[#F97316] text-white font-black text-lg flex items-center justify-center cursor-pointer">
                  {loading ? '⏳' : '‹'}
                </button>
                <input value={anything} onChange={e => setAnything(e.target.value)} onFocus={() => setShowForm(true)} placeholder="كتب شنو بغيتي..." className="flex-1 min-w-0 w-0 bg-transparent outline-none font-bold text-sm placeholder:text-gray-400 px-1 text-right" />
                <button type="button" title="صورة من galerie ولا camera" onClick={() => fileRef.current?.click()} className="shrink-0 w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center cursor-pointer">
                  <img src={GALLERY_ICON} alt="صورة" className="w-6 h-6 object-contain" />
                </button>
                {!recording ? (
                  <button type="button" title="Vocal" onClick={startRecording} className="shrink-0 w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center cursor-pointer">
                    <img src={VOCAL_ICON} alt="Vocal" className="w-6 h-6 object-contain" />
                  </button>
                ) : (
                  <span className="shrink-0 w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
                    <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                  </span>
                )}
                <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
              </div>

              {recording && (
                <div className="mt-3 bg-red-500 text-white rounded-2xl p-4 shadow-sm w-full max-w-full box-border">
                  <div className="flex items-center justify-center gap-2 font-black">
                    <span className="w-3 h-3 rounded-full bg-white animate-ping shrink-0" />
                    <span>كيتسجل دابا... {seconds} ثانية</span>
                  </div>
                  <button type="button" onClick={stopRecording} className="mt-3 w-full bg-white text-red-600 py-3.5 rounded-xl font-black text-lg cursor-pointer">
                    وقف التسجيل
                  </button>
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

              {showForm && !recording && (
                <div className="mt-3 bg-white rounded-2xl p-4 shadow-sm border border-orange-200 space-y-3 w-full max-w-full box-border text-right">
                  <div className="font-black">معلومات التوصيل</div>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full max-w-full box-border p-3 border rounded-xl" />
                  <input type="tel" inputMode="numeric" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="رقم الهاتف - 0612345678 *" className="w-full max-w-full box-border p-3 border rounded-xl" />
                  <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان - بني ملال *" className="w-full max-w-full box-border p-3 border rounded-xl" />
                  <button disabled={loading || recording} className="w-full bg-[#F97316] text-white py-3.5 rounded-xl font-black cursor-pointer">
                    {loading ? 'كانصيفطو... ⏳' : 'صيفط الطلب ›'}
                  </button>
                </div>
              )}
              {msg && <p className="text-red-600 font-bold text-sm mt-3 break-words">{msg}</p>}
            </form>
          )}

          <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
            {chips.map(chip => (
              <button key={chip.label} type="button" onClick={() => { setAnything(chip.text); setShowForm(true); setDone(false) }} className="bg-white/80 hover:bg-white border border-orange-200 rounded-full px-4 py-2 text-sm font-black text-gray-700 cursor-pointer">
                {chip.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-gray-700 text-center md:text-right break-words">🕒 التوصيل في 30 دقيقة • تتبع طلبك لحظة بلحظة • دفع عند التوصيل</p>
        </div>

        <div className="rounded-2xl overflow-hidden h-[280px] md:h-[360px] bg-orange-200 min-w-0 w-full max-w-full">
          <img src="/hero.jpg" alt="Livreur Jibaw" className="w-full h-full object-cover" />
        </div>
      </section>

      {/* <section className="mt-4 rounded-2xl overflow-hidden bg-gradient-to-l from-red-500 via-orange-500 to-yellow-400 p-[1px] w-full max-w-full box-border">
        <div className="bg-[#1A1A1A] rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-right min-w-0">
            <div className="text-white text-xl md:text-2xl font-black break-words">🎆 رأس السنة قرب - وجدتي الهدية؟</div>
            <p className="text-gray-300 text-sm mt-1 break-words">باقة ورد + كيك رأس السنة - توصيل 25 دقيقة ف بني ملال - و نكتبو ليك الرسالة فابور</p>
          </div>
          <div className="flex gap-2 shrink-0 flex-wrap justify-center">
            <a href="/wroud" className="bg-red-500 text-white px-5 py-3 rounded-full font-black text-sm cursor-pointer">🌹 شوف الورود</a>
            <a href="/cakes" className="bg-white text-black px-5 py-3 rounded-full font-black text-sm cursor-pointer">🎂 شوف الكيك</a>
          </div>
        </div>
      </section> */}

      <section className="bg-white rounded-2xl mt-4 p-6 md:p-8 w-full max-w-full box-border">
        <h2 className="text-2xl md:text-3xl font-black text-center mb-1">شنو بغيتي اليوم؟</h2>
        <p className="text-center text-gray-500 mb-6">ختار شنو بغيتي و حنا نجيبوه ليك</p>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {cats.map((c) => (
            <a key={c.name} href={c.link} className="border border-orange-200 rounded-xl p-4 text-center hover:shadow-md min-w-0 cursor-pointer">
              <div className="w-12 h-12 mx-auto bg-[#FFF] rounded-full flex items-center justify-center text-2xl overflow-hidden"><img src={c.icon} alt="Jibaw" className="h-16 md:h-16 w-auto object-contain" /></div>
              <div className="font-bold mt-2 text-sm md:text-base break-words">{c.name}</div>
            </a>
          ))}
        </div>
        <a href="/ay-haja" className="block mt-4 text-center bg-orange-50 border border-orange-200 py-3 rounded-xl font-bold text-jibaw break-words cursor-pointer">
          مالقيتيش شنو بغيتي؟ كتبها لينا ف "أي حاجة" و نجيبوها ليك →
        </a>
      </section>
    </div>
  )
}