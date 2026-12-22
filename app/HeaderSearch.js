'use client'
import { useState } from 'react'

export default function HeaderSearch() {
  const [q, setQ] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (q.trim()) window.location.href = `/search?q=${encodeURIComponent(q.trim())}`
      }}
      className="flex-1 min-w-0"
    >
      <div className="flex items-center gap-2 bg-[#FFF7ED] border border-orange-200 rounded-full px-4 py-2.5">
        <span className="shrink-0">🔍</span>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="قلب على طاكوس، دواء، تقضية..."
          className="w-full min-w-0 bg-transparent outline-none text-sm font-bold placeholder:text-gray-400"
        />
        {q && (
          <button type="button" onClick={() => setQ('')} className="shrink-0 text-gray-400 font-black">✕</button>
        )}
      </div>
    </form>
  )
}