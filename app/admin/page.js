'use client'
import { useState, useEffect } from 'react'

const STATUS_LABELS = {
  new: 'جديد',
  preparing: 'كيتوجد',
  delivering: 'ف الطريق',
  delivered: 'توصل',
}

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(null)
  const [pass, setPass] = useState('')
  const [msg, setMsg] = useState('')
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')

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
    // N-bedlo f l'interface nichan - bach y-ban dghya
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    })
    if (!res.ok) {
      alert('ما تبدلش - عاود جرب')
      // Ila fchel - n-rj3o l'orders men l'serveur
      const d = await fetch('/api/orders').then(r => r.json())
      setOrders(Array.isArray(d) ? d : d.orders || [])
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

      {filtered.map(o => (
        <div key={o.id} className="bg-white p-4 rounded-2xl shadow">
          <div className="flex justify-between gap-2">
            <b>{o.name} - {o.phone}</b>
            <span className="font-black text-jibaw">{o.total} د.م</span>
          </div>
          <p className="text-gray-500 text-sm">{o.address} - بني ملال</p>
          <p className="text-sm mt-1">{o.note}</p>
          <p className="text-xs mt-1 font-bold">
            الحالة الحالية: <span className="text-jibaw">{STATUS_LABELS[o.status || 'new']}</span>
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <button onClick={() => updateStatus(o.id, 'preparing')} disabled={o.status === 'preparing'} className={`px-3 py-1 rounded-full font-bold text-sm ${o.status === 'preparing' ? 'bg-yellow-400 opacity-50' : 'bg-yellow-400'}`}>كيتوجد</button>
            <button onClick={() => updateStatus(o.id, 'delivering')} disabled={o.status === 'delivering'} className={`px-3 py-1 rounded-full font-bold text-sm ${o.status === 'delivering' ? 'bg-blue-500 text-white opacity-50' : 'bg-blue-500 text-white'}`}>ف الطريق</button>
            <button onClick={() => updateStatus(o.id, 'delivered')} disabled={o.status === 'delivered'} className={`px-3 py-1 rounded-full font-bold text-sm ${o.status === 'delivered' ? 'bg-green-500 text-white opacity-50' : 'bg-green-500 text-white'}`}>توصل ✅</button>
          </div>
        </div>
      ))}
    </div>
  )
}