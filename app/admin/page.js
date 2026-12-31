'use client'
import { useState, useEffect, useRef } from 'react'

const MAP_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/map.png'
const STATUS_LABELS = { new: 'جديد', preparing: 'كيتوجد', delivering: 'ف الطريق', delivered: 'توصل' }
const JUTIA_LABELS = { pending: '⏳ كيتسنى المراجعة', approved: '✅ مقبول', rejected: '❌ مرفوض' }
const BRANCH_LABELS = { makla: '🍲 الأكل', saydaliya: '💊 صيدلية', ba9ala: '🧺 بقالة', electroniques: '📱 إلكترونيات', kotob: '📚 كتب', wroud: '🌹 ورود', cakes: '🎂 كيك' }

function shortText(t, n = 2) {
  if (!t) return ''
  const words = t.trim().split(/\s+/)
  return words.length <= n ? t : words.slice(0, n).join(' ') + '...'
}

function extractMedia(note) {
  if (!note) return { text: '', vocal: '', photo: '', location: '' }
  const vocal = note.match(/🎙️ Vocal: (https?:\/\/\S+)/)?.[1] || ''
  const photo = note.match(/📷 Photo: (https?:\/\/\S+)/)?.[1] || ''
  const location = note.match(/📍 Localisation: (https?:\/\/\S+)/)?.[1] || ''
  const text = note
    .replace(/ \| 🎙️ Vocal: https?:\/\/\S+/g, '')
    .replace(/ \| 📷 Photo: https?:\/\/\S+/g, '')
    .replace(/ \| 📍 Localisation: https?:\/\/\S+/g, '')
  return { text, vocal, photo, location }
}

const getSizes = item => Array.isArray(item?.sizes) ? item.sizes.filter(s => s?.label && Number(s.price) > 0) : []

