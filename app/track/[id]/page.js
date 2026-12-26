'use client'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getJibawStatus } from '../../horaires'

function cleanNote(note) {
  if (!note) return ''
  return note
    .replace(/^Items:\s*/i, '🛒 الطلب: ')
    .replace(/ \| 📍 Localisation: https?:\/\/\S+/g, '')
    .replace(/ \| 🎙️ Vocal: https?:\/\/\S+/g, ' | 🎙️ صوت')
    .replace(/ \| 📷 Photo: https?:\/\/\S+/g, ' | 📷 صورة')
    .replace(/\s*\|\s*$/, '')
    .trim()
}

export default function Track() {
  const params = useParams()
  const id = params?.id || ''
  const [status, setStatus] = useState('new')
  const [isMakla, setIsMakla] = useState(true)
  const [orderNote, setOrderNote] = useState('')
  const [orderTotal, setOrderTotal] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [isCancelled, setIsCancelled] = useState(false)
  const [isOpen, setIsOpen] = useState(true)

  useEffect(() => {
    const update = () => setIsOpen(getJibawStatus().isOpen)
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('jibaw_last_branches')
    if (saved) {
      const branches = JSON.parse(saved)
      setIsMakla(branches.includes('makla'))
    }
    if (!id) return

    function load() {
      fetch('/api/orders').then(r => r.json()).then(list => {
        const arr = Array.isArray(list) ? list : list.orders || []
        const found = arr.find(o => o.id === id)
        if (!found) {
          setNotFound(true)
          const old = JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]')
          const next = old.filter(o => o.id !== id)
          localStorage.setItem('jibaw_my_orders', JSON.stringify(next))
          if (localStorage.getItem('jibaw_last_order_id') === id) {
            localStorage.removeItem('jibaw_last_order_id')
            localStorage.removeItem('jibaw_last_branches')
          }
          return
        }
        if (found.status === 'cancelled') {
          setIsCancelled(true)
          return
        }
        if (found?.status) setStatus(found.status)
        if (found?.note) setOrderNote(cleanNote(found.note))
        if (found?.total != null) setOrderTotal(found.total)
      }).catch(() => {})
    }

    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [id])

  if (notFound) return (
    <div className="max-w-xl mx-auto bg-white rounded-[24px] p-8 shadow-sm border border-orange-100 text-center">
      <div className="text-6xl">🗑️</div>
      <h2 className="text-2xl font-black mt-3">هاد الطلب تم حذفه</h2>
      <p className="text-gray-500 font-bold mt-2">الطلب رقم #JIB-{id.slice(0, 4)} تم حذفه من طرف الإدارة، ولا يمكن تتبعه.</p>
      <p className="text-sm text-gray-500 font-bold mt-1">إلا كان هادا خطأ، عيط لينا ف الواتساب.</p>
      <a href="/" className="block mt-6 bg-[#F97316] text-white py-3.5 rounded-xl font-black">اطلب من جديد ›</a>
      <a href="https://wa.me/212753731209" className="block mt-3 text-green-600 font-black">واتساب - تواصل معانا</a>
    </div>
  )

  if (isCancelled) return (
    <div className="max-w-xl mx-auto bg-white rounded-[24px] p-8 shadow-sm border border-orange-100 text-center">
      <div className="text-6xl">❌</div>
      <h2 className="text-2xl font-black mt-3">هاد الطلب تم إلغاؤه</h2>
      <p className="text-gray-500 font-bold mt-2">الطلب رقم #JIB-{id.slice(0, 4)} تم إلغاؤه.</p>
      <a href="/" className="block mt-6 bg-[#F97316] text-white py-3.5 rounded-xl font-black">اطلب من جديد ›</a>
    </div>
  )

  const closedWaiting = !isOpen && status === 'new'
  const isPreparing = status === 'preparing' || status === 'delivering' || status === 'delivered'
  const isDelivering = status === 'delivering' || status === 'delivered'
  const isDelivered = status === 'delivered'

  const steps = [
    { icon: '📋', t: closedWaiting ? 'وصلنا طلبك' : 'تم تأكيد الطلب', sub: closedWaiting ? 'غادي نعيطو ليك مع 09:00' : 'غادي نعيطو ليك للتأكيد', done: true, current: status === 'new' },
    ...(isMakla ? [{ icon: '👨‍🍳', t: 'كيتوجد دابا', sub: 'ف المطعم', done: isPreparing, current: status === 'preparing' }] : []),
    { icon: '🛵', t: 'السائق في الطريق', sub: 'قريب يوصلك', done: isDelivering, current: status === 'delivering' },
    { icon: '🎉', t: 'تم التوصيل', sub: 'بالصحة و الهنا', done: isDelivered, current: isDelivered },
  ]

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="relative overflow-hidden rounded-[24px] border border-orange-200 bg-[linear-gradient(160deg,#FFE4C7_0%,#FFF1E0_50%,#FFFFFF_100%)] p-6 text-center shadow-sm">
        <span className="absolute -top-14 -left-14 w-44 h-44 rounded-full bg-[#FF6B00]/10 pointer-events-none" />
        <div className="relative">
          {closedWaiting
            ? <div className="text-6xl">🌙</div>
            : <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping-bag.png" alt="Jibaw" className="h-16 w-auto object-contain m-auto" />}
          <h2 className="text-2xl font-black mt-2">
            {closedWaiting ? 'وصلنا طلبك، وحنا مسدودين دابا' : isDelivered ? 'توصل طلبك! بالصحة 🎉' : 'وصلنا طلبك! شكراً ليك'}
          </h2>
          <p className="text-gray-600 font-bold mt-1">
            {closedWaiting
              ? `طلب رقم #JIB-${id.slice(0, 4)} - غادي نعيطو ليك ملي نفتحو مع 09:00`
              : isDelivered
                ? `طلب رقم #JIB-${id.slice(0, 4)} - شكراً على ثقتك ف Jibaw`
                : `طلب رقم #JIB-${id.slice(0, 4)} - غادي يوصلك في 25-30 دقيقة`}
          </p>
          {orderTotal != null && (
            <span className="inline-block mt-3 bg-white border border-orange-200 rounded-full px-4 py-1.5 font-black text-[#FF6B00] shadow-sm">
              المجموع: {orderTotal} درهم
            </span>
          )}
        </div>
      </div>

      {closedWaiting && (
        <div className="bg-[#FFF7ED] border border-orange-200 rounded-[24px] p-4 text-center">
          <p className="font-black">🕘 كنفتحو مع 09:00</p>
          <p className="text-sm font-bold text-gray-600 mt-1">خلي التيليفون حداك، غادي نعيطو ليك للتأكيد قبل ما نبداو الطلب ديالك.</p>
        </div>
      )}

      {orderNote && (
        <div className="bg-white border border-orange-100 rounded-[24px] p-4 shadow-sm">
          <b className="text-sm text-gray-500">شنو طلبتي:</b>
          <p className={`font-black break-words mt-1 ${expanded ? '' : 'line-clamp-2'}`}>{orderNote}</p>
          {orderNote.length > 60 && (
            <button type="button" onClick={() => setExpanded(!expanded)} className="text-[#FF6B00] text-xs font-black mt-1 cursor-pointer">
              {expanded ? '▲ أقل' : '▼ المزيد'}
            </button>
          )}
        </div>
      )}

      {!closedWaiting && (
        <div className="h-44 bg-green-100 rounded-[24px] relative flex items-center justify-center overflow-hidden border border-orange-100">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/map.png" alt="Beni Mellal" className="absolute inset-0 w-full h-full object-cover opacity-70" />
          <div className="relative bg-white px-4 py-2 rounded-full shadow font-black text-sm">
            {isDelivered ? '✅ تم التوصيل' : isDelivering ? '🛵 السائق في الطريق إليك' : '📦 كانوجدو الطلب ديالك'}
          </div>
        </div>
      )}

      <div className="bg-white border border-orange-100 rounded-[24px] p-5 shadow-sm">
        <h3 className="font-black text-lg mb-4">فين وصل طلبك؟</h3>
        <div>
          {steps.map((s, i) => (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className={`w-11 h-11 shrink-0 rounded-full grid place-items-center text-lg border-2 ${s.done ? 'bg-green-500 border-green-500 text-white' : 'bg-gray-50 border-gray-200 grayscale opacity-60'} ${s.current && !isDelivered ? 'ring-4 ring-green-100' : ''}`}>
                  {s.done && !s.current ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M20 6L9 17l-5-5" /></svg>
                  ) : s.icon}
                </span>
                {i < steps.length - 1 && (
                  <span className={`w-1 flex-1 min-h-6 rounded-full my-1 ${steps[i + 1].done ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
              <div className="pb-5 min-w-0">
                <div className={`font-black leading-tight ${s.done ? 'text-[#14213D]' : 'text-gray-400'}`}>{s.t}</div>
                <div className="text-[13px] font-bold text-gray-500 mt-0.5">{s.current && !isDelivered ? 'دابا...' : s.done ? s.sub : 'قريباً'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <a href="https://wa.me/212753731209" className="bg-green-500 text-white text-center py-3.5 rounded-2xl font-black shadow-sm">واتساب 💬</a>
        <a href="tel:0753731209" className="bg-[#F97316] text-white text-center py-3.5 rounded-2xl font-black shadow-sm">عيط لينا 📞</a>
      </div>

      <a href="/" className="block text-center font-black text-[#FF6B00] py-1">رجع للرئيسية ›</a>
    </div>
  )
}