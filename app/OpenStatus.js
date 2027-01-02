'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { getJibawStatus } from './horaires'

export default function OpenStatus() {
  const pathname = usePathname()
  const [status, setStatus] = useState(null)

  useEffect(() => {
    const update = () => setStatus(getJibawStatus())
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [])

  if (!status || pathname?.startsWith('/admin')) return null

  return (
    <div className="max-w-[1280px] mx-auto px-3 md:px-6 pt-1 md:pt-1">
      <style jsx>{`
        @keyframes soft-pulse {
          0%, 100% { opacity: 0.35; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1); }
        }
        .soft-dot { animation: soft-pulse 2.8s ease-in-out infinite; }
      `}</style>

      {status.isOpen ? (
        <div className="inline-flex items-center gap-2 bg-white rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-orange-50 px-3 py-2">
          <span className="relative flex w-2 h-2 shrink-0">
            <span className="absolute -inset-1 rounded-full bg-green-100/70" />
            <span className="soft-dot relative inline-flex w-2 h-2 rounded-full bg-[#4ADE80]" />
          </span>
          <span className="font-black text-[#1A1A1A] text-sm leading-none">خدامين دابا</span>
          <span className="w-px h-4 bg-gray-200 shrink-0" />
          <span className="text-gray-500 font-bold text-xs leading-none">حتى 02:00 د الليل</span>
        </div>
      ) : (
        <div>
          <div className="inline-flex items-center gap-2 bg-white rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-orange-50 px-3 py-2">
            <span className="relative flex w-2 h-2 shrink-0">
              <span className="absolute -inset-1 rounded-full bg-red-100/70" />
              <span className="soft-dot relative inline-flex w-2 h-2 rounded-full bg-[#F87171]" />
            </span>
            <span className="font-black text-[#1A1A1A] text-sm leading-none">مسدودين دابا</span>
            <span className="w-px h-4 bg-gray-200 shrink-0" />
            <span className="text-gray-500 font-bold text-xs leading-none">كنفتحو مع 09:00</span>
          </div>
          <p className="text-gray-600 text-xs font-bold mt-2 pr-1">
            تقدر تخلي الطلب ديالك دابا، وغادي نعيطو ليك ملي نفتحو
          </p>
        </div>
      )}
    </div>
  )
}