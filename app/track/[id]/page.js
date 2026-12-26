'use client'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getJibawStatus } from '../../horaires'

function shortText(t, n = 2) {
  if (!t) return ''
  const words = t.trim().split(/\s+/)
  if (words.length <= n) return t
  return words.slice(0, n).join(' ') + '...'
}

export default function Track() {
  const params = useParams()
  const id = params?.id || ''
  const [status, setStatus] = useState('new')
  const [isMakla, setIsMakla] = useState(true)
  const [orderNote, setOrderNote] = useState('')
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
        if (found?.note) setOrderNote(found.note)
      }).catch(() => {})
    }

    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [id])

  if (notFound) return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl p-8 shadow text-center">
      <div className="text-6xl">🗑️</div>
      <h2 className="text-2xl font-black mt-3">هاد الطلب تم حذفه</h2>
      <p className="text-gray-500 mt-2">الطلب رقم #JIB-{id.slice(0, 4)} - تم حذفه من طرف الإدارة - ولا يمكن تتبعه.</p>
      <p className="text-sm text-gray-500 mt-1">إلا كان هادا خطأ - عيط لينا ف الواتساب.</p>
      <a href="/" className="inline-block mt-6 bg-jibaw text-white px-8 py-3 rounded-xl font-bold">اطلب من جديد ›</a>
      <a href="https://wa.me/212753731209" className="block mt-3 text-green-600 font-bold">واتساب - تواصل معانا</a>
    </div>
  )

  if (isCancelled) return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl p-8 shadow text-center">
      <div className="text-6xl">❌</div>
      <h2 className="text-2xl font-black mt-3">هاد الطلب تم إلغاؤه</h2>
      <p className="text-gray-500 mt-2">الطلب رقم #JIB-{id.slice(0, 4)} - تم إلغاؤه.</p>
      <a href="/" className="inline-block mt-6 bg-jibaw text-white px-8 py-3 rounded-xl font-bold">اطلب من جديد ›</a>
    </div>
  )

  const closedWaiting = !isOpen && status === 'new'
  const isPreparing = status === 'preparing' || status === 'delivering' || status === 'delivered'
  const isDelivering = status === 'delivering' || status === 'delivered'
  const isDelivered = status === 'delivered'

  const steps = [
    { t: closedWaiting ? 'تم استلام الطلب' : 'تم تأكيد الطلب', done: true, time: closedWaiting ? 'غادي نعيطو ليك مع 09:00' : '' },
    ...(isMakla ? [{ t: 'قيد التحضير في المطعم', done: isPreparing, time: isPreparing ? 'الآن' : '' }] : []),
    { t: 'السائق في الطريق', done: isDelivering },
    { t: 'تم التوصيل', done: isDelivered },
  ]

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 shadow overflow-hidden">
      <div className="text-center">
        <div className="text-6xl">
          {closedWaiting ? '🌙' : (
            <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping-bag.png" alt="Jibaw" className="h-16 md:h-16 w-auto object-contain m-auto" />
          )}
        </div>
        <h2 className="text-2xl font-black mt-2">
          {closedWaiting ? 'وصلنا طلبك، وحنا مسدودين دابا' : 'تم استلام طلبك بنجاح! شكراً ليك'}
        </h2>
        <p className="text-gray-500">
          {closedWaiting
            ? `طلب رقم #JIB-${id.slice(0, 4)} - غادي نعيطو ليك ملي نفتحو مع 09:00 باش نأكدو الطلب`
            : `طلب رقم #JIB-${id.slice(0, 4)} - غادي يوصلك في 25-30 دقيقة`}
        </p>
      </div>

      {closedWaiting && (
        <div className="mt-5 bg-[#FFF7ED] border border-orange-200 rounded-2xl p-4 text-center">
          <p className="font-black">🕘 كنفتحو مع 09:00</p>
          <p className="text-sm font-bold text-gray-600 mt-1">
            خلي التيليفون حداك، غادي نعيطو ليك للتأكيد قبل ما نبداو الطلب ديالك.
          </p>
        </div>
      )}

      {orderNote && (
        <div className="mt-6 bg-orange-50 border border-orange-200 rounded-2xl p-4 overflow-hidden break-words">
          <b className="text-sm text-gray-600">شنو طلبتي:</b>
          <p className="font-bold break-words mt-1">
            <span className={expanded ? 'whitespace-normal break-words' : 'whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full align-bottom'}>
              {expanded ? orderNote : shortText(orderNote, 2)}
            </span>
            {orderNote.trim().split(/\s+/).length > 2 && (
              <button onClick={() => setExpanded(!expanded)} className="text-jibaw text-xs font-bold mr-1">
                {expanded ? ' ▲ أقل' : ' ▼ المزيد'}
              </button>
            )}
          </p>
        </div>
      )}

      {!closedWaiting && (
        <div className="h-64 bg-green-100 rounded-2xl mt-6 relative flex items-center justify-center overflow-hidden">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/map.png" alt="Beni Mellal" className="absolute inset-0 w-full h-full object-cover opacity-70" />
          <div className="relative bg-white px-4 py-2 rounded-full shadow font-bold">
            {isDelivered ? '✅ تم التوصيل' : isDelivering ? '🛵 إلياس - في الطريق إليك' : '📦 كانوجدو الطلب ديالك'}
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {steps.map((s, i) => (
          <div key={i} className="flex gap-3 items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 ${s.done ? 'bg-green-500' : 'bg-gray-300'}`}>{s.done ? '✓' : i + 1}</div>
            <div className="font-bold">{s.t}</div>
            <div className="text-sm text-gray-500">{s.time || 'قريباً'}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-6">
        <a href="https://wa.me/212753731209" className="flex-1 bg-green-500 text-white text-center py-3 rounded-xl font-bold">واتساب - تواصل معانا</a>
        <a href="tel:0753731209" className="flex-1 bg-jibaw text-white text-center py-3 rounded-xl font-bold">اتصل بينا 📞</a>
      </div>
    </div>
  )
}