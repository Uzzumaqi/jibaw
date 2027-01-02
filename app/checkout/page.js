'use client'
import { useState, useEffect } from 'react'
import { getJibawStatus } from '../horaires'

const STATUS_LABELS = { new: 'وصلنا طلبك', preparing: 'كيتوجد دابا', delivering: 'ف الطريق ليك' }
const PATHS = {
  cart: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
  package: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12',
  alert: 'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
  x: 'M18 6 6 18M6 6l12 12',
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  check: 'M20 6 9 17l-5-5',
  cash: 'M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
  home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
  note: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z',
  trash: 'M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6',
  arrow: 'M19 12H5M11 18l-6-6 6-6',
}
const Icon = ({ n, s = 20, w = 2, className = '' }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={`block shrink-0 ${className}`}><path d={PATHS[n]} /></svg>
)
const Field = ({ icon, ...props }) => (
  <div className="relative">
    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#FF6B00]"><Icon n={icon} s={19} /></span>
    <input {...props} className="w-full p-3 pr-11 border border-orange-200 rounded-xl box-border outline-none focus:ring-2 focus:ring-[#FF6B00] font-bold placeholder:font-bold placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-500" />
  </div>
)

export default function Checkout() {
  const [cart, setCart] = useState([])
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [msg, setMsg] = useState(''), [loading, setLoading] = useState(false)
  const [myOrders, setMyOrders] = useState([]), [orderStatus, setOrderStatus] = useState({})
  const [addressMode, setAddressMode] = useState('address')
  const [location, setLocation] = useState(null), [locating, setLocating] = useState(false), [locMsg, setLocMsg] = useState('')
  const [isOpen, setIsOpen] = useState(true)

  useEffect(() => {
    const update = () => setIsOpen(getJibawStatus().isOpen)
    update(); const t = setInterval(update, 60000); return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_cart')
    if (saved) setCart(JSON.parse(saved))
    const old = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
    setMyOrders(old)
    if (old.length > 0) {
      fetch('/api/orders').then(r => r.json()).then(list => {
        const arr = Array.isArray(list) ? list : list.orders || []
        const statusMap = {}; arr.forEach(o => { statusMap[o.id] = o.status })
        setOrderStatus(statusMap)
        const stillActive = old.filter(myO => {
          const real = arr.find(o => o.id === myO.id)
          return real && real.status !== 'delivered' && real.status !== 'cancelled'
        })
        if (stillActive.length !== old.length) {
          setMyOrders(stillActive)
          localStorage.setItem('jibaw_my_orders', JSON.stringify(stillActive))
          if (stillActive.length === 0) {
            localStorage.removeItem('jibaw_last_order_id'); localStorage.removeItem('jibaw_last_branches')
          } else localStorage.setItem('jibaw_last_order_id', stillActive[0].id)
        }
      }).catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (window.location.hash !== '#my-orders' || !myOrders.length) return
    const timers = [100, 500, 1000].map(delay => setTimeout(() => {
      const el = document.getElementById('my-orders'); if (!el) return
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' })
    }, delay))
    return () => timers.forEach(clearTimeout)
  }, [myOrders.length, cart.length])

  const saveCart = next => { setCart(next); localStorage.setItem('jibaw_cart', JSON.stringify(next)); window.dispatchEvent(new Event('cart-updated')) }
  const removeItem = id => saveCart(cart.filter(i => i.id !== id))
  const changeQty = (id, d) => saveCart(cart.map(i => i.id === id ? { ...i, qty: (i.qty || 1) + d } : i).filter(i => i.qty > 0))

  function getLocation() {
    setLocMsg('')
    if (!navigator.geolocation) { setLocMsg('خدمة تحديد الموقع غير متوفرة على هذا الجهاز، يرجى كتابة العنوان يدوياً'); setAddressMode('address'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) }); setLocating(false) },
      () => { setLocating(false); setLocMsg('تعذّر تحديد موقعك، يرجى السماح بالوصول إلى الموقع أو كتابة العنوان يدوياً') },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 })
  }

  const subtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0)
  const total = subtotal + 10

  const submit = async e => {
    e.preventDefault(); setMsg(''); setLoading(true)
    let cleanPhone = form.phone.replace(/[\s\-\.]/g, '')
    if (cleanPhone.startsWith('+212')) cleanPhone = '0' + cleanPhone.slice(4)
    if (cleanPhone.startsWith('212')) cleanPhone = '0' + cleanPhone.slice(3)
    if (!/^0[567]\d{8}$/.test(cleanPhone)) { setMsg('رقم الهاتف غير صحيح - مثال: 0612345678'); setLoading(false); return }
    if (!form.name.trim()) { setMsg('يرجى كتابة الاسم الكامل'); setLoading(false); return }
    if (addressMode === 'address' && !form.address.trim()) { setMsg('يرجى كتابة الحي / العنوان'); setLoading(false); return }
    if (addressMode === 'gps' && !location) { setMsg('يرجى إرسال موقعك أولاً، أو اختيار كتابة العنوان'); setLoading(false); return }
    const itemsText = cart.map(i => `${i.name} x${i.qty || 1}`).join(', ')
    const mapsLink = location ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : ''
    const finalAddress = addressMode === 'gps' ? `الموقع الجغرافي${form.address.trim() ? ' - ' + form.address.trim() : ''}` : form.address.trim()
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, phone: cleanPhone, address: finalAddress,
          note: `الطلب: ${itemsText}${form.note.trim() ? ` | ملاحظة: ${form.note.trim()}` : ''}${mapsLink ? ` | Localisation: ${mapsLink}` : ''}`,
          total, website: '',
          items: cart.map(i => ({ id: i.item_id || i.id, name: i.name, branch: i.branch, image_url: i.image_url || '', qty: i.qty || 1 })),
        }) })
      const text = await res.text(); let data = {}
      try { data = text ? JSON.parse(text) : {} } catch { data = {} }
      if (!res.ok) { setMsg(data.error || 'حدث خطأ - حاول مرة أخرى'); setLoading(false); return }
      if (!data.order?.id) { setMsg('تم تسجيل الطلب، لكن لم نجد المعرف - تحقق من لوحة التحكم'); setLoading(false); return }
      localStorage.setItem('jibaw_last_branches', JSON.stringify([...new Set(cart.map(i => i.branch))]))
      localStorage.setItem('jibaw_last_order_id', data.order.id)
      const oldOrders = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
      oldOrders.unshift({ id: data.order.id, total, date: new Date().toISOString() })
      localStorage.setItem('jibaw_my_orders', JSON.stringify(oldOrders.slice(0, 10)))
      localStorage.removeItem('jibaw_cart'); window.dispatchEvent(new Event('cart-updated'))
      window.location.href = `/track/${data.order.id}`
    } catch (err) { setMsg('خطأ في الاتصال - حاول مرة أخرى: ' + err.message); setLoading(false) }
  }

  const errorToast = msg && (
    <div className="fixed top-3 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[100] bg-red-500 text-white rounded-2xl px-4 py-3.5 shadow-2xl flex items-start gap-3">
      <Icon n="alert" s={22} className="mt-0.5" />
      <p className="flex-1 font-black text-sm leading-snug break-words">{msg}</p>
      <button type="button" onClick={() => setMsg('')} className="shrink-0 w-7 h-7 rounded-full bg-white/20 grid place-items-center cursor-pointer"><Icon n="x" s={14} w={3} /></button>
    </div>)

  const myOrdersBox = (
    <div id="my-orders" className="bg-white rounded-[24px] p-5 shadow-sm border border-orange-100 scroll-mt-24">
      <h3 className="font-black text-lg flex items-center gap-2.5">
        <span className="w-10 h-10 bg-[#FFF1E0] text-[#FF6B00] rounded-full grid place-items-center"><Icon n="package" s={20} /></span>
        طلباتي - تتبّع طلبك
      </h3>
      <p className="text-sm text-gray-500 font-bold mt-1">اضغط على أي طلب لمعرفة حالته</p>
      <div className="space-y-2 mt-3">
        {myOrders.map((o, idx) => (
          <a key={o.id} href={`/track/${o.id}`} className="flex justify-between items-center gap-3 border border-orange-100 rounded-2xl p-3.5 hover:bg-orange-50">
            <div className="min-w-0">
              <div className="font-black">طلب #{o.id.slice(0, 4)} {idx === 0 ? '• الأحدث' : ''}</div>
              <div className="text-xs text-gray-500 font-bold">{new Date(o.date).toLocaleString('ar-MA')}</div>
              {orderStatus[o.id] && <div className="text-xs font-black text-green-600 mt-0.5">{STATUS_LABELS[orderStatus[o.id]] || 'طلبك خدام'}</div>}
            </div>
            <div className="text-left shrink-0">
              <div className="font-black">{o.total} درهم</div>
              <div className="text-[#FF6B00] font-black text-sm flex items-center gap-1 justify-end">تتبّع <Icon n="arrow" s={13} w={3} /></div>
            </div>
          </a>))}
      </div>
    </div>)

  if (cart.length === 0) return (
    <div className="max-w-md mx-auto space-y-4">
      {errorToast}
      <div className="bg-white rounded-[24px] p-8 shadow-sm border border-orange-100 text-center">
        <span className="mx-auto w-20 h-20 bg-[#FFF1E0] text-[#FF6B00] rounded-full grid place-items-center"><Icon n="cart" s={36} w={1.8} /></span>
        <h2 className="text-xl font-black mt-4">سلة التسوق فارغة</h2>
        <p className="text-gray-500 font-bold text-sm mt-1">زيد شي حاجة و رجع هنا باش تكمل الطلب</p>
        <a href="/" className="mt-5 bg-[linear-gradient(135deg,#FF8A00,#FF5A00)] text-white py-3.5 rounded-xl font-black flex items-center justify-center gap-2 shadow">العودة إلى الطلب <Icon n="arrow" s={16} w={2.5} /></a>
      </div>
      {myOrders.length > 0 && myOrdersBox}
    </div>)

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {errorToast}
      <div className="bg-white rounded-[24px] p-5 md:p-8 shadow-sm border border-orange-100">
        <h2 className="text-2xl font-black flex items-center gap-2.5">
          <span className="w-11 h-11 bg-[#FFF1E0] text-[#FF6B00] rounded-full grid place-items-center"><Icon n="cart" s={22} /></span>
          إتمام الطلب <span className="text-[#FF6B00]">- بني ملال</span>
        </h2>

        {!isOpen && (
          <div className="mt-4 bg-[#FFF7ED] border border-orange-200 rounded-2xl p-4 flex gap-3">
            <span className="w-10 h-10 shrink-0 bg-white text-[#14213D] rounded-full grid place-items-center shadow-sm"><Icon n="moon" s={20} /></span>
            <div>
              <p className="font-black">حنا مسدودين دابا، كنفتحو مع 09:00</p>
              <p className="text-sm font-bold text-gray-600 mt-0.5">تقدر تكمل الطلب ديالك دابا، وغادي نعيطو ليك ملي نفتحو باش نأكدوه.</p>
            </div>
          </div>)}

        <div className="mt-5 space-y-2.5">
          {cart.map((item, idx) => (
            <div key={item.id || idx} className="flex items-center gap-3 bg-[#FFF8F0] border border-orange-100 rounded-[20px] p-2.5">
              {item.image_url
                ? <img src={item.image_url} alt={item.name} className="w-16 h-16 rounded-2xl object-cover shrink-0" />
                : <div className="w-16 h-16 rounded-2xl bg-[#FFE4C7] text-[#FF6B00] flex items-center justify-center shrink-0"><Icon n="package" s={28} w={1.8} /></div>}
              <div className="flex-1 min-w-0">
                <div className="font-black text-[15px] leading-tight line-clamp-2">{item.name}</div>
                <div className="text-[13px] text-gray-500 font-bold mt-0.5">{item.price} درهم</div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center bg-white border border-orange-200 rounded-full overflow-hidden">
                    <button type="button" onClick={() => changeQty(item.id, -1)} className="w-9 h-9 grid place-items-center cursor-pointer active:bg-orange-50 text-[#14213D]"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="block"><path d="M5 12h14" /></svg></button>
                    <span className="font-black w-6 text-center text-sm leading-none">{item.qty || 1}</span>
                    <button type="button" onClick={() => changeQty(item.id, 1)} className="w-9 h-9 grid place-items-center cursor-pointer active:bg-orange-50 text-[#14213D]"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="block"><path d="M12 5v14" /><path d="M5 12h14" /></svg></button>
                  </div>
                  <button type="button" onClick={() => removeItem(item.id)} className="flex items-center gap-1.5 h-9 px-3.5 bg-red-50 border border-red-100 text-red-600 rounded-full font-black text-xs cursor-pointer active:scale-95 transition"><Icon n="trash" s={15} w={2.2} /> مسح</button>
                </div>
              </div>
              <b className="shrink-0 text-[#FF6B00] font-black">{item.price * (item.qty || 1)} <span className="text-xs">درهم</span></b>
            </div>))}

          <div className="bg-orange-50 border border-orange-100 rounded-[20px] p-4 space-y-1.5">
            <div className="flex justify-between font-bold text-gray-600"><span>المجموع الفرعي</span><b>{subtotal} درهم</b></div>
            <div className="flex justify-between font-bold text-gray-600">
              <span className="flex items-center gap-2"><span className="text-[#FF6B00]"><Icon n="truck" s={19} /></span> رسوم التوصيل - بني ملال</span><b>10 درهم</b>
            </div>
            <div className="flex justify-between text-lg font-black border-t border-orange-200 pt-2"><span>المجموع</span><span className="text-[#FF6B00]">{total} درهم</span></div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3 mt-6">
          <h3 className="font-black text-lg flex items-center gap-2.5">
            <span className="w-10 h-10 bg-[#FFF1E0] text-[#FF6B00] rounded-full grid place-items-center"><Icon n="truck" s={20} /></span>
            معلومات التوصيل
          </h3>
          <Field icon="user" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" />
          <Field icon="phone" type="tel" maxLength={10} inputMode="numeric" dir="ltr" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })} placeholder="0612345678 *" />
          <Field icon="pin" value="بني ملال" disabled />

          <div>
            <p className="font-black text-sm mb-2">عنوان التوصيل</p>
            <div className="grid grid-cols-2 gap-2 bg-orange-50 border border-orange-100 p-1.5 rounded-2xl">
              <button type="button" onClick={() => setAddressMode('address')} className={`py-2.5 rounded-xl font-black text-sm cursor-pointer flex items-center justify-center gap-2 ${addressMode === 'address' ? 'bg-[#FF6B00] text-white shadow' : 'bg-white text-gray-600'}`}><Icon n="home" s={18} /> كتابة العنوان</button>
              <button type="button" onClick={() => setAddressMode('gps')} className={`py-2.5 rounded-xl font-black text-sm cursor-pointer flex items-center justify-center gap-2 ${addressMode === 'gps' ? 'bg-[#FF6B00] text-white shadow' : 'bg-white text-gray-600'}`}><Icon n="pin" s={18} /> إرسال موقعي</button>
            </div>
          </div>

          {addressMode === 'address' ? (
            <Field icon="home" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان *" />
          ) : (
            <div className="space-y-2">
              {!location ? (
                <button type="button" onClick={getLocation} disabled={locating} className="w-full py-3.5 rounded-xl font-black bg-[#14213D] text-white cursor-pointer flex items-center justify-center gap-2">
                  <Icon n="pin" s={20} /> {locating ? 'جارٍ تحديد موقعك...' : 'إرسال موقعي الحالي'}
                </button>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3.5">
                  <div className="flex justify-between items-center gap-2">
                    <b className="text-green-700 flex items-center gap-2">
                      <span className="w-7 h-7 bg-green-600 text-white rounded-full grid place-items-center"><Icon n="check" s={15} w={3} /></span>
                      تم استلام موقعك بنجاح
                    </b>
                    <button type="button" onClick={() => setLocation(null)} className="text-red-500 font-black text-sm cursor-pointer flex items-center gap-1">حذف <Icon n="x" s={13} w={3} /></button>
                  </div>
                  <p className="text-xs text-gray-500 font-bold mt-1.5">دقة الموقع: حوالي {location.accuracy} متر</p>
                  <a href={`https://www.google.com/maps?q=${location.lat},${location.lng}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-2 bg-green-600 text-white px-4 py-2 rounded-full font-black text-sm"><Icon n="pin" s={16} /> عرض الموقع على الخريطة</a>
                </div>)}
              {locMsg && <p className="text-red-500 font-bold text-sm flex items-center gap-1.5"><Icon n="alert" s={16} /> {locMsg}</p>}
              <Field icon="note" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="تفاصيل إضافية: الطابق، لون الباب، علامة قريبة... (اختياري)" />
            </div>)}

          <Field icon="note" maxLength={100} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="ملاحظة (اختياري)" />

          <div className="bg-orange-50 border-2 border-orange-200 p-4 rounded-2xl flex gap-3">
            <span className="w-11 h-11 shrink-0 bg-white text-[#FF6B00] rounded-full grid place-items-center shadow-sm"><Icon n="cash" s={22} /></span>
            <div>
              <div className="font-black">الدفع عند الاستلام (نقداً)</div>
              <div className="text-sm text-gray-500 font-bold">{isOpen ? 'برك على «اطلب دابا»، وغادي نعيطو ليك باش نأكدو الطلب' : 'برك على «اطلب دابا»، وغادي نعيطو ليك ملي نفتحو مع 09:00'}</div>
            </div>
          </div>

          <button disabled={loading} className="w-full bg-[linear-gradient(135deg,#FF8A00,#FF5A00)] text-white py-4 rounded-xl font-black text-lg cursor-pointer shadow active:scale-[0.99] transition flex items-center justify-center gap-2">
            {loading
              ? <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" className="block animate-spin"><path d="M21 12a9 9 0 1 1-6.2-8.56" /></svg> كانصيفطو...</>
              : <>{isOpen ? `اطلب دابا - ${total} درهم` : 'اطلب دابا - غادي نعيطو ليك مع 09:00'} <Icon n="arrow" s={18} w={2.5} /></>}
          </button>
        </form>
      </div>
      {myOrders.length > 0 && myOrdersBox}
    </div>
  )
}