'use client'
import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

const VOCAL_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/music.png'
const GALLERY_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/image-.png'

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
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const fileRef = useRef(null)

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

  async function uploadFile(file, ext) {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('ay-haja').upload(path, file)
    if (error) throw error
    const { data } = supabase.storage.from('ay-haja').getPublicUrl(path)
    return data.publicUrl
  }

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    if (!form.item.trim() && !audioBlob && !photo) {
      setMsg('كتب شنو بغيتي، ولا صيفط vocal، ولا صورة')
      return
    }
    let cleanPhone = form.phone.replace(/[\s\-\.]/g, '')
    if (cleanPhone.startsWith('+212')) cleanPhone = '0' + cleanPhone.slice(4)
    if (cleanPhone.startsWith('212')) cleanPhone = '0' + cleanPhone.slice(3)
    if (!/^0[567]\d{8}$/.test(cleanPhone)) {
      setMsg('رقم الهاتف غير صحيح - مثال: 0612345678')
      return
    }
    setLoading(true)
    try {
      let extra = ''
      if (audioBlob) {
        const ext = audioBlob.type.includes('mp4') ? 'mp4' : 'webm'
        const url = await uploadFile(audioBlob, ext)
        extra += ` | 🎙️ Vocal: ${url}`
      }
      if (photo) {
        const ext = (photo.name.split('.').pop() || 'jpg').toLowerCase()
        const url = await uploadFile(photo, ext)
        extra += ` | 📷 Photo: ${url}`
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: cleanPhone,
          address: form.address,
          note: `📦 أي حاجة: ${form.item || '(vocal / صورة)'} | ملاحظة: ${form.note}${extra}`,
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
    <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 shadow text-center overflow-hidden">
      <div className="text-6xl">✅</div>
      <h2 className="text-2xl font-black mt-2">وصلنا طلبك!</h2>
      <p className="text-gray-500 mt-2 break-words">
        بغيتي: <b>{expanded ? (form.item || 'vocal / صورة') : shortText(form.item || 'vocal / صورة', 2)}</b>
        {form.item.trim().split(/\s+/).length > 2 && (
          <button onClick={() => setExpanded(!expanded)} className="text-jibaw text-xs font-bold mr-2 cursor-pointer">
            {expanded ? ' ▲ أقل' : ' ▼ المزيد'}
          </button>
        )}
        <br />غادي نعيطو ليك ف {form.phone} باش نأكدو التمن و التوصيل.
      </p>
      <a href="/" className="block mt-4 bg-jibaw text-white py-3 rounded-xl font-bold cursor-pointer">رجع للرئيسية</a>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 md:p-8 shadow overflow-hidden">
      <h2 className="text-2xl md:text-3xl font-black text-center"><img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/donot-know.png" alt="Jibaw" className="h-16 w-auto object-contain m-auto" /> أي حاجة</h2>
      <p className="text-center text-gray-500 mt-1">كتب، صيفط vocal، ولا صيفط صورة... و حنا نجيبوها ليك</p>

      <form onSubmit={submit} className="space-y-4 mt-6">
        <div>
          <label className="font-bold">شنو بغيتي نجيبو ليك؟</label>
          <textarea rows={4} maxLength={300} value={form.item} onChange={e => setForm({ ...form, item: e.target.value })} placeholder="مثال: بغيت دواء Paracetamol من صيدلية النور... ولا خليها خاوية و صيفط vocal / صورة" className="w-full mt-1 p-4 border-2 border-orange-200 rounded-xl outline-none bg-orange-50" />
          <p className="text-xs text-gray-400 text-left">{form.item.length}/300</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {!recording ? (
            <button type="button" onClick={startRecording} className="bg-red-50 border-2 border-red-200 rounded-xl py-4 font-black flex items-center justify-center gap-2 cursor-pointer">
              <img src={VOCAL_ICON} alt="Vocal" className="w-7 h-7 object-contain" />
              سجل vocal
            </button>
          ) : (
            <button type="button" onClick={stopRecording} className="bg-red-500 text-white rounded-xl py-4 font-black animate-pulse cursor-pointer">
              وقف التسجيل ({seconds} ثانية)
            </button>
          )}
          <button type="button" onClick={() => fileRef.current?.click()} className="bg-orange-50 border-2 border-orange-200 rounded-xl py-4 font-black flex items-center justify-center gap-2 cursor-pointer">
            <img src={GALLERY_ICON} alt="صورة" className="w-7 h-7 object-contain" />
            صورة / Galerie
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
        </div>

        {recording && <p className="text-center text-red-600 font-bold text-sm">كيتسجل دابا... هضر، و ملي تسالي برك على وقف التسجيل</p>}

        {audioPreview && !recording && (
          <div className="bg-gray-50 border rounded-xl p-3">
            <div className="flex justify-between items-center mb-2">
              <b className="text-sm flex items-center gap-2"><img src={VOCAL_ICON} alt="Vocal" className="w-5 h-5 object-contain" /> الvocal ديالك</b>
              <button type="button" onClick={() => { setAudioBlob(null); setAudioPreview('') }} className="text-red-500 font-black text-sm cursor-pointer">مسح ✕</button>
            </div>
            <audio controls src={audioPreview} className="w-full" />
          </div>
        )}

        {photoPreview && (
          <div className="bg-gray-50 border rounded-xl p-3">
            <div className="flex justify-between items-center mb-2">
              <b className="text-sm flex items-center gap-2"><img src={GALLERY_ICON} alt="صورة" className="w-5 h-5 object-contain" /> الصورة ديالك</b>
              <button type="button" onClick={() => { setPhoto(null); setPhotoPreview('') }} className="text-red-500 font-black text-sm cursor-pointer">مسح ✕</button>
            </div>
            <img src={photoPreview} alt="صورة" className="w-full max-h-64 object-contain rounded-xl" />
          </div>
        )}

        <div className="border-t pt-4 space-y-4">
          <h3 className="font-bold text-lg">معلومات التوصيل</h3>
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full p-3 border rounded-xl" />
          <input required type="tel" inputMode="numeric" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="رقم الهاتف - 0612345678 *" className="w-full p-3 border rounded-xl" />
          <input value="بني ملال" disabled className="w-full p-3 border rounded-xl bg-gray-50" />
          <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان *" className="w-full p-3 border rounded-xl" />
          <input maxLength={100} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="ملاحظة (اختياري)" className="w-full p-3 border rounded-xl" />
        </div>

        <div className="bg-orange-50 border-2 border-jibaw p-4 rounded-xl">
          <div className="font-bold">✅ الدفع عند الاستلام (نقداً)</div>
          <div className="text-sm text-gray-500">التمن غادي نأكدوه معاك ف الهاتف قبل ما نجيبو - التوصيل 10 د.م</div>
        </div>

        {msg && <p className="text-red-500 font-bold break-words">{msg}</p>}
        <button disabled={loading || recording} className="w-full bg-jibaw text-white py-4 rounded-xl font-black text-lg cursor-pointer">
          {loading ? 'كانصيفطو... ⏳' : 'اطلب دابا - صيفط الطلب ›'}
        </button>
      </form>
    </div>
  )
}