'use client'
import { useState } from 'react'

export default function HeaderSearch() {
  const [q, setQ] = useState('')
  const [showFilter, setShowFilter] = useState(false)
  const [sort, setSort] = useState('newest')
  const [showMode, setShowMode] = useState('all')
  const filterActive = sort !== 'newest' || showMode !== 'all'

  function go() {
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (sort !== 'newest') params.set('sort', sort)
    if (showMode !== 'all') params.set('show', showMode)
    window.location.href = `/search?${params.toString()}`
  }

  const chipCls = active => `px-4 py-2 rounded-full font-black text-sm cursor-pointer border ${active ? 'bg-[#FF6B00] text-white border-[#FF6B00]' : 'bg-white text-gray-700 border-gray-200'}`

  return (
    <div className="flex-1 min-w-0 relative">
      <form
        onSubmit={(e) => { e.preventDefault(); go() }}
        className="flex items-center gap-2"
      >
        <div className="flex items-center gap-2 bg-[#FFF7ED] border border-orange-200 rounded-full px-4 py-2.5 flex-1 min-w-0">
          <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/outils/search%20(1).png" alt="بحث" className="shrink-0 w-5 h-5 object-contain" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="قلب على طاكوس، دواء، تقضية..."
            className="w-full min-w-0 bg-transparent outline-none text-sm font-bold placeholder:text-gray-400"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="shrink-0 text-gray-400 font-black cursor-pointer">✕</button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFilter(!showFilter)}
          aria-label="فلتر"
          className={`relative shrink-0 w-10 h-10 rounded-full grid place-items-center shadow-sm cursor-pointer active:scale-95 transition ${showFilter || filterActive ? 'bg-[#FF6B00] text-white' : 'bg-[#FFF7ED] text-gray-700 border border-orange-200'}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2" fill="white"/><circle cx="9" cy="17" r="2.2" fill="white"/></svg>
          {filterActive && <span className="absolute -top-0.5 -left-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />}
        </button>
      </form>

      {showFilter && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowFilter(false)} />
          <div className="absolute top-[calc(100%+8px)] right-0 left-0 md:left-auto md:w-80 z-50 bg-white rounded-2xl border border-orange-100 shadow-xl p-4 space-y-4">
            <div>
              <p className="font-black text-sm mb-2">رتّب بالثمن</p>
              <div className="flex gap-2 flex-wrap">
                <button type="button" onClick={() => setSort('newest')} className={chipCls(sort === 'newest')}>الأحدث</button>
                <button type="button" onClick={() => setSort('cheap')} className={chipCls(sort === 'cheap')}>الأرخص</button>
                <button type="button" onClick={() => setSort('expensive')} className={chipCls(sort === 'expensive')}>الأغلى</button>
              </div>
            </div>
            <div>
              <p className="font-black text-sm mb-2">إظهار</p>
              <div className="flex gap-2 flex-wrap">
                <button type="button" onClick={() => setShowMode('all')} className={chipCls(showMode === 'all')}>الكل</button>
                <button type="button" onClick={() => setShowMode('fav')} className={chipCls(showMode === 'fav')}>المفضلة ❤️</button>
                <button type="button" onClick={() => setShowMode('rated')} className={chipCls(showMode === 'rated')}>الأعلى تقييماً ⭐</button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              {filterActive ? (
                <button type="button" onClick={() => { setSort('newest'); setShowMode('all') }} className="text-red-500 font-black text-sm cursor-pointer">مسح الفلتر ✕</button>
              ) : <span />}
              <button type="button" onClick={go} className="bg-[#FF6B00] text-white font-black text-sm px-5 py-2.5 rounded-full cursor-pointer shadow">بحث</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}