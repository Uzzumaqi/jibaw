'use client'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const I = {
  chat: <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="block mx-auto"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>,
  back: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>,
  mic: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0" /><path d="M12 19v3" /></svg>,
  send: <svg width="19" height="19" viewBox="0 0 24 24" fill="white" className="block -scale-x-100"><path d="M3.4 20.4 21.8 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z" /></svg>,
  camera: <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#FF6B00" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
  trash: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>,
  trashSmall: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>,
  close: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" className="block"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>,
  check: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M20 6 9 17l-5-5" /></svg>,
  checkDouble: <svg width="17" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M18 6 7 17l-5-5" /><path d="m22 6-9.5 9.5" /></svg>,
  arrowLeft: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></svg>,
}

function parseJutia(body) {
  if (!body || !body.includes('الجوطية') || !body.includes('🆔')) return null
  const lines = body.split('\n')
  const get = icon => lines.find(l => l.startsWith(icon))?.replace(icon, '').trim() || ''
  return {
    title: get('📦'),
    price: get('💰'),
    seller: get('👤').replace('البائع:', '').trim(),
    city: get('📍'),
    id: get('🆔'),
    img: get('🖼️'),
  }
}

function ChatInner() {
  const params = useSearchParams()
  const [deviceId, setDeviceId] = useState('')
  const [phone, setPhone] = useState('')
  const [phoneInput, setPhoneInput] = useState('')
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [recording, setRecording] = useState(false)
  const [recTime, setRecTime] = useState(0)
  const [viewerUrl, setViewerUrl] = useState(null)
  const bottomRef = useRef(null)
  const fileRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  useEffect(() => {
    (async () => {
      let id = localStorage.getItem('jibaw_device_id')
      if (!id) {
        id = 'dev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10)
        localStorage.setItem('jibaw_device_id', id)
      }
      setDeviceId(id)
      const savedPhone = localStorage.getItem('jibaw_phone')
      if (savedPhone) setPhone(savedPhone)

      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('device_id', id)
        .eq('deleted_by_customer', false)
        .order('created_at', { ascending: true })
      setMessages(data || [])

      await supabase.from('messages').update({ is_read: true })
        .eq('device_id', id).eq('sender', 'admin')
    })()
  }, [])

  useEffect(() => {
    if (!deviceId) return
    const channel = supabase
      .channel('chat-' + deviceId)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `device_id=eq.${deviceId}` },
        payload => setMessages(prev => prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new]))
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages', filter: `device_id=eq.${deviceId}` },
        payload => setMessages(prev => prev.map(m => m.id === payload.new.id ? payload.new : m)))
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [deviceId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const prefill = params.get('msg') || params.get('prefill')
        const mode = params.get('mode')
        if (prefill) setText(prefill)
        if (mode === 'vocal' || mode === 'photo') {
            if (localStorage.getItem('jibaw_phone')) {
                setTimeout(() => mode === 'vocal' ? startRecording() : fileRef.current?.click(), 700)
            } else {
                sessionStorage.setItem('jibaw_pending_mode', mode)
            }
        }
        window.history.replaceState({}, '', '/chat')
    }, [])

  function savePhone() {
    const p = phoneInput.trim()
    if (p.length < 9) return
    localStorage.setItem('jibaw_phone', p)
    setPhone(p)
  }

  async function send() {
    const body = text.trim()
    if (!body || !deviceId) return
    setText('')
    await supabase.from('messages').insert({ device_id: deviceId, phone, sender: 'customer', body })
  }

  async function deleteForMe(item) {
    if (!confirm('سيتم حذف الرسالة من جهازك فقط، وليس لدى الإدارة')) return
    setMessages(prev => prev.filter(m => m.id !== item.id))
    await supabase.from('messages').update({ deleted_by_customer: true }).eq('id', item.id)
  }

  async function uploadFile(file, bucket, field, ext) {
    if (!deviceId || !file) return
    try {
      setSending(true)
      const path = `${deviceId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from(bucket)
        .upload(path, file, { contentType: file.type })
      if (uploadError) throw uploadError
      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path)
      const { error } = await supabase.from('messages').insert({
        device_id: deviceId, phone, sender: 'customer', body: null, [field]: urlData.publicUrl,
      })
      if (error) throw error
    } catch {
      alert('تعذّر الإرسال، يرجى المحاولة مرة أخرى')
    } finally {
      setSending(false)
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : 'audio/webm'
      const rec = new MediaRecorder(stream, { mimeType: mime })
      chunksRef.current = []
      rec.ondataavailable = e => chunksRef.current.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        clearInterval(timerRef.current)
        if (rec.cancelled) return
        const ext = mime.includes('mp4') ? 'm4a' : 'webm'
        const blob = new Blob(chunksRef.current, { type: mime })
        uploadFile(blob, 'chat-audios', 'audio_url', ext)
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
      setRecTime(0)
      timerRef.current = setInterval(() => setRecTime(t => t + 1), 1000)
    } catch {
      alert('يرجى السماح باستخدام الميكروفون لإرسال رسالة صوتية')
    }
  }

  function stopRecording(cancel) {
    const rec = recorderRef.current
    if (!rec) return
    rec.cancelled = cancel
    rec.stop()
    setRecording(false)
  }

  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')

  if (!phone) {
    return (
      <main dir="rtl" className="fixed inset-x-0 bottom-0 top-[64px] md:top-[72px] z-40 bg-[#FFF7ED] grid place-items-center px-4 overflow-y-auto">
        <div className="w-full max-w-md text-center">
          {I.chat}
          <h1 className="font-black text-2xl text-[#14213D] mt-4">مرحباً بك في جيباو</h1>
          <p className="font-bold text-gray-500 mt-2 leading-7">أدخل رقم هاتفك مرة واحدة، وبعد ذلك يمكنك التحدث معنا مباشرة</p>
          <input
            value={phoneInput}
            onChange={e => setPhoneInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && savePhone()}
            placeholder="06 XX XX XX XX"
            inputMode="tel"
            className="w-full bg-white rounded-2xl border border-orange-100 p-4 text-lg font-black text-[#14213D] text-center mt-6 outline-none focus:border-[#FF6B00]"
          />
          <button onClick={savePhone} className="w-full bg-[#FF6B00] text-white font-black text-lg rounded-2xl p-4 mt-3 hover:opacity-95 active:scale-[0.98] transition">
            ابدأ المحادثة
          </button>
        </div>
      </main>
    )
  }

  return (
    <main dir="rtl" className="fixed inset-x-0 bottom-0 top-[64px] md:top-[72px] z-40 bg-[#FFF7ED] flex flex-col overflow-hidden">
      <div className="max-w-3xl w-full mx-auto flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between px-4 py-3 shrink-0">
          <h1 className="font-black text-2xl text-[#14213D]">تواصل معنا</h1>
          <a href="/" aria-label="رجوع" className="w-10 h-10 rounded-full bg-white border border-orange-100 grid place-items-center">
            {I.back}
          </a>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 space-y-2">
          {messages.length === 0 && (
            <p className="text-center text-gray-400 font-bold mt-10">أرسل لنا أول رسالة، وسنرد عليك في أقرب وقت</p>
          )}
          {messages.map(item => {
            const mine = item.sender === 'customer'
            const jutia = parseJutia(item.body || '')
            return (
              <div key={item.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`group relative max-w-[82%] sm:max-w-[70%] rounded-[18px] px-3.5 py-2.5 ${
                  mine ? 'bg-[#FF6B00] text-white rounded-br-md' : 'bg-white text-[#14213D] border border-orange-100 rounded-bl-md'
                } ${item.image_url ? 'p-1' : ''} ${jutia ? 'w-[82%] sm:w-[380px]' : ''}`}>
                  <button
                    onClick={() => deleteForMe(item)}
                    title="حذف لديّ"
                    className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-white border border-orange-100 shadow grid place-items-center opacity-0 group-hover:opacity-100 transition z-10"
                  >
                    {I.trashSmall}
                  </button>

                  {item.image_url ? (
                    <img src={item.image_url} alt="" onClick={() => setViewerUrl(item.image_url)} className="w-[240px] h-[240px] object-cover rounded-[14px] cursor-pointer block" />
                  ) : item.audio_url ? (
                    <audio src={item.audio_url} controls className="w-[240px] max-w-full block" />
                  ) : jutia ? (
                    <div>
                      <p className="font-extrabold text-[15px] leading-6 mb-2">سلام، بغيت نطلب هاد الحاجة من الجوطية</p>
                      <a href={`/jutia/${jutia.id}`} className="block bg-white rounded-2xl overflow-hidden">
                        {jutia.img && <img src={jutia.img} alt="" className="w-full h-[150px] object-cover block" />}
                        <div className="p-3">
                          <p className="font-black text-[15px] text-[#14213D] truncate">{jutia.title}</p>
                          <p className="font-black text-lg text-[#FF6B00]">{jutia.price}</p>
                          <p className="text-[11px] font-bold text-gray-400 truncate">البائع: {jutia.seller} | {jutia.city}</p>
                          <span className="mt-2.5 flex items-center justify-center gap-1.5 bg-[#14213D] text-white text-[13px] font-black rounded-xl py-2.5">
                            شوف المنتج
                            {I.arrowLeft}
                          </span>
                        </div>
                      </a>
                    </div>
                  ) : (
                    <p className="font-bold text-base leading-6 whitespace-pre-wrap break-words">{item.body}</p>
                  )}

                  <div className={`flex items-center justify-end gap-1 mt-1 ${item.image_url ? 'px-1.5 pb-1' : ''}`}>
                    <span className={`text-[11px] font-bold ${mine ? 'text-orange-100' : 'text-gray-400'}`}>
                      {new Date(item.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {mine && (
                      <span className={item.is_read ? 'text-white' : 'text-white/60'}>
                        {item.is_read ? I.checkDouble : I.check}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {recording ? (
          <div className="flex items-center gap-2.5 p-3.5 bg-white border-t border-orange-100 shrink-0">
            <button onClick={() => stopRecording(true)} aria-label="إلغاء التسجيل" className="w-11 h-11 rounded-full bg-red-50 grid place-items-center shrink-0">
              {I.trash}
            </button>
            <div className="flex-1 flex items-center gap-2 bg-red-50 rounded-full px-4 py-3">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
              <span className="font-black text-[#14213D]">{fmt(recTime)}</span>
              <span className="font-bold text-red-600 text-sm">جارٍ التسجيل...</span>
            </div>
            <button onClick={() => stopRecording(false)} aria-label="إرسال" className="w-11 h-11 rounded-full bg-[#FF6B00] grid place-items-center shrink-0">
              {I.send}
            </button>
          </div>
        ) : (
          <div className="flex items-end gap-2.5 p-3.5 bg-white border-t border-orange-100 shrink-0">
            {sending ? (
              <div className="w-11 h-11 rounded-full bg-[#FF6B00] grid place-items-center shrink-0">
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              </div>
            ) : text.trim() ? (
              <button onClick={send} aria-label="إرسال" className="w-11 h-11 rounded-full bg-[#FF6B00] grid place-items-center shrink-0 active:scale-95 transition">
                {I.send}
              </button>
            ) : (
              <button onClick={startRecording} aria-label="رسالة صوتية" className="w-11 h-11 rounded-full bg-[#FF6B00] grid place-items-center shrink-0 active:scale-95 transition">
                {I.mic}
              </button>
            )}
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder="اكتب رسالتك..."
              rows={1}
              className="flex-1 bg-[#FFF7ED] rounded-[20px] px-4 py-3 font-bold text-[#14213D] outline-none resize-none max-h-[110px]"
            />
            <button onClick={() => fileRef.current?.click()} aria-label="إرسال صورة" className="w-11 h-11 rounded-full bg-[#FFF7ED] border border-orange-100 grid place-items-center shrink-0">
              {I.camera}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => { uploadFile(e.target.files[0], 'chat-images', 'image_url', 'jpg'); e.target.value = '' }}
            />
          </div>
        )}
      </div>

      {viewerUrl && (
        <div onClick={() => setViewerUrl(null)} className="fixed inset-0 z-[100] bg-black/90 grid place-items-center p-4 cursor-pointer">
          <img src={viewerUrl} alt="" className="max-w-full max-h-[85dvh] object-contain rounded-2xl" />
          <span className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/20 grid place-items-center">
            {I.close}
          </span>
        </div>
      )}
    </main>
  )
}

export default function ChatPage() {
  return (
    <Suspense>
      <ChatInner />
    </Suspense>
  )
}