'use client'
import { useState, useRef, useEffect } from 'react'

export default function LocationSelector() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 border border-orange-300 rounded-full px-2.5 md:px-3 py-1.5 text-xs md:text-sm font-bold text-gray-700 bg-white cursor-pointer whitespace-nowrap"
      >
        <span>📍</span>
        <span>بني ملال<span className="hidden md:inline">، المغرب</span></span>
        <span className="text-[10px]">▼</span>
      </button>

      {open && (
        <div className="absolute top-full mt-2 right-0 w-52 bg-white border border-orange-200 rounded-2xl shadow-xl p-2 z-[60]">
          <div className="flex items-center justify-between gap-2 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2.5">
            <span className="font-black text-sm text-gray-800">📍 بني ملال</span>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 mt-1 opacity-50 cursor-not-allowed select-none">
            <span className="font-bold text-sm text-gray-400">الدار البيضاء</span>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 opacity-50 cursor-not-allowed select-none">
            <span className="font-bold text-sm text-gray-400">فاس</span>
          </div>
            <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 opacity-50 cursor-not-allowed select-none">
            <span className="font-bold text-sm text-gray-400">مراكش</span>
          </div>

        </div>
      )}
    </div>
  )
}