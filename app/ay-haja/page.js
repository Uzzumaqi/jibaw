'use client'
import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

const VOCAL_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/mic.png'
const GALLERY_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/image-.png'
const MAP_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/map.png'

function shortText(t, n = 2) {
  if (!t) return ''
  const words = t.trim().split(/\s+/)
  if (words.length <= n) return t
  return words.slice(0, n).join(' ') + '...'
}

export default function AyHaja() {
  const [form, setForm] = useState({ item: '', name: '', phone: '', address: '', note: '' })
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioPreview, setAudioPreview] = useState('')
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [addressMode, setAddressMode] = useState('address')
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(''), 6000)
    return () => clearTimeout(t)
  }, [msg])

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
    e.target.value = ''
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

  async function uploadFile(file, ext) {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('ay-haja').upload(path, file)
    if (error) throw error
    const { data } = supabase.storage.from('ay-haja').getPublicUrl(path)
    return data.publicUrl
  }

  function onFormKeyDown(e) {
    if (e.key !== 'Enter') return
    const el = e.target
    if (el.tagName !== 'INPUT') return
    e.preventDefault()
    const inputs = [...e.currentTarget.querySelectorAll('input:not([type="file"]):not([disabled])')]
    const next = inputs[inputs.indexOf(el) + 1]
    if (next) next.focus()
    else el.blur()
  }

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    if (!form.item.trim() && !audioBlob && !photo) {
      setMsg('كتب شنو بغيتي، ولا سجل صوتك، ولا صيفط صورة')
      return
    }
    if (!form.name.trim()) { setMsg('يرجى كتابة الاسم الكامل'); return }
    let cleanPhone = form.phone.replace(/[\s\-\.]/g, '')
    if (cleanPhone.startsWith('+212')) cleanPhone = '0' + cleanPhone.slice(4)
    if (cleanPhone.startsWith('212')) cleanPhone = '0' + cleanPhone.slice(3)
    if (!/^0[567]\d{8}$/.test(cleanPhone)) { setMsg('رقم الهاتف غير صحيح - مثال: 0612345678'); return }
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
          note: `📦 أي حاجة: ${form.item || '(صوت / صورة)'} | ملاحظة: ${form.note}${extra}`,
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

  if (done) return (
    <div className="relative bg-[#FFD9A8] rounded-2xl overflow-hidden p-5 md:p-10 max-w-2xl mx-auto">
      <span className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-400/20 pointer-events-none" />
      <span className="absolute -bottom-24 left-10 w-64 h-64 rounded-full bg-white/25 pointer-events-none" />
      <div className="relative bg-white rounded-2xl p-8 shadow-sm text-center overflow-hidden">
        <div className="text-6xl">✅</div>
        <h2 className="text-2xl font-black mt-2">وصلنا طلبك!</h2>
        <p className="text-gray-500 mt-2 break-words">
          بغيتي: <b>{expanded ? (form.item || 'صوت / صورة') : shortText(form.item || 'صوت / صورة', 2)}</b>
          {form.item.trim().split(/\s+/).length > 2 && (
            <button onClick={() => setExpanded(!expanded)} className="text-jibaw text-xs font-bold mr-2 cursor-pointer">
              {expanded ? ' ▲ أقل' : ' ▼ المزيد'}
            </button>
          )}
          <br />غادي نعيطو ليك ف {form.phone} باش نأكدو التمن و التوصيل.
        </p>
        <a href="/" className="block mt-4 bg-[#F97316] text-white py-3.5 rounded-xl font-black cursor-pointer">رجع للرئيسية</a>
      </div>
    </div>
  )

  return (
    <div className="relative bg-[#FFD9A8] rounded-2xl overflow-hidden p-5 md:p-10 max-w-2xl mx-auto w-full box-border">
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

      <span className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-400/20 pointer-events-none" />
      <span className="absolute -bottom-24 left-10 w-64 h-64 rounded-full bg-white/25 pointer-events-none" />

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

      <div className="relative text-center">
        <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/donot-know.png" alt="Jibaw" className="h-16 md:h-20 w-auto object-contain m-auto" />
        <h1 className="text-[26px] md:text-5xl font-black leading-tight whitespace-nowrap">
          <span className="text-jibaw">أي حاجة،</span>{' '}
          <span className="text-gray-800">نجيبوها ليك</span>
        </h1>
        <p className="text-gray-700 mt-3 font-bold">سلام 👋 شنو نجيبو ليك اليوم؟</p>
        <p className="text-gray-600 text-sm mt-1">كتب، سجل صوتك، ولا صيفط صورة... وحنا نجيبوها ليك لباب دارك.</p>
      </div>

      <form onKeyDown={onFormKeyDown} onSubmit={submit} className="relative mt-6 bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-orange-200 space-y-4 text-right">
        <div>
          <label className="font-black">شنو بغيتي نجيبو ليك؟</label>
          <textarea rows={4} maxLength={300} value={form.item} onChange={e => setForm({ ...form, item: e.target.value })} placeholder="مثال: بغيت دواء من صيدلية النور..." className="w-full mt-2 p-4 border border-orange-200 rounded-2xl outline-none bg-[#FFF7ED] font-bold placeholder:text-gray-400 focus:ring-2 focus:ring-[#FF6B00] box-border" />
          <p className="text-xs text-gray-400 text-left font-bold">{form.item.length}/300</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex-1 h-px bg-orange-100" />
          <span className="text-xs font-black text-gray-400">ولا صيفطها بلا ما تكتب</span>
          <span className="flex-1 h-px bg-orange-100" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {!recording ? (
            <button type="button" onClick={startRecording} className={`relative overflow-hidden rounded-[20px] p-4 text-right cursor-pointer shadow-sm active:scale-[0.98] transition border ${audioPreview ? 'bg-green-50 border-green-300' : 'bg-[linear-gradient(160deg,#FFF1E0_0%,#FFE4C7_100%)] border-orange-200'}`}>
              <span className="absolute -top-6 -left-6 w-20 h-20 rounded-full bg-white/50 pointer-events-none" />
              <span className="relative w-12 h-12 bg-[#FF6B00] rounded-2xl shadow-md shadow-orange-200 flex items-center justify-center">
                <img src={VOCAL_ICON} alt="صوت" className="w-7 h-7 object-contain brightness-0 invert" />
              </span>
              <span className="relative block font-black mt-3">{audioPreview ? 'الصوت واجد ✓' : 'سجل صوتك'}</span>
              <span className="relative block text-[11px] font-bold text-gray-500 mt-0.5">{audioPreview ? 'برك باش تعاود تسجل' : 'هضر و قول شنو بغيتي'}</span>
            </button>
          ) : (
            <button type="button" onClick={stopRecording} className="relative overflow-hidden bg-red-500 text-white rounded-[20px] p-4 text-right cursor-pointer shadow-sm active:scale-[0.98] transition">
              <span className="relative w-12 h-12 bg-white rounded-2xl flex items-center justify-center">
                <span className="w-3.5 h-3.5 rounded-full bg-red-500 animate-ping" />
              </span>
              <span className="relative block font-black mt-3">وقف التسجيل</span>
              <span className="relative block text-[11px] font-bold text-red-100 mt-0.5">كيتسجل دابا... {seconds} ثانية</span>
            </button>
          )}

          <button type="button" onClick={() => fileRef.current?.click()} className={`relative overflow-hidden rounded-[20px] p-4 text-right cursor-pointer shadow-sm active:scale-[0.98] transition border ${photoPreview ? 'bg-green-50 border-green-300' : 'bg-[linear-gradient(160deg,#FFF1E0_0%,#FFE4C7_100%)] border-orange-200'}`}>
            <span className="absolute -top-6 -left-6 w-20 h-20 rounded-full bg-white/50 pointer-events-none" />
            <span className="relative w-12 h-12 bg-[#0A2A5E] rounded-2xl shadow-md shadow-blue-100 flex items-center justify-center">
              <img src={GALLERY_ICON} alt="صورة" className="w-7 h-7 object-contain brightness-0 invert" />
            </span>
            <span className="relative block font-black mt-3">{photoPreview ? 'الصورة واجدة ✓' : 'صورة من الهاتف'}</span>
            <span className="relative block text-[11px] font-bold text-gray-500 mt-0.5">{photoPreview ? 'برك باش تبدل الصورة' : 'صوّر الحاجة اللي بغيتي'}</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
        </div>

        {audioPreview && !recording && (
          <div className="bg-[#FFF7ED] border border-orange-200 rounded-2xl p-3">
            <div className="flex justify-between items-center mb-2">
              <b className="text-sm flex items-center gap-2"><img src={VOCAL_ICON} alt="صوت" className="w-5 h-5 object-contain" /> الصوت ديالك</b>
              <button type="button" onClick={() => { setAudioBlob(null); setAudioPreview('') }} className="text-red-500 font-black text-sm cursor-pointer">مسح ✕</button>
            </div>
            <audio controls src={audioPreview} className="w-full" />
          </div>
        )}

        {photoPreview && (
          <div className="bg-[#FFF7ED] border border-orange-200 rounded-2xl p-3">
            <div className="flex justify-between items-center mb-2">
              <b className="text-sm flex items-center gap-2"><img src={GALLERY_ICON} alt="صورة" className="w-5 h-5 object-contain" /> الصورة ديالك</b>
              <button type="button" onClick={() => { setPhoto(null); setPhotoPreview('') }} className="text-red-500 font-black text-sm cursor-pointer">مسح ✕</button>
            </div>
            <img src={photoPreview} alt="صورة" className="w-full max-h-64 object-contain rounded-xl" />
          </div>
        )}

        <div className="border-t border-orange-100 pt-4 space-y-3">
          <h3 className="font-black text-lg">معلومات التوصيل</h3>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
          <input type="tel" inputMode="numeric" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="رقم الهاتف - 0612345678 *" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
          <input value="بني ملال" disabled className="w-full p-3 border border-orange-100 rounded-xl bg-gray-50 box-border" />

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
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان *" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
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
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="تفاصيل إضافية: الطابق، لون الباب، علامة قريبة... (اختياري)" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
            </div>
          )}

          <input maxLength={100} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="ملاحظة (اختياري)" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
        </div>

        <div className="bg-orange-50 border-2 border-jibaw p-4 rounded-2xl">
          <div className="font-black">الدفع عند الاستلام (نقداً)</div>
          <div className="text-sm text-gray-500 font-bold">التمن غادي نأكدوه معاك ف الهاتف قبل ما نجيبو - التوصيل 10 د.م</div>
        </div>

        <button disabled={loading || recording} className="w-full bg-[#F97316] text-white py-4 rounded-xl font-black text-lg cursor-pointer shadow-sm active:scale-[0.99] transition">
          {loading ? 'كانصيفطو... ⏳' : 'صيفط الطلب ›'}
        </button>
      </form>
    </div>
  )
}