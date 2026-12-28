'use client'
import { useState, useEffect } from 'react'
import { getJibawStatus } from '../horaires'

const MAP_ICON = 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/map.png'
const STATUS_LABELS = { new: 'وصلنا طلبك', preparing: 'كيتوجد دابا', delivering: 'ف الطريق ليك 🛵' }

export default function Checkout() {
  const [cart, setCart] = useState([])
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [myOrders, setMyOrders] = useState([])
  const [orderStatus, setOrderStatus] = useState({})
  const [addressMode, setAddressMode] = useState('address')
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const [isOpen, setIsOpen] = useState(true)

  useEffect(() => {
    const update = () => setIsOpen(getJibawStatus().isOpen)
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
    const old = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
    setMyOrders(old)
    if (old.length > 0) {
      fetch('/api/orders').then(r => r.json()).then(list => {
        const arr = Array.isArray(list) ? list : list.orders || []
        const statusMap = {}
        arr.forEach(o => { statusMap[o.id] = o.status })
        setOrderStatus(statusMap)
        const stillActive = old.filter(myO => {
          const real = arr.find(o => o.id === myO.id)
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

  useEffect(() => {
    if (window.location.hash !== '#my-orders') return
    if (!myOrders.length) return
    const timers = [100, 500, 1000].map(delay =>
      setTimeout(() => {
        const el = document.getElementById('my-orders')
        if (!el) return
        const y = el.getBoundingClientRect().top + window.scrollY - 90
        window.scrollTo({ top: y, behavior: 'smooth' })
      }, delay)
    )
    return () => timers.forEach(clearTimeout)
  }, [myOrders.length, cart.length])

  function saveCart(next) {
    setCart(next)
    localStorage.setItem('jibaw_cart', JSON.stringify(next))
    window.dispatchEvent(new Event('cart-updated'))
  }

  function removeItem(id) {
    saveCart(cart.filter(i => i.id !== id))
  }

  function changeQty(id, delta) {
    const next = cart.map(i => i.id === id ? { ...i, qty: (i.qty || 1) + delta } : i).filter(i => i.qty > 0)
    saveCart(next)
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

  const subtotal = cart.reduce((s, i) => s + (i.price * (i.qty || 1)), 0)
  const total = subtotal + 10

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    setLoading(true)
    let cleanPhone = form.phone.replace(/[\s\-\.]/g, '')
    if (cleanPhone.startsWith('+212')) cleanPhone = '0' + cleanPhone.slice(4)
    if (cleanPhone.startsWith('212')) cleanPhone = '0' + cleanPhone.slice(3)
    if (!/^0[567]\d{8}$/.test(cleanPhone)) {
      setMsg('رقم الهاتف غير صحيح - مثال: 0612345678')
      setLoading(false)
      return
    }
    if (!form.name.trim()) { setMsg('يرجى كتابة الاسم الكامل'); setLoading(false); return }
    if (addressMode === 'address' && !form.address.trim()) {
      setMsg('يرجى كتابة الحي / العنوان')
      setLoading(false)
      return
    }
    if (addressMode === 'gps' && !location) {
      setMsg('يرجى إرسال موقعك أولاً، أو اختيار كتابة العنوان')
      setLoading(false)
      return
    }
    const itemsText = cart.map(i => `${i.name} x${i.qty || 1}`).join(', ')
    const mapsLink = location ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : ''
    const finalAddress = addressMode === 'gps'
      ? `الموقع الجغرافي${form.address.trim() ? ' - ' + form.address.trim() : ''}`
      : form.address.trim()
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: cleanPhone,
          address: finalAddress,
          note: `🛒 الطلب: ${itemsText}${form.note.trim() ? ` | ملاحظة: ${form.note.trim()}` : ''}${mapsLink ? ` | 📍 Localisation: ${mapsLink}` : ''}`,
          total: total,
          website: '',
          items: cart.map(i => ({
            id: i.item_id || i.id,
            name: i.name,
            branch: i.branch,
            image_url: i.image_url || '',
            qty: i.qty || 1,
          }))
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

  const errorToast = msg && (
    <div className="fixed top-3 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[100] bg-red-500 text-white rounded-2xl px-4 py-3.5 shadow-2xl flex items-start gap-3">
      <span className="text-xl shrink-0">⚠️</span>
      <p className="flex-1 font-black text-sm leading-snug break-words">{msg}</p>
      <button type="button" onClick={() => setMsg('')} className="shrink-0 w-7 h-7 rounded-full bg-white/20 font-black cursor-pointer">✕</button>
    </div>
  )

  const myOrdersBox = (
    <div id="my-orders" className="bg-white rounded-[24px] p-5 shadow-sm border border-orange-100 scroll-mt-24">
      <h3 className="font-black text-lg">📦 طلباتي - تتبّع طلبك</h3>
      <p className="text-sm text-gray-500 font-bold">اضغط على أي طلب لمعرفة حالته</p>
      <div className="space-y-2 mt-3">
        {myOrders.map((o, idx) => (
          <a key={o.id} href={`/track/${o.id}`} className="flex justify-between items-center gap-3 border border-orange-100 rounded-2xl p-3.5 hover:bg-orange-50">
            <div className="min-w-0">
              <div className="font-black">طلب #{o.id.slice(0, 4)} {idx === 0 ? '• الأحدث' : ''}</div>
              <div className="text-xs text-gray-500 font-bold">{new Date(o.date).toLocaleString('ar-MA')}</div>
              {orderStatus[o.id] && (
                <div className="text-xs font-black text-green-600 mt-0.5">
                  {STATUS_LABELS[orderStatus[o.id]] || 'طلبك خدام'}
                </div>
              )}
            </div>
            <div className="text-left shrink-0">
              <div className="font-black">{o.total} درهم</div>
              <div className="text-jibaw font-black text-sm">تتبّع ›</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )

  if (cart.length === 0) return (
    <div className="max-w-md mx-auto space-y-4">
      {errorToast}
      <div className="bg-white rounded-[24px] p-8 shadow-sm border border-orange-100 text-center">
        <div className="text-5xl">🛒</div>
        <h2 className="text-xl font-black mt-2">سلة التسوق فارغة</h2>
        <p className="text-gray-500 font-bold text-sm mt-1">زيد شي حاجة و رجع هنا باش تكمل الطلب</p>
        <a href="/" className="block mt-4 bg-[#F97316] text-white py-3.5 rounded-xl font-black">العودة إلى الطلب</a>
      </div>
      {myOrders.length > 0 && myOrdersBox}
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {errorToast}
      <div className="bg-white rounded-[24px] p-5 md:p-8 shadow-sm border border-orange-100">
        <h2 className="text-2xl font-black">إتمام الطلب <span className="text-[#FF6B00]">- بني ملال</span></h2>

        {!isOpen && (
          <div className="mt-4 bg-[#FFF7ED] border border-orange-200 rounded-2xl p-4">
            <p className="font-black">🌙 حنا مسدودين دابا، كنفتحو مع 09:00</p>
            <p className="text-sm font-bold text-gray-600 mt-1">
              تقدر تكمل الطلب ديالك دابا، وغادي نعيطو ليك ملي نفتحو باش نأكدوه.
            </p>
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          {cart.map((item, idx) => (
            <div key={item.id || idx} className="flex items-center gap-3 bg-[#FFF8F0] border border-orange-100 rounded-[20px] p-2.5">
              {item.image_url
                ? <img src={item.image_url} alt={item.name} className="w-16 h-16 rounded-2xl object-cover shrink-0" />
                : <div className="w-16 h-16 rounded-2xl bg-[#FFE4C7] flex items-center justify-center text-3xl shrink-0">📦</div>}
              <div className="flex-1 min-w-0">
                <div className="font-black text-[15px] leading-tight line-clamp-2">{item.name}</div>
                <div className="text-[13px] text-gray-500 font-bold mt-0.5">{item.price} درهم</div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center bg-white border border-orange-200 rounded-full overflow-hidden">
                    <button type="button" onClick={() => changeQty(item.id, -1)} className="w-9 h-9 grid place-items-center cursor-pointer active:bg-orange-50">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="3" strokeLinecap="round" className="block"><path d="M5 12h14" /></svg>
                    </button>
                    <span className="font-black w-6 text-center text-sm leading-none">{item.qty || 1}</span>
                    <button type="button" onClick={() => changeQty(item.id, 1)} className="w-9 h-9 grid place-items-center cursor-pointer active:bg-orange-50">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="3" strokeLinecap="round" className="block"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                    </button>
                  </div>
                  <button type="button" onClick={() => removeItem(item.id)} className="flex items-center gap-1.5 h-9 px-3.5 bg-red-50 border border-red-100 text-red-600 rounded-full font-black text-xs cursor-pointer active:scale-95 active:bg-red-100 transition">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M3 6h18" /><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>
                    مسح
                  </button>
                </div>
              </div>
              <b className="shrink-0 text-[#FF6B00] font-black">{item.price * (item.qty || 1)} <span className="text-xs">درهم</span></b>
            </div>
          ))}

          <div className="bg-orange-50 border border-orange-100 rounded-[20px] p-4 space-y-1.5">
            <div className="flex justify-between font-bold text-gray-600"><span>المجموع الفرعي</span><b>{subtotal} درهم</b></div>
            <div className="flex justify-between font-bold text-gray-600"><span>🛵 رسوم التوصيل - بني ملال</span><b>10 درهم</b></div>
            <div className="flex justify-between text-lg font-black border-t border-orange-200 pt-2"><span>المجموع</span><span className="text-[#FF6B00]">{total} درهم</span></div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3 mt-6">
          <h3 className="font-black text-lg">معلومات التوصيل</h3>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
          <input type="tel" maxLength={10} inputMode="numeric" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })} placeholder="رقم الهاتف - 0612345678 *" className="w-full p-3 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00]" />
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

          <div className="bg-orange-50 border-2 border-jibaw p-4 rounded-2xl">
            <div className="font-black">الدفع عند الاستلام (نقداً)</div>
            <div className="text-sm text-gray-500 font-bold">
              {isOpen
                ? 'برك على «اطلب دابا»، وغادي نعيطو ليك باش نأكدو الطلب'
                : 'برك على «اطلب دابا»، وغادي نعيطو ليك ملي نفتحو مع 09:00'}
            </div>
          </div>

          <button disabled={loading} className="w-full bg-[#F97316] text-white py-4 rounded-xl font-black text-lg cursor-pointer shadow-sm active:scale-[0.99] transition">
            {loading ? 'كانصيفطو... ⏳' : isOpen ? `اطلب دابا - ${total} درهم ›` : 'اطلب دابا - غادي نعيطو ليك مع 09:00 ›'}
          </button>
        </form>
      </div>

      {myOrders.length > 0 && myOrdersBox}
    </div>
  )
}