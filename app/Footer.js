import Link from 'next/link'

const LINKS = [
  { href: '/makla', label: '🍲 الأكل' },
  { href: '/saydaliya', label: '💊 صيدلية' },
  { href: '/ba9ala', label: '🧺 بقالة' },
  { href: '/electroniques', label: '📱 إلكترونيات' },
  { href: '/kotob', label: '📚 كتب' },
  { href: '/wroud', label: '🌹 ورود' },
  { href: '/jutia', label: '🧺 الجوطية' },
  { href: '/ay-haja', label: '📦 أي حاجة' },
]

export default function Footer() {
  return (
    <footer className="relative mt-10 mx-3 md:mx-6 mb-4 overflow-hidden rounded-[28px] border border-orange-200 bg-[linear-gradient(160deg,#FFE4C7_0%,#FFF1E0_45%,#FFFFFF_100%)]">
      <span className="absolute -top-16 -left-16 w-52 h-52 rounded-full bg-[#FF6B00]/10 pointer-events-none" />
      <span className="absolute -bottom-24 right-10 w-64 h-64 rounded-full bg-white/60 pointer-events-none" />

      <div className="relative max-w-[1280px] mx-auto px-5 md:px-6 py-7 pb-40 md:pb-8">
        <div className="flex items-center gap-3">
          <span className="bg-white rounded-2xl shadow-sm border border-orange-100 px-2 py-1 shrink-0">
            <img src="/logo.jpeg" alt="Jibaw" className="h-11 w-auto max-w-[110px] object-contain block" />
          </span>
          <div>
            <div className="font-black text-2xl leading-tight text-[#14213D]">Jibaw</div>
            <div className="text-gray-600 font-bold text-xs">اللي بغيتي، نجيبوه ليك لباب دارك</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} className="bg-white hover:bg-[#FF6B00] hover:text-white transition rounded-full px-3.5 py-1.5 font-black text-[13px] text-[#14213D] shadow-sm border border-orange-100">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-sm font-black text-gray-700">
          <span>📍 بني ملال</span>
          <span>🕐 كل نهار من 9 صباحا حتى 11 ليلا</span>
          <span>💵 الدفع عند الاستلام</span>
        </div>

        <div className="border-t border-orange-200/70 mt-6 pt-4 text-center text-xs font-bold text-gray-500">
          © {new Date().getFullYear()} Jibaw - بني ملال • صاوبناه بحب ف بني ملال ❤️
        </div>
      </div>
    </footer>
  )
}