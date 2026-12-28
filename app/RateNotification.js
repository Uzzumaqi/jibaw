'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const RATE_DELAY_MIN = 30

const TITLES = {
  makla: 'كي جاتك الماكلة؟ 🍲',
  wroud: 'كي جاك الورد؟ 🌹',
  kotob: 'كي جاك الكتاب؟ 📚',
  cakes: 'كي جاك الكيك؟ 🎂',
  ba9ala: 'كي جاتك التقضية؟ 🧺',
  electroniques: 'كي جاك المنتج؟ 📱',
}

export default function RateNotification() {
  const [order, setOrder] = useState(null)
  const [open, setOpen] = useState(false)
  const [ratings, setRatings] = useState({})
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  const items = (order?.items || []).filter(i =>
    i.branch !== 'saydaliya' &&
    /^[0-9]+$/.test(String(i.id)) &&
    !(order.rated_items || []).includes(Number(i.id))
  )
  const branches = [...new Set(items.map(i => i.branch))]
  const title = branches.length === 1 ? (TITLES[branches[0]] || 'كي جاتك الطلبية؟ ⭐') : 'كي جاتك الطلبية؟ ⭐'

  useEffect(() => {
    check()
    const t = setInterval(check, 60000)
    return () => clearInterval(t)
  }, [])

  async function check() {
    try {
      const mine = [
        ...JSON.parse(localStorage.getItem('jibaw_my_orders') || '[]'),
        ...JSON.parse(localStorage.getItem('jibaw_rate_orders') || '[]'),
      ]
      const dismissed = JSON.parse(localStorage.getItem('jibaw_rate_dismissed') || '[]')
      const ids = mine.map(o => o.id).filter(id => id && !dismissed.includes(id))
      if (!ids.length) return

      const { data } = await supabase
        .from('orders')
        .select('id, status, delivered_at, items, rated_items')
        .in('id', ids)
        .eq('status', 'delivered')
        .lte('delivered_at', new Date(Date.now() - RATE_DELAY_MIN * 60 * 1000).toISOString())
        .order('delivered_at', { ascending: false })

      const found = (data || []).find(o =>
        (o.items || []).some(i =>
          i.branch !== 'saydaliya' &&
          /^[0-9]+$/.test(String(i.id)) &&
          !(o.rated_items || []).includes(Number(i.id))
        )
      )
      if (found) setOrder(found)
    } catch {}
  }

  function dismiss() {
    try {
      const dismissed = JSON.parse(localStorage.getItem('jibaw_rate_dismissed') || '[]')
      dismissed.push(order.id)
      localStorage.setItem('jibaw_rate_dismissed', JSON.stringify(dismissed))
    } catch {}
    setOrder(null)
    setOpen(false)
  }

  async function submit() {
    const chosen = items.filter(i => ratings[i.id])
    if (!chosen.length) return
    setSending(true)
    for (const i of chosen) {
      await supabase.rpc('submit_order_rating', {
        p_order_id: order.id,
        p_item_id: Number(i.id),
        p_rating: ratings[i.id],
      })
    }
    setSending(false)
    setDone(true)
    setTimeout(dismiss, 1800)
  }

  if (!order || !items.length) return null

  if (!open) return (
    <div className="fixed bottom-4 left-3 right-3 md:left-auto md:right-6 md:w-[380px] z-[90] bg-white rounded-[20px] shadow-[0_16px_40px_rgba(10,31,68,0.22)] border border-orange-200 p-3.5 flex items-center gap-3">
      <span className="shrink-0 w-11 h-11 rounded-full bg-[#FFF1E0] grid place-items-center text-xl">⭐</span>
      <button type="button" onClick={() => setOpen(true)} className="flex-1 min-w-0 text-right cursor-pointer">
        <span className="block font-black text-[#14213D] text-sm">{title}</span>
        <span className="block font-bold text-gray-500 text-[13px] mt-0.5">برك هنا و قيّمها, غادي تعاونا بزاف 🙏</span>
      </button>
      <button type="button" aria-label="سد" onClick={dismiss} className="shrink-0 w-8 h-8 rounded-full bg-orange-50 text-gray-500 cursor-pointer grid place-items-center">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="block"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
    </div>
  )

  return (
    <div className="fixed inset-0 z-[95] bg-black/60 flex items-end md:items-center justify-center p-0 md:p-3" onClick={dismiss}>
      <div className="bg-white rounded-t-[28px] md:rounded-[28px] w-full max-w-lg max-h-[90dvh] overflow-y-auto p-5 text-right" onClick={e => e.stopPropagation()}>
        {done ? (
          <div className="text-center py-8">
            <div className="text-6xl">🙏</div>
            <p className="font-black text-xl mt-3">شكرا بزاف!</p>
            <p className="font-bold text-gray-500 mt-1">التقييم ديالك تسجل ✅</p>
          </div>
        ) : (
          <>
            <h2 className="font-black text-2xl text-[#14213D] text-center">{title}</h2>
            <p className="font-bold text-gray-500 text-center mt-1">ختار النجوم لكل حاجة شريتي</p>

            <div className="space-y-3 mt-5">
              {items.map(i => (
                <div key={i.id} className="flex items-center gap-3 bg-orange-50 border border-orange-100 rounded-2xl p-3">
                  {i.image_url && <img src={i.image_url} alt={i.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-black truncate">{i.name}</div>
                    <div dir="ltr" className="flex flex-row gap-0.5 mt-1 justify-end">
                      {[1, 2, 3, 4, 5].map(n => (
                        <button key={n} type="button" onClick={() => setRatings({ ...ratings, [i.id]: n })}
                          className={`text-3xl leading-none cursor-pointer ${n <= (ratings[i.id] || 0) ? 'text-[#FF6B00]' : 'text-gray-300'}`}>★</button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button type="button" onClick={submit} disabled={sending || !Object.keys(ratings).length}
              className="w-full bg-[#FF6B00] text-white py-4 rounded-2xl font-black text-lg mt-5 cursor-pointer disabled:opacity-50 active:scale-[0.98] transition-transform">
              {sending ? 'كانصيفطو... ⏳' : 'صيفط التقييم ⭐'}
            </button>
            <button type="button" onClick={dismiss} className="w-full py-3 font-black text-gray-500 cursor-pointer">من بعد</button>
          </>
        )}
      </div>
    </div>
  )
}