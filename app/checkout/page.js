'use client'
import { useState, useEffect } from 'react'

export default function Checkout() {
  const [cart, setCart] = useState([])
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [myOrders, setMyOrders] = useState([])

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))

    const old = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
    setMyOrders(old)

    // HNA L'FIX - ila talab t-mse7 mn Admin - wla delivered / cancelled - n-mse7oh mn 3nd l'client
    if (old.length > 0) {
      fetch('/api/orders').then(r => r.json()).then(list => {
        const arr = Array.isArray(list) ? list : list.orders || []
        const stillActive = old.filter(myO => {
          const real = arr.find(o => o.id === myO.id)
          // Ila ma-l9inahch = t-mse7 mn Admin -> 7iydo
          // Ila delivered / cancelled -> 7iydo
          // Ila ba9i kayn -> khellih
          return real && real.status !== 'delivered' && real.status !== 'cancelled'
        })
        if (stillActive.length !== old.length) {
          setMyOrders(stillActive)
          localStorage.setItem('jibaw_my_orders', JSON.stringify(stillActive))
          if (stillActive.length === 0) {
            localStorage.removeItem('jibaw_last_order_id')
            localStorage.removeItem('jibaw_last_branches')
          } else localStorage.setItem('jibaw_last_order_id', stillActive[0].id)
        }
      }).catch(() => {})
    }
  }, [])

  function saveCart(next) {
    setCart(next)
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
  }

  function removeItem(id) {
    const next = cart.filter(i => i.id !== id)
    saveCart(next)
  }

  function changeQty(id, delta) {
    const next = cart.map(i => {
      if (i.id !== id) return i
      const newQty = (i.qty || 1) + delta
      return { ...i, qty: newQty }
    }).filter(i => i.qty > 0)
    saveCart(next)
  }

  const total = cart.reduce((s, i) => s + (i.price * (i.qty || 1)), 0) + 10

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    setLoading(true)

    let cleanPhone = form.phone.replace(/[\s\-\.]/g, '')
    if (cleanPhone.startsWith('+212')) cleanPhone = '0' + cleanPhone.slice(4)
    if (cleanPhone.startsWith('212')) cleanPhone = '0' + cleanPhone.slice(3)

    if (!/^0[567]\d{8}$/.test(cleanPhone)) {
      setMsg('رقم الهاتف غير صحيح - خصو يبدا بـ 06 / 07 / 05 و يكون فيه 10 أرقام - مثال: 0612345678')
      setLoading(false)
      return
    }

    const itemsText = cart.map(i => `${i.name} x${i.qty || 1}`).join(', ')

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: cleanPhone,
          address: form.address,
          note: `Items: ${itemsText} | ${form.note}`,
          total: total,
          website: ''
        })
      })

      const text = await res.text()
      let data = {}
      try { data = text ? JSON.parse(text) : {} } catch { data = {} }

      if (!res.ok) {
        setMsg(data.error || 'حدث خطأ - حاول مرة أخرى')
        setLoading(false)
        return
      }

      if (!data.order?.id) {
        setMsg('تم تسجيل الطلب، لكن لم نجد المعرف - تحقق من لوحة التحكم')
        setLoading(false)
        return
      }

      const branches = [...new Set(cart.map(i => i.branch))]
      localStorage.setItem('jibaw_last_branches', JSON.stringify(branches))
      localStorage.setItem('jibaw_last_order_id', data.order.id)

      const oldOrders = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
      oldOrders.unshift({ id: data.order.id, total: total, date: new Date().toISOString() })
      localStorage.setItem('jibaw_my_orders', JSON.stringify(oldOrders.slice(0, 10)))

      localStorage.removeItem('jibaw_cart')
      window.dispatchEvent(new Event('cart-updated'))
      window.location.href = `/track/${data.order.id}`
    } catch (err) {
      setMsg('خطأ في الاتصال - حاول مرة أخرى: ' + err.message)
      setLoading(false)
    }
  }

  if (cart.length === 0) return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="bg-white rounded-2xl p-8 shadow text-center">
        <div className="text-5xl">🛒</div>
        <h2 className="text-xl font-black mt-2">سلة التسوق فارغة</h2>
        <a href="/" className="block mt-4 bg-jibaw text-white py-3 rounded-xl font-bold">ارجع للطلب</a>
      </div>

      {myOrders.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow">
          <h3 className="font-black text-lg">📦 طلباتي - تتبع طلبك</h3>
          <p className="text-sm text-gray-500">اضغط على أي طلب باش تشوف فين وصل</p>
          <div className="space-y-2 mt-3">
            {myOrders.map((o, idx) => (
              <a key={o.id} href={`/track/${o.id}`} className="flex justify-between items-center border rounded-xl p-3 hover:bg-orange-50">
                <div>
                  <div className="font-bold">طلب #{o.id.slice(0, 4)} {idx === 0 ? '• الأخير' : ''}</div>
                  <div className="text-xs text-gray-500">{new Date(o.date).toLocaleString('ar-MA')}</div>
                </div>
                <div className="text-left">
                  <div className="font-black">{o.total} درهم</div>
                  <div className="text-jibaw font-bold text-sm">تتبع ›</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow">
        <h2 className="text-2xl font-black">إتمام الطلب - بني ملال</h2>

        <div className="mt-4 space-y-3">
          {cart.map((item, idx) => (
            <div key={item.id || idx} className="flex justify-between items-center gap-3 border-b pb-3">
              <div className="flex-1">
                <div className="font-bold">{item.name}</div>
                <div className="text-sm text-gray-500">{item.price} درهم × {item.qty || 1}</div>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={() => changeQty(item.id, -1)} className="w-8 h-8 border rounded-lg font-black">−</button>
                <span className="font-bold w-5 text-center">{item.qty || 1}</span>
                <button type="button" onClick={() => changeQty(item.id, 1)} className="w-8 h-8 border rounded-lg font-black">+</button>
              </div>

              <b className="w-20 text-left">{item.price * (item.qty || 1)} درهم</b>

              <button type="button" onClick={() => removeItem(item.id)} className="text-red-500 font-bold text-xl px-1" title="حذف">
                ×
              </button>
            </div>
          ))}
          <div className="flex justify-between"><span>التوصيل - بني ملال</span><b>10 درهم</b></div>
          <div className="flex justify-between text-lg font-black"><span>المجموع</span><span className="text-jibaw">{total} درهم</span></div>
        </div>

        <form onSubmit={submit} className="space-y-3 mt-6">
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full p-3 border rounded-xl" />
          <input required type="tel" maxLength={10} inputMode="numeric" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })} placeholder="رقم الهاتف - 0612345678 *" className="w-full p-3 border rounded-xl" />
          <p className="text-xs text-gray-500 -mt-2">مثال: 0612345678 - max 5 طلبات في الساعة لكل رقم</p>
          <input value="بني ملال" disabled className="w-full p-3 border rounded-xl bg-gray-50" />
          <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان *" className="w-full p-3 border rounded-xl" />
          <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="ملاحظة (اختياري)" className="w-full p-3 border rounded-xl" />

          <div className="bg-orange-50 border-2 border-jibaw p-4 rounded-xl">
            <div className="font-bold">✅ الدفع عند الاستلام (نقداً)</div>
            <div className="text-sm text-gray-500">اضغط على اطلب، وسنتصل بك للتأكيد</div>
          </div>

          {msg && <p className="text-red-500 font-bold">{msg}</p>}
          <button disabled={loading} className="w-full bg-jibaw text-white py-4 rounded-xl font-black text-lg">
            {loading ? 'جارٍ الإرسال... ⏳' : 'اطلب الآن ›'}
          </button>
        </form>
      </div>

      {myOrders.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow">
          <h3 className="font-black text-lg">📦 طلباتي السابقة - تتبع طلبك</h3>
          <div className="space-y-2 mt-3">
            {myOrders.map((o, idx) => (
              <a key={o.id} href={`/track/${o.id}`} className="flex justify-between items-center border rounded-xl p-3 hover:bg-orange-50">
                <div>
                  <div className="font-bold">طلب #{o.id.slice(0, 4)} {idx === 0 ? '• الأخير' : ''}</div>
                  <div className="text-xs text-gray-500">{new Date(o.date).toLocaleString('ar-MA')}</div>
                </div>
                <div className="text-left">
                  <div className="font-black">{o.total} درهم</div>
                  <div className="text-jibaw font-bold text-sm">تتبع ›</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}