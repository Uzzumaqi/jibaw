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
  { href: '/checkout', label: '🧾 طلباتي' },
  { href: '/privacy', label: '🔒 سياسة الخصوصية' },
]

export default function Footer() {
  return (
    <footer className="relative mt-8 mx-3 md:mx-6 mb-4 overflow-hidden rounded-[24px] border border-orange-200 bg-[linear-gradient(160deg,#FFE4C7_0%,#FFF1E0_45%,#FFFFFF_100%)]">
      <span className="absolute -top-16 -left-16 w-44 h-44 rounded-full bg-[#FF6B00]/10 pointer-events-none" />

      <div className="relative max-w-[1280px] mx-auto px-4 md:px-6 py-5 md:py-7 pb-24 md:pb-8">
        <div className="flex items-center gap-3">
          <span className="bg-white rounded-2xl shadow-sm border border-orange-100 px-2 py-1 shrink-0">
            <img src="/logo.jpeg" alt="Jibaw" className="h-9 md:h-11 w-auto max-w-[100px] object-contain block" />
          </span>
          <div className="min-w-0">
            <div className="font-black text-xl md:text-2xl leading-tight text-[#14213D]">جيب<span className="text-[#FF6B00]"> او! </span></div>
            <div className="text-gray-600 font-bold text-[11px] md:text-xs">اللي بغيتي، نجيبوه ليك لباب دارك</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 md:gap-2 mt-4">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} className="bg-white hover:bg-[#FF6B00] hover:text-white transition rounded-full px-3 py-1.5 font-black text-xs md:text-[13px] text-[#14213D] shadow-sm border border-orange-100">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-4 text-[13px] md:text-sm font-black text-gray-700">
          <span>📍 بني ملال</span>
          <span>🕐 9 صباحا حتى 11 ليلا</span>
          <span>💵 الدفع عند الاستلام</span>
        </div>

        <div className="border-t border-orange-200/70 mt-4 pt-3 text-center text-[11px] md:text-xs font-bold text-gray-500">
          © {new Date().getFullYear()} Jibaw - بني ملال • صاوبناه بحب ف بني ملال ❤️ •{' '}
          <Link href="/privacy" className="hover:text-[#FF6B00] underline underline-offset-2">سياسة الخصوصية</Link>
        </div>
      </div>
    </footer>
  )
}