function SizesEditor({ item, onSave }) {
  const existing = getSizes(item)
  const [hasSizes, setHasSizes] = useState(existing.length > 0)
  const [sizes, setSizes] = useState(['صغير', 'متوسط', 'كبير'].map(label => {
    const found = existing.find(s => s.label === label)
    return { label, price: found?.price || '', on: !!found }
  }))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function save() {
    const clean = hasSizes
      ? sizes.filter(s => s.on && Number(s.price) > 0).map(s => ({ label: s.label, price: Number(s.price) }))
      : []
    if (hasSizes && clean.length < 2) { alert('ختار على الأقل جوج أحجام و دير الثمن ديال كل واحد'); return }
    setSaving(true)
    await onSave('menu', item, {
      sizes: clean.length ? clean : null,
      price: clean.length ? Math.min(...clean.map(s => s.price)) : item.price,
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="bg-orange-50 border border-orange-100 rounded-2xl p-3 mt-3">
      <button type="button" onClick={() => setHasSizes(!hasSizes)} className="w-full flex items-center justify-between gap-2 cursor-pointer text-right">
        <span className="font-black text-sm">عندو أحجام؟ {existing.length > 0 && <span className="text-[#FF6B00]">({existing.map(s => `${s.label} ${s.price}`).join(' / ')})</span>}</span>
        <span className={`shrink-0 w-11 h-6 rounded-full p-1 transition ${hasSizes ? 'bg-[#FF6B00]' : 'bg-gray-200'}`}>
          <span className={`block w-4 h-4 bg-white rounded-full shadow transition ${hasSizes ? '-translate-x-5' : ''}`} />
        </span>
      </button>
      {hasSizes && (
        <div className="space-y-2 mt-3">
          {sizes.map((s, i) => (
            <div key={s.label} className={`flex items-center gap-2 rounded-xl border-2 bg-white p-1.5 ${s.on ? 'border-[#FF6B00]' : 'border-gray-100 opacity-60'}`}>
              <button type="button" onClick={() => setSizes(sizes.map((x, j) => j === i ? { ...x, on: !x.on } : x))}
                className={`w-6 h-6 shrink-0 rounded-md grid place-items-center font-black text-xs cursor-pointer ${s.on ? 'bg-[#FF6B00] text-white' : 'bg-white border-2 border-gray-200 text-transparent'}`}>✓</button>
              <span className="font-black text-sm w-12 shrink-0">{s.label}</span>
              <input type="number" min="1" disabled={!s.on} value={s.price}
                onChange={e => setSizes(sizes.map((x, j) => j === i ? { ...x, price: e.target.value } : x))}
                placeholder="الثمن" className="flex-1 min-w-0 p-2 border rounded-lg font-black text-right outline-none disabled:bg-gray-100" />
              <span className="text-xs font-black text-gray-400 shrink-0">د.م</span>
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={save} disabled={saving} className="w-full mt-3 py-2.5 rounded-full font-black text-sm bg-gray-800 text-white cursor-pointer">
        {saving ? 'كانسجلو... ⏳' : saved ? 'تسجل ✅' : 'حفظ الأحجام'}
      </button>
    </div>
  )
}

function OfferCard({ item, type, title, subtitle, onSave }) {
  const [order, setOrder] = useState(item.featured_order || 0)
  const [oldPrice, setOldPrice] = useState(item.old_price || '')
  const [saving, setSaving] = useState(false)
  const featured = !!item.is_featured
  const sizes = getSizes(item)

  async function save(patch) {
    setSaving(true)
    await onSave(type, item, patch)
    setSaving(false)
  }

  return (
    <div className={`bg-white p-4 rounded-2xl shadow overflow-hidden border-2 ${featured ? 'border-orange-400' : 'border-transparent'}`}>
      <div className="flex gap-3">
        <img src={item.image_url} alt={title} className="w-20 h-20 object-cover rounded-2xl shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2">
            <b className="truncate">{title}</b>
            <span className="font-black text-jibaw shrink-0">{sizes.length ? `ابتداءً من ${Math.min(...sizes.map(s => Number(s.price)))}` : item.price} د.م</span>
          </div>
          <p className="text-gray-500 text-sm">{subtitle}</p>
          {sizes.length > 0 && <p className="text-xs font-black text-[#FF6B00] mt-0.5">عندو أحجام: {sizes.map(s => `${s.label} ${s.price}`).join(' / ')}</p>}
          <p className="text-xs font-bold mt-1">{featured ? '🔥 كيطلع ف العروض' : 'ما كيطلعش ف العروض المحددة'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <label className="text-xs font-bold text-gray-500">
          الترتيب
          <input type="number" min="0" value={order} onChange={e => setOrder(e.target.value)} className="w-full mt-1 p-2.5 border rounded-xl font-black text-black" />
        </label>
        <label className="text-xs font-bold text-gray-500">
          الثمن القديم
          <input type="number" min="0" value={oldPrice} onChange={e => setOldPrice(e.target.value)} placeholder="خليه خاوي إلا ما كاينش promo" className="w-full mt-1 p-2.5 border rounded-xl font-black text-black" />
        </label>
      </div>

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => save({ is_featured: !featured, featured_order: Number(order) || 0, old_price: oldPrice === '' ? null : Number(oldPrice) })}
          disabled={saving}
          className={`flex-1 py-2.5 rounded-full font-black text-sm text-white ${featured ? 'bg-red-500' : 'bg-[#FF6B00]'}`}
        >
          {saving ? 'كانسجلو... ⏳' : featured ? 'حيد من العروض' : '🔥 زيد للعروض'}
        </button>
        {featured && (
          <button
            onClick={() => save({ featured_order: Number(order) || 0, old_price: oldPrice === '' ? null : Number(oldPrice) })}
            disabled={saving}
            className="px-5 py-2.5 rounded-full font-black text-sm bg-gray-800 text-white"
          >
            حفظ
          </button>
        )}
      </div>
    </div>
  )
}

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(null)
  const [pass, setPass] = useState('')
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [jutia, setJutia] = useState([])
  const [menu, setMenu] = useState([])
  const [filter, setFilter] = useState('all')
  const [jutiaFilter, setJutiaFilter] = useState('pending')
  const [menuFilter, setMenuFilter] = useState('pending')
  const [offerSearch, setOfferSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [soundOn, setSoundOn] = useState(false)
  const [newOrdersCount, setNewOrdersCount] = useState(0)
  const knownOrderIds = useRef(null)
  const audioCtxRef = useRef(null)

  const [chatMessages, setChatMessages] = useState([])
  const [selectedChat, setSelectedChat] = useState(null)
  const [chatText, setChatText] = useState('')
  const [chatHeight, setChatHeight] = useState('70vh')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [sendingAudio, setSendingAudio] = useState(false)
  const knownMessageIds = useRef(null)
  const chatBottomRef = useRef(null)
  const selectedChatRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const recordingTimerRef = useRef(null)
  const cancelRecordingRef = useRef(false)

  useEffect(() => {
    fetch('/api/admin/check').then(r => r.json()).then(d => setIsAdmin(d.isAdmin))
  }, [])

  function playSound() {
    try {
      const ctx = audioCtxRef.current
      if (!ctx) return
      if (ctx.state === 'suspended') ctx.resume()
      ;[0, 0.25, 0.5].forEach(delay => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.25, ctx.currentTime + delay)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(ctx.currentTime + delay)
        osc.stop(ctx.currentTime + delay + 0.2)
      })
    } catch {}
  }

  function enableSound() {
    try {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      audioCtxRef.current.resume()
      setSoundOn(true)
      setTimeout(playSound, 100)
    } catch {
      alert('المتصفح ما بغاش يشغل الصوت')
    }
  }

  async function loadOrders(first = false) {
    try {
      const d = await fetch('/api/orders').then(r => r.json())
      const list = Array.isArray(d) ? d : d.orders || []
      const ids = new Set(list.map(o => o.id))
      if (!first && knownOrderIds.current) {
        const fresh = list.filter(o => !knownOrderIds.current.has(o.id))
        if (fresh.length > 0) {
          setNewOrdersCount(c => c + fresh.length)
          playSound()
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('📦 طلب جديد - Jibaw', { body: `${fresh[0].name} - ${fresh[0].total} درهم` })
          }
        }
      }
      knownOrderIds.current = ids
      setOrders(list)
    } catch {}
  }

  async function loadChatMessages(first = false) {
    try {
      const d = await fetch('/api/messages').then(r => r.json())
      const list = Array.isArray(d) ? d : []
      const ids = new Set(list.map(m => m.id))
      if (!first && knownMessageIds.current) {
        const fresh = list.filter(m => !knownMessageIds.current.has(m.id) && m.sender === 'customer')
        if (fresh.length > 0) {
          playSound()
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('💬 رسالة جديدة - Jibaw', { body: fresh[0].image_url ? '📷 صورة' : fresh[0].audio_url ? '🎙️ Vocal' : fresh[0].body })
          }
          if (selectedChatRef.current === fresh[0].device_id) {
            fetch('/api/messages', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ device_id: fresh[0].device_id })
            })
          }
        }
      }
      knownMessageIds.current = ids
      setChatMessages(list)
    } catch {}
  }

  useEffect(() => {
    if (!isAdmin) return
    loadOrders(true)
    loadChatMessages(true)
    fetch('/api/jutia').then(r => r.json()).then(d => setJutia(Array.isArray(d) ? d : []))
    fetch('/api/menu').then(r => r.json()).then(d => setMenu(Array.isArray(d) ? d : []))
    const t = setInterval(() => loadOrders(false), 15000)
    const t2 = setInterval(() => loadChatMessages(false), 4000)
    return () => { clearInterval(t); clearInterval(t2) }
  }, [isAdmin])

  useEffect(() => {
    document.title = newOrdersCount > 0 ? `(${newOrdersCount}) طلب جديد - Admin` : 'لوحة التحكم - Jibaw'
  }, [newOrdersCount])

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, selectedChat])

  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => setChatHeight(Math.max(vv.height - 230, 320) + 'px')
    update()
    vv.addEventListener('resize', update)
    return () => vv.removeEventListener('resize', update)
  }, [])

  const login = async (e) => {
    e.preventDefault()
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass }) })
    if (res.ok) location.reload()
    else setMsg('Mot de passe ghalet!')
  }

  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); location.reload() }

  const updateStatus = async (id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
    const res = await fetch('/api/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    if (!res.ok) { alert('ما تبدلش - عاود جرب'); loadOrders(true) }
  }

  const deleteOrder = async (id) => {
    if (!confirm('واش متأكد بغيتي تمسح هاد الطلب؟')) return
    setDeletingId(id)
    const old = orders
    setOrders(prev => prev.filter(o => o.id !== id))
    try {
      const res = await fetch(`/api/orders?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('failed')
      knownOrderIds.current?.delete(id)
    } catch { alert('ما تمسحش - عاود جرب'); setOrders(old) }
    finally { setDeletingId(null) }
  }

  const updateJutia = async (id, status) => {
    const old = jutia
    setJutia(prev => prev.map(i => i.id === id ? { ...i, status } : i))
    const res = await fetch('/api/jutia', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    if (!res.ok) { alert('ما تبدلش - عاود جرب'); setJutia(old) }
  }

  const deleteJutia = async (id) => {
    if (!confirm('واش متأكد بغيتي تمسح هاد الحاجة من الجوطية؟')) return
    setDeletingId(id)
    const old = jutia
    setJutia(prev => prev.filter(i => i.id !== id))
    try {
      const res = await fetch(`/api/jutia?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('failed')
    } catch { alert('ما تمسحش - عاود جرب'); setJutia(old) }
    finally { setDeletingId(null) }
  }

  const updateMenu = async (id, status) => {
    const old = menu
    setMenu(prev => prev.map(i => i.id === id ? { ...i, status, is_available: status === 'approved' } : i))
    const res = await fetch('/api/menu', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    if (!res.ok) { alert('ما تبدلش - عاود جرب'); setMenu(old) }
  }

  const deleteMenu = async (id) => {
    if (!confirm('واش متأكد بغيتي تمسح هاد المنتج؟')) return
    setDeletingId(id)
    const old = menu
    setMenu(prev => prev.filter(i => i.id !== id))
    try {
      const res = await fetch(`/api/menu?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('failed')
    } catch { alert('ما تمسحش - عاود جرب'); setMenu(old) }
    finally { setDeletingId(null) }
  }

  const updateOffer = async (type, item, patch) => {
    const isMenu = type === 'menu'
    const old = isMenu ? menu : jutia
    const setList = isMenu ? setMenu : setJutia
    setList(prev => prev.map(i => i.id === item.id ? { ...i, ...patch } : i))
    const res = await fetch(isMenu ? '/api/menu' : '/api/jutia', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, ...patch })
    })
    if (!res.ok) {
      const d = await res.json().catch(() => ({}))
      alert(d.error || 'ما تسجلش - عاود جرب')
      setList(old)
    }
  }

  const openChat = async (deviceId) => {
    setSelectedChat(deviceId)
    selectedChatRef.current = deviceId
    setChatMessages(prev => prev.map(m =>
      m.device_id === deviceId && m.sender === 'customer' ? { ...m, is_read: true } : m
    ))
    await fetch('/api/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: deviceId })
    })
  }

  const renameChat = async () => {
    const current = selectedConv?.name || ''
    const name = prompt('سمية هاد الكليان', current)
    if (name === null) return

    setChatMessages(prev => prev.map(m =>
      m.device_id === selectedChat ? { ...m, admin_name: name.trim() || null } : m
    ))

    await fetch('/api/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: selectedChat, admin_name: name })
    })
  }

  const deleteChat = async () => {
    if (!selectedChat) return
    if (!confirm('واش متأكد بغيتي تمسح هاد المحادثة كاملة؟ غادي تمسح حتى عند الكليان وما غاديش ترجع')) return

    const deviceId = selectedChat
    const old = chatMessages
    setChatMessages(prev => prev.filter(m => m.device_id !== deviceId))
    setSelectedChat(null)
    selectedChatRef.current = null

    const res = await fetch(`/api/messages?device_id=${encodeURIComponent(deviceId)}`, { method: 'DELETE' })
    if (!res.ok) {
      alert('ما تمسحاتش المحادثة - عاود جرب')
      setChatMessages(old)
    }
  }

  const sendChat = async () => {
    const body = chatText.trim()
    if (!body || !selectedChat) return
    setChatText('')
    const conv = conversations.find(c => c.device_id === selectedChat)
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: selectedChat, phone: conv?.phone || null, body })
    })
    if (res.ok) {
      const m = await res.json()
      knownMessageIds.current?.add(m.id)
      setChatMessages(prev => [...prev, m])
    } else {
      alert('ما تصيفطاتش الرسالة - عاود جرب')
      setChatText(body)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : 'audio/webm;codecs=opus'

      const recorder = new MediaRecorder(stream, { mimeType })
      audioChunksRef.current = []
      cancelRecordingRef.current = false

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        clearInterval(recordingTimerRef.current)
        setIsRecording(false)
        setRecordingSeconds(0)

        if (cancelRecordingRef.current) return

        const blob = new Blob(audioChunksRef.current, { type: mimeType })
        if (blob.size < 1000) return

        setSendingAudio(true)
        const conv = conversations.find(c => c.device_id === selectedChat)
        const form = new FormData()
        form.append('device_id', selectedChat)
        form.append('phone', conv?.phone || '')
        form.append('audio', blob, mimeType.includes('mp4') ? 'vocal.m4a' : 'vocal.webm')

        const res = await fetch('/api/messages', { method: 'POST', body: form })
        setSendingAudio(false)

        if (res.ok) {
          const m = await res.json()
          knownMessageIds.current?.add(m.id)
          setChatMessages(prev => [...prev, m])
        } else {
          alert('ما تصيفطش الvocal - عاود جرب')
        }
      }

      mediaRecorderRef.current = recorder
      recorder.start()
      setIsRecording(true)
      setRecordingSeconds(0)
      recordingTimerRef.current = setInterval(
        () => setRecordingSeconds(s => s + 1),
        1000
      )
    } catch {
      alert('خاصك تعطي الإذن للميكرو باش تصيفط vocal')
    }
  }

  const stopRecording = (cancel = false) => {
    cancelRecordingRef.current = cancel
    mediaRecorderRef.current?.stop()
  }

  if (isAdmin === null) return <div className="text-center p-10 font-bold">Kan-verifiw... ⏳</div>

  if (!isAdmin) return (
    <div className="max-w-sm mx-auto bg-white rounded-2xl p-8 shadow text-center mt-10">
      <div className="text-5xl">🔒</div>
      <h2 className="text-2xl font-black mt-2">لوحة التحكم - Admin</h2>
      <p className="text-gray-500 text-sm">Ghir l'admin li y-9der y-dkhoul</p>
      <form onSubmit={login} className="mt-4 space-y-3">
        <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Mot de passe Admin" className="w-full p-3 border rounded-xl" />
        {msg && <p className="text-red-500 font-bold">{msg}</p>}
        <button className="w-full bg-jibaw text-white py-3 rounded-xl font-bold">دخول</button>
      </form>
    </div>
  )

  const filtered = filter === 'all' ? orders : orders.filter(o => (o.status || 'new') === filter)
  const jutiaFiltered = jutiaFilter === 'all' ? jutia : jutia.filter(i => i.status === jutiaFilter)
  const menuFiltered = menuFilter === 'all' ? menu : menu.filter(i => (i.status || 'approved') === menuFilter)
  const pendingCount = jutia.filter(i => i.status === 'pending').length
  const menuPendingCount = menu.filter(i => i.status === 'pending').length

  const conversationsMap = new Map()
  for (const m of [...chatMessages].reverse()) {
    if (!conversationsMap.has(m.device_id)) {
      conversationsMap.set(m.device_id, {
        device_id: m.device_id,
        phone: m.phone,
        name: m.admin_name || '',
        last: m.image_url ? '📷 صورة' : m.audio_url ? '🎙️ Vocal' : m.body,
        lastAt: m.created_at,
        unread: 0,
      })
    }
    const c = conversationsMap.get(m.device_id)
    if (m.phone && !c.phone) c.phone = m.phone
    if (m.admin_name && !c.name) c.name = m.admin_name
    if (m.sender === 'customer' && !m.is_read) c.unread++
  }
  const conversations = Array.from(conversationsMap.values())
  const chatUnreadTotal = conversations.reduce((sum, c) => sum + c.unread, 0)
  const selectedMessages = chatMessages.filter(m => m.device_id === selectedChat)
  const selectedConv = conversations.find(c => c.device_id === selectedChat)
  const firstChatChar = chatText.match(/[A-Za-z\u0600-\u06FF]/)?.[0]
  const chatIsArabic = firstChatChar ? /[\u0600-\u06FF]/.test(firstChatChar) : true

  const offerItems = [
    ...menu
      .filter(i => (i.status || 'approved') === 'approved' && i.branch !== 'saydaliya')
      .map(i => ({ item: i, type: 'menu', title: i.name, subtitle: `${BRANCH_LABELS[i.branch] || i.branch} - ${i.category || ''}` })),
    ...jutia
      .filter(i => i.status === 'approved')
      .map(i => ({ item: i, type: 'jutia', title: i.title, subtitle: `🧺 جوطية - ${i.category || ''}` })),
  ]
    .filter(o => o.title?.toLowerCase().includes(offerSearch.trim().toLowerCase()))
    .sort((a, b) => {
      if (!!b.item.is_featured !== !!a.item.is_featured) return b.item.is_featured ? 1 : -1
      return (a.item.featured_order || 0) - (b.item.featured_order || 0)
    })

  const featuredCount = offerItems.filter(o => o.item.is_featured).length

  const sellerCard = (item, title, subtitle, onUpdate, onDelete, showSizes = false) => {
    const sizes = getSizes(item)
    return (
    <div key={item.id} className="bg-white p-4 rounded-2xl shadow overflow-hidden">
      <div className="flex gap-3">
        <a href={item.image_url} target="_blank" rel="noreferrer" className="shrink-0">
          <img src={item.image_url} alt={title} className="w-24 h-24 object-cover rounded-2xl" />
        </a>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2">
            <b className="truncate">{title}</b>
            <span className="font-black text-jibaw shrink-0">{sizes.length ? `ابتداءً من ${Math.min(...sizes.map(s => Number(s.price)))}` : item.price} د.م</span>
          </div>
          <p className="text-gray-500 text-sm">{subtitle}</p>
          {sizes.length > 0 && <p className="text-xs font-black text-[#FF6B00] mt-0.5">عندو أحجام: {sizes.map(s => `${s.label} ${s.price}`).join(' / ')}</p>}
          {item.description && <p className="text-sm mt-1 break-words">{item.description}</p>}
          <p className="text-sm font-bold mt-1">👤 {item.seller_name} - {item.seller_phone}</p>
          <p className="text-xs mt-1 font-bold">الحالة: <span className="text-jibaw">{JUTIA_LABELS[item.status] || item.status}</span></p>
        </div>
      </div>

      {Array.isArray(item.images) && item.images.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto">
          {item.images.map((url, i) => (
            <a key={i} href={url} target="_blank" rel="noreferrer" className="shrink-0">
              <img src={url} alt="صورة" className="w-16 h-16 object-cover rounded-xl" />
            </a>
          ))}
        </div>
      )}

      {showSizes && item.branch === 'makla' && <SizesEditor item={item} onSave={updateOffer} />}

      <div className="flex gap-2 mt-3 flex-wrap">
        <a href={`tel:${item.seller_phone}`} className="px-3 py-1 rounded-full font-bold text-sm bg-gray-800 text-white">📞 عيط</a>
        <a href={`https://wa.me/212${String(item.seller_phone || '').replace(/^0/, '')}`} target="_blank" rel="noreferrer" className="px-3 py-1 rounded-full font-bold text-sm bg-green-500 text-white">واتساب</a>
        {item.status !== 'approved' && <button onClick={() => onUpdate(item.id, 'approved')} className="px-3 py-1 rounded-full font-bold text-sm bg-green-500 text-white">✅ Approver</button>}
        {item.status !== 'rejected' && <button onClick={() => onUpdate(item.id, 'rejected')} className="px-3 py-1 rounded-full font-bold text-sm bg-red-500 text-white">❌ Refuser</button>}
        <button onClick={() => onDelete(item.id)} disabled={deletingId === item.id} className="px-3 py-1 rounded-full font-bold text-sm bg-red-100 text-red-600 border border-red-200">
          {deletingId === item.id ? 'كانمسحو... ⏳' : '🗑️ مسح'}
        </button>
      </div>
    </div>
    )
  }

  const filterButtons = (value, setValue, list) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      {['pending', 'approved', 'rejected', 'all'].map(s => (
        <button key={s} onClick={() => setValue(s)} className={value === s ? 'bg-jibaw text-white px-2 py-2.5 rounded-full font-bold text-sm' : 'bg-white px-2 py-2.5 rounded-full font-bold text-sm'}>
          {s === 'all' ? 'الكل' : JUTIA_LABELS[s]} ({s === 'all' ? list.length : list.filter(i => (i.status || 'approved') === s).length})
        </button>
      ))}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <style jsx>{`
        @keyframes new-order-in {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .new-order-toast { animation: new-order-in 0.35s ease-out; }
      `}</style>

      {newOrdersCount > 0 && (
        <button
          onClick={() => { setTab('orders'); setFilter('new'); setNewOrdersCount(0) }}
          className="new-order-toast fixed top-3 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[100] bg-[#FF6B00] text-white rounded-2xl px-4 py-4 shadow-2xl text-right cursor-pointer"
        >
          <span className="font-black text-lg">📦 وصلات commande جديدة ({newOrdersCount})</span>
          <span className="block text-sm text-white/90 font-bold mt-0.5">برك هنا باش تشوفها</span>
        </button>
      )}

      <div className="flex justify-between items-center gap-2 flex-wrap">
        <h1 className="text-2xl font-black">لوحة التحكم</h1>
        <div className="flex gap-2">
          <button
            onClick={() => {
              enableSound()
              if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
            }}
            className={`px-4 py-2 rounded-full font-bold text-sm ${soundOn ? 'bg-green-500 text-white' : 'bg-gray-800 text-white'}`}
          >
            {soundOn ? '🔔 الصوت خدام' : '🔕 فعّل الصوت'}
          </button>
          <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm">خروج</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <button onClick={() => { setTab('orders'); setNewOrdersCount(0) }} className={`py-3 px-2 rounded-2xl font-black text-sm ${tab === 'orders' ? 'bg-jibaw text-white' : 'bg-white'}`}>📦 الطلبات ({orders.length})</button>
        <button onClick={() => setTab('chat')} className={`relative py-3 px-2 rounded-2xl font-black text-sm ${tab === 'chat' ? 'bg-jibaw text-white' : 'bg-white'}`}>
          💬 المحادثات
          {chatUnreadTotal > 0 && (
            <span className="absolute -top-1.5 -left-1.5 bg-red-500 text-white text-xs font-black rounded-full min-w-6 h-6 px-1.5 grid place-items-center">
              {chatUnreadTotal}
            </span>
          )}
        </button>
        <button onClick={() => setTab('offers')} className={`py-3 px-2 rounded-2xl font-black text-sm ${tab === 'offers' ? 'bg-jibaw text-white' : 'bg-white'}`}>🔥 العروض ({featuredCount})</button>
        <button onClick={() => setTab('menu')} className={`py-3 px-2 rounded-2xl font-black text-sm ${tab === 'menu' ? 'bg-jibaw text-white' : 'bg-white'}`}>🏪 les branches {menuPendingCount > 0 && `(${menuPendingCount} جديد)`}</button>
        <button onClick={() => setTab('jutia')} className={`py-3 px-2 rounded-2xl font-black text-sm ${tab === 'jutia' ? 'bg-jibaw text-white' : 'bg-white'}`}>🧺 الجوطية {pendingCount > 0 && `(${pendingCount} جديد)`}</button>
      </div>

      {tab === 'chat' ? (
        <div className="bg-white rounded-2xl shadow overflow-hidden flex flex-col md:flex-row" style={{ height: chatHeight }}>
          <div className={`${selectedChat ? 'hidden md:block' : 'block'} w-full md:w-80 shrink-0 border-l border-orange-100 overflow-y-auto`}>
            {conversations.length === 0 && (
              <div className="p-8 text-center font-bold text-gray-400">ما كاينة حتى محادثة</div>
            )}
            {conversations.map(c => (
              <button
                key={c.device_id}
                onClick={() => openChat(c.device_id)}
                className={`w-full text-right p-4 border-b border-orange-50 cursor-pointer ${selectedChat === c.device_id ? 'bg-orange-50' : 'bg-white'}`}
              >
                <span className="flex justify-between items-center gap-2">
                  <span className="min-w-0">
                    <b className="block truncate text-[#14213D]">{c.name || c.phone || 'بدون رقم'}</b>
                    {c.name && <small className="block text-gray-400 font-bold" dir="ltr">{c.phone}</small>}
                  </span>
                  {c.unread > 0 && (
                    <span className="bg-red-500 text-white text-xs font-black rounded-full px-2 py-0.5">{c.unread}</span>
                  )}
                </span>
                <span className="block text-gray-500 text-sm truncate mt-1">{c.last}</span>
                <span className="block text-gray-400 text-xs mt-1">{new Date(c.lastAt).toLocaleString('fr-FR')}</span>
              </button>
            ))}
          </div>

          <div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
            {!selectedChat ? (
              <div className="flex-1 grid place-items-center font-bold text-gray-400">اختار محادثة</div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 p-3 border-b border-orange-100 bg-orange-50">
                  <button onClick={renameChat} className="text-right cursor-pointer min-w-0">
                    <b className="block truncate">{selectedConv?.name || selectedConv?.phone || 'بدون رقم'} ✏️</b>
                    {selectedConv?.name && (
                      <small className="block text-gray-500 font-bold" dir="ltr">{selectedConv.phone}</small>
                    )}
                  </button>
                  <div className="flex gap-2 shrink-0">
                    {selectedConv?.phone && (
                      <>
                        <a href={`tel:${selectedConv.phone}`} className="px-3 py-1 rounded-full font-bold text-sm bg-gray-800 text-white">📞 عيط</a>
                        <a href={`https://wa.me/212${String(selectedConv.phone).replace(/^0/, '')}`} target="_blank" rel="noreferrer" className="px-3 py-1 rounded-full font-bold text-sm bg-green-500 text-white">واتساب</a>
                      </>
                    )}
                    <button onClick={deleteChat} className="px-3 py-1 rounded-full font-bold text-sm bg-red-100 text-red-600 border border-red-200 cursor-pointer">🗑️</button>
                    <button onClick={() => { setSelectedChat(null); selectedChatRef.current = null }} className="md:hidden px-3 py-1 rounded-full font-bold text-sm bg-white border border-orange-200">رجوع</button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 bg-[#FFF7ED]">
                  {selectedMessages.map(m => (
                    <div
                      key={m.id}
                      className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 ${
                        m.sender === 'admin'
                          ? 'self-end bg-[#FF6B00] text-white rounded-br-md'
                          : 'self-start bg-white border border-orange-100 text-[#14213D] rounded-bl-md'
                      }`}
                    >
                      {m.image_url ? (
                        <a href={m.image_url} target="_blank" rel="noreferrer" className="block">
                          <img src={m.image_url} alt="صورة" className="w-[220px] max-w-full rounded-xl" />
                        </a>
                      ) : m.audio_url ? (
                        <audio controls src={m.audio_url} className="w-[220px] max-w-full" />
                      ) : (
                        <p
                          className="font-bold break-words"
                          style={{ textAlign: /[\u0600-\u06FF]/.test(m.body || '') ? 'right' : 'left' }}
                        >
                          {m.body}
                        </p>
                      )}
                      <small className="opacity-70">
                        {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </small>
                    </div>
                  ))}
                  <div ref={chatBottomRef} />
                </div>

                {isRecording ? (
                  <div className="flex items-center gap-2 p-3 bg-white border-t border-orange-100">
                    <button
                      onClick={() => stopRecording(true)}
                      className="w-11 h-11 shrink-0 rounded-full bg-red-50 text-red-600 font-black cursor-pointer"
                    >
                      🗑️
                    </button>
                    <div className="flex-1 flex items-center gap-2 bg-red-50 rounded-full px-4 py-3 font-black text-red-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                      كيتسجل... {Math.floor(recordingSeconds / 60)}:{String(recordingSeconds % 60).padStart(2, '0')}
                    </div>
                    <button
                      onClick={() => stopRecording(false)}
                      className="bg-[#FF6B00] text-white px-6 py-3 rounded-full font-black cursor-pointer"
                    >
                      صيفط
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 p-3 bg-white border-t border-orange-100">
                    <input
                      value={chatText}
                      onChange={e => setChatText(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') sendChat() }}
                      onFocus={e => setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350)}
                      placeholder="اكتب الجواب..."
                      dir={chatIsArabic ? 'rtl' : 'ltr'}
                      className="flex-1 min-w-0 p-3 bg-[#FFF7ED] border border-orange-100 rounded-full font-bold outline-none"
                      style={{ textAlign: chatIsArabic ? 'right' : 'left' }}
                    />
                    {chatText.trim() ? (
                      <button onClick={sendChat} className="bg-[#FF6B00] text-white px-6 rounded-full font-black cursor-pointer">صيفط</button>
                    ) : (
                      <button
                        onClick={startRecording}
                        disabled={sendingAudio}
                        className="w-12 h-12 shrink-0 rounded-full bg-[#FF6B00] text-white text-xl cursor-pointer disabled:opacity-50"
                      >
                        {sendingAudio ? '⏳' : '🎙️'}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : tab === 'offers' ? (
        <>
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 font-bold text-sm">
            🔥 العروض المحددة: {featuredCount} / 5
            <p className="text-gray-500 mt-1">إلا كانو قل من 5، الباقي غادي يتكمل random. الصيدلية ما كتطلعش هنا.</p>
          </div>
          <input value={offerSearch} onChange={e => setOfferSearch(e.target.value)} placeholder="قلب على منتج..." className="w-full p-3.5 bg-white border border-orange-100 rounded-2xl font-bold outline-none" />
          {offerItems.length === 0 && <div className="bg-white p-8 rounded-2xl text-center font-bold">ماكاين والو هنا</div>}
          {offerItems.map(o => (
            <OfferCard key={o.type + o.item.id} item={o.item} type={o.type} title={o.title} subtitle={o.subtitle} onSave={updateOffer} />
          ))}
        </>
      ) : tab === 'menu' ? (
        <>
          {filterButtons(menuFilter, setMenuFilter, menu)}
          {menuFiltered.length === 0 && <div className="bg-white p-8 rounded-2xl text-center font-bold">ماكاين والو هنا</div>}
          {menuFiltered.map(item => sellerCard(
            item,
            item.name,
            `${BRANCH_LABELS[item.branch] || item.branch} - ${item.category || ''} - 📍 ${item.city || 'بني ملال'}`,
            updateMenu,
            deleteMenu,
            true
          ))}
        </>
      ) : tab === 'jutia' ? (
        <>
          {filterButtons(jutiaFilter, setJutiaFilter, jutia)}
          {jutiaFiltered.length === 0 && <div className="bg-white p-8 rounded-2xl text-center font-bold">ماكاين والو هنا</div>}
          {jutiaFiltered.map(item => sellerCard(
            item,
            item.title,
            `${item.condition} - ${item.category} - ${item.city || 'بني ملال'}`,
            updateJutia,
            deleteJutia
          ))}
        </>
      ) : (
        <>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
            {['all', 'new', 'preparing', 'delivering', 'delivered'].map(s => (
              <button key={s} onClick={() => setFilter(s)} className={filter === s ? 'bg-jibaw text-white px-2 py-2.5 rounded-full font-bold text-sm' : 'bg-white px-2 py-2.5 rounded-full font-bold text-sm'}>
                {s === 'all' ? 'الكل' : STATUS_LABELS[s]}{s !== 'all' && ` (${orders.filter(o => (o.status || 'new') === s).length})`}
              </button>
            ))}
          </div>

          {filtered.length === 0 && <div className="bg-white p-8 rounded-2xl text-center font-bold">ماكاين تا طلب ف هاد الحالة</div>}

          {filtered.map(o => {
            const isExpanded = expandedId === o.id
            const media = extractMedia(o.note)
            const wordsCount = media.text ? media.text.trim().split(/\s+/).length : 0
            return (
              <div key={o.id} className="bg-white p-4 rounded-2xl shadow overflow-hidden break-words">
                <div className="flex justify-between gap-2">
                  <b className="break-words">{o.name} - {o.phone}</b>
                  <span className="font-black text-jibaw shrink-0">{o.total} د.م</span>
                </div>
                <p className="text-gray-500 text-sm break-words">{o.address} - بني ملال</p>
                <p className="text-sm mt-1 break-words">
                  <span className={isExpanded ? 'whitespace-normal break-words' : 'whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full align-bottom'}>
                    {isExpanded ? media.text : shortText(media.text, 2)}
                  </span>
                  {wordsCount > 2 && (
                    <button onClick={() => setExpandedId(isExpanded ? null : o.id)} className="text-jibaw text-xs font-bold mr-1 shrink-0">
                      {isExpanded ? ' ▲ أقل' : ' ▼ المزيد'}
                    </button>
                  )}
                </p>

                {media.location && (
                  <a href={media.location} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl font-black">
                    <img src={MAP_ICON} alt="الخريطة" className="w-6 h-6 object-contain" />
                    فتح موقع العميل على الخريطة
                  </a>
                )}

                {media.vocal && (
                  <div className="mt-3 bg-orange-50 border border-orange-200 rounded-xl p-3">
                    <b className="text-sm">🎙️ Vocal ديال الكليان</b>
                    <audio controls src={media.vocal} className="w-full mt-2" />
                  </div>
                )}
                {media.photo && (
                  <a href={media.photo} target="_blank" rel="noreferrer" className="block mt-3">
                    <img src={media.photo} alt="Photo client" className="w-full max-h-72 object-contain rounded-xl border bg-gray-50" />
                    <span className="text-jibaw text-sm font-bold">📷 كبر التصويرة ›</span>
                  </a>
                )}
                <p className="text-xs mt-2 font-bold">الحالة الحالية: <span className="text-jibaw">{STATUS_LABELS[o.status || 'new']}</span></p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <a href={`tel:${o.phone}`} className="px-3 py-1 rounded-full font-bold text-sm bg-gray-800 text-white">📞 عيط</a>
                  <a href={`https://wa.me/212${String(o.phone || '').replace(/^0/, '')}`} target="_blank" rel="noreferrer" className="px-3 py-1 rounded-full font-bold text-sm bg-green-500 text-white">واتساب</a>
                  <button onClick={() => updateStatus(o.id, 'preparing')} disabled={o.status === 'preparing'} className={`px-3 py-1 rounded-full font-bold text-sm bg-yellow-400 ${o.status === 'preparing' ? 'opacity-50' : ''}`}>كيتوجد</button>
                  <button onClick={() => updateStatus(o.id, 'delivering')} disabled={o.status === 'delivering'} className={`px-3 py-1 rounded-full font-bold text-sm bg-blue-500 text-white ${o.status === 'delivering' ? 'opacity-50' : ''}`}>ف الطريق</button>
                  <button onClick={() => updateStatus(o.id, 'delivered')} disabled={o.status === 'delivered'} className={`px-3 py-1 rounded-full font-bold text-sm bg-green-500 text-white ${o.status === 'delivered' ? 'opacity-50' : ''}`}>توصل ✅</button>
                  <button onClick={() => deleteOrder(o.id)} disabled={deletingId === o.id} className="px-3 py-1 rounded-full font-bold text-sm bg-red-100 text-red-600 border border-red-200">
                    {deletingId === o.id ? 'كانمسحو... ⏳' : '🗑️ مسح'}
                  </button>
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}