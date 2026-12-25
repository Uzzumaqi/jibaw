'use client'
import { useState, useEffect } from 'react'

const STATUS_LABELS = { new: 'جديد', preparing: 'كيتوجد', delivering: 'ف الطريق', delivered: 'توصل' }
const JUTIA_LABELS = { pending: '⏳ كيتسنى المراجعة', approved: '✅ مقبول', rejected: '❌ مرفوض' }
const BRANCH_LABELS = { makla: '🍲 الأكل', saydaliya: '💊 صيدلية', ba9ala: '🧺 بقالة', electroniques: '📱 إلكترونيات', kotob: '📚 كتب', wroud: '🌹 ورود', cakes: '🎂 كيك' }

function shortText(t, n = 2) {
  if (!t) return ''
  const words = t.trim().split(/\s+/)
  return words.length <= n ? t : words.slice(0, n).join(' ') + '...'
}

function extractMedia(note) {
  if (!note) return { text: '', vocal: '', photo: '' }
  const vocal = note.match(/🎙️ Vocal: (https?:\/\/\S+)/)?.[1] || ''
  const photo = note.match(/📷 Photo: (https?:\/\/\S+)/)?.[1] || ''
  const text = note.replace(/ \| 🎙️ Vocal: https?:\/\/\S+/g, '').replace(/ \| 📷 Photo: https?:\/\/\S+/g, '')
  return { text, vocal, photo }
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
  const [expandedId, setExpandedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetch('/api/admin/check').then(r => r.json()).then(d => setIsAdmin(d.isAdmin))
  }, [])

  useEffect(() => {
    if (isAdmin) {
      fetch('/api/orders').then(r => r.json()).then(d => setOrders(Array.isArray(d) ? d : d.orders || []))
      fetch('/api/jutia').then(r => r.json()).then(d => setJutia(Array.isArray(d) ? d : []))
      fetch('/api/menu').then(r => r.json()).then(d => setMenu(Array.isArray(d) ? d : []))
    }
  }, [isAdmin])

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
    if (!res.ok) {
      alert('ما تبدلش - عاود جرب')
      const d = await fetch('/api/orders').then(r => r.json())
      setOrders(Array.isArray(d) ? d : d.orders || [])
    }
  }

  const deleteOrder = async (id) => {
    if (!confirm('واش متأكد بغيتي تمسح هاد الطلب؟')) return
    setDeletingId(id)
    const old = orders
    setOrders(prev => prev.filter(o => o.id !== id))
    try {
      const res = await fetch(`/api/orders?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('failed')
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

  const sellerCard = (item, title, subtitle, onUpdate, onDelete) => (
    <div key={item.id} className="bg-white p-4 rounded-2xl shadow overflow-hidden">
      <div className="flex gap-3">
        <a href={item.image_url} target="_blank" rel="noreferrer" className="shrink-0">
          <img src={item.image_url} alt={title} className="w-24 h-24 object-cover rounded-2xl" />
        </a>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2">
            <b className="truncate">{title}</b>
            <span className="font-black text-jibaw shrink-0">{item.price} د.م</span>
          </div>
          <p className="text-gray-500 text-sm">{subtitle}</p>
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

  const filterButtons = (value, setValue, list) => (
    <div className="flex gap-2 flex-wrap">
      {['pending', 'approved', 'rejected', 'all'].map(s => (
        <button key={s} onClick={() => setValue(s)} className={value === s ? 'bg-jibaw text-white px-4 py-2 rounded-full font-bold' : 'bg-white px-4 py-2 rounded-full font-bold'}>
          {s === 'all' ? 'الكل' : JUTIA_LABELS[s]} ({s === 'all' ? list.length : list.filter(i => (i.status || 'approved') === s).length})
        </button>
      ))}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black">لوحة التحكم</h1>
        <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm">خروج</button>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('orders')} className={`flex-1 py-3 rounded-2xl font-black text-sm ${tab === 'orders' ? 'bg-jibaw text-white' : 'bg-white'}`}>📦 الطلبات ({orders.length})</button>
        <button onClick={() => setTab('menu')} className={`flex-1 py-3 rounded-2xl font-black text-sm ${tab === 'menu' ? 'bg-jibaw text-white' : 'bg-white'}`}>🏪 les branches {menuPendingCount > 0 && `(${menuPendingCount} جديد)`}</button>
        <button onClick={() => setTab('jutia')} className={`flex-1 py-3 rounded-2xl font-black text-sm ${tab === 'jutia' ? 'bg-jibaw text-white' : 'bg-white'}`}>🧺 الجوطية {pendingCount > 0 && `(${pendingCount} جديد)`}</button>
      </div>

      {tab === 'menu' ? (
        <>
          {filterButtons(menuFilter, setMenuFilter, menu)}
          {menuFiltered.length === 0 && <div className="bg-white p-8 rounded-2xl text-center font-bold">ماكاين والو هنا</div>}
          {menuFiltered.map(item => sellerCard(
            item,
            item.name,
            `${BRANCH_LABELS[item.branch] || item.branch} - ${item.category || ''} - 📍 ${item.city || 'بني ملال'}`,
            updateMenu,
            deleteMenu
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
          <div className="flex gap-2 flex-wrap">
            {['all', 'new', 'preparing', 'delivering', 'delivered'].map(s => (
              <button key={s} onClick={() => setFilter(s)} className={filter === s ? 'bg-jibaw text-white px-4 py-2 rounded-full font-bold' : 'bg-white px-4 py-2 rounded-full font-bold'}>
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