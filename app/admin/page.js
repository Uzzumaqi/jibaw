'use client'
import { useState, useEffect } from 'react'

const STATUS_LABELS = {
  new: 'جديد',
  preparing: 'كيتوجد',
  delivering: 'ف الطريق',
  delivered: 'توصل',
}

// Kat-9te3 l'ktba - 2 kalimat + ...
function shortText(t, n = 2) {
  if (!t) return ''
  const words = t.trim().split(/\s+/)
  if (words.length <= n) return t
  return words.slice(0, n).join(' ') + '...'
}

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(null)
  const [pass, setPass] = useState('')
  const [msg, setMsg] = useState('')
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetch('/api/admin/check').then(r => r.json()).then(d => setIsAdmin(d.isAdmin))
  }, [])

  useEffect(() => {
    if (isAdmin) {
      fetch('/api/orders').then(r => r.json()).then(d => setOrders(Array.isArray(d) ? d : d.orders || []))
    }
  }, [isAdmin])

  const login = async (e) => {
    e.preventDefault()
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pass })
    })
    if (res.ok) location.reload()
    else setMsg('Mot de passe ghalet!')
  }

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    location.reload()
  }

  const updateStatus = async (id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    })
    if (!res.ok) {
      alert('ما تبدلش - عاود جرب')
      const d = await fetch('/api/orders').then(r => r.json())
      setOrders(Array.isArray(d) ? d : d.orders || [])
    }
  }

  // HNA JEDID - Mse7 commande
  const deleteOrder = async (id) => {
    if (!confirm('واش متأكد بغيتي تمسح هاد الطلب؟')) return
    setDeletingId(id)
    // N-7iydo men l'interface nichan - bach y-ban dghya
    const oldOrders = orders
    setOrders(prev => prev.filter(o => o.id !== id))

    try {
      const res = await fetch(`/api/orders?id=${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('failed')
    } catch {
      alert('ما تمسحش - عاود جرب')
      setOrders(oldOrders)
    } finally {
      setDeletingId(null)
    }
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

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black">لوحة التحكم - {orders.length} طلب</h1>
        <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm">خروج</button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'new', 'preparing', 'delivering', 'delivered'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={filter === s ? 'bg-jibaw text-white px-4 py-2 rounded-full font-bold' : 'bg-white px-4 py-2 rounded-full font-bold'}>
            {s === 'all' ? 'الكل' : STATUS_LABELS[s]}
            {s !== 'all' && ` (${orders.filter(o => (o.status || 'new') === s).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 && <div className="bg-white p-8 rounded-2xl text-center font-bold">ماكاين تا طلب ف هاد الحالة</div>}

      {filtered.map(o => {
        const isExpanded = expandedId === o.id
        const wordsCount = o.note ? o.note.trim().split(/\s+/).length : 0
        return (
          <div key={o.id} className="bg-white p-4 rounded-2xl shadow overflow-hidden break-words">
            <div className="flex justify-between gap-2">
              <b className="break-words">{o.name} - {o.phone}</b>
              <span className="font-black text-jibaw shrink-0">{o.total} د.م</span>
            </div>
            <p className="text-gray-500 text-sm break-words">{o.address} - بني ملال</p>
            {/* HNA L'FIX - 2 kalimat + ... */}
            <p className="text-sm mt-1 break-words overflow-wrap-anywhere">
              <span className={isExpanded ? 'whitespace-normal break-words' : 'whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full align-bottom'}>
                {isExpanded ? o.note : shortText(o.note, 2)}
              </span>
              {wordsCount > 2 && (
                <button onClick={() => setExpandedId(isExpanded ? null : o.id)} className="text-jibaw text-xs font-bold mr-1 shrink-0">
                  {isExpanded ? ' ▲ أقل' : ' ▼ المزيد'}
                </button>
              )}
            </p>
            <p className="text-xs mt-1 font-bold">
              الحالة الحالية: <span className="text-jibaw">{STATUS_LABELS[o.status || 'new']}</span>
            </p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button onClick={() => updateStatus(o.id, 'preparing')} disabled={o.status === 'preparing'} className={`px-3 py-1 rounded-full font-bold text-sm ${o.status === 'preparing' ? 'bg-yellow-400 opacity-50' : 'bg-yellow-400'}`}>كيتوجد</button>
              <button onClick={() => updateStatus(o.id, 'delivering')} disabled={o.status === 'delivering'} className={`px-3 py-1 rounded-full font-bold text-sm ${o.status === 'delivering' ? 'bg-blue-500 text-white opacity-50' : 'bg-blue-500 text-white'}`}>ف الطريق</button>
              <button onClick={() => updateStatus(o.id, 'delivered')} disabled={o.status === 'delivered'} className={`px-3 py-1 rounded-full font-bold text-sm ${o.status === 'delivered' ? 'bg-green-500 text-white opacity-50' : 'bg-green-500 text-white'}`}>توصل ✅</button>
              {/* HNA JEDID - Bouton Mse7 */}
              <button 
                onClick={() => deleteOrder(o.id)} 
                disabled={deletingId === o.id}
                className="px-3 py-1 rounded-full font-bold text-sm bg-red-100 text-red-600 border border-red-200"
              >
                {deletingId === o.id ? 'كانمسحو... ⏳' : '🗑️ مسح'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}