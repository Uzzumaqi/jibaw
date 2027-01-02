'use client'
import { usePathname } from 'next/navigation'
import CartBadge from './CartBadge'
import LocationSelector from './LocationSelector'

const NAV = [
  { href: '/', label: 'الرئيسية' },
  { href: '/makla', label: 'المطاعم' },
  { href: '/saydaliya', label: 'الصيدليات' },
  { href: '/jutia', label: 'الجوطية' },
  { href: '/ba9ala', label: 'البقالة' },
  { href: '/chat', label: 'اتصل بينا' },
]

export default function Header() {
  const pathname = usePathname()
  const isActive = href => href === '/' ? pathname === '/' : pathname?.startsWith(href)

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-orange-100 shadow-[0_2px_16px_rgba(255,107,0,0.06)]">
      <div className="max-w-[1440px] mx-auto px-3 md:px-6 xl:px-10 h-16 md:h-[72px] flex items-center gap-3 md:gap-5">
        <a href="/" className="shrink-0 cursor-pointer">
          <img src="/logo.jpeg" alt="Jibaw" className="h-12 md:h-14 w-auto object-contain mix-blend-multiply block" />
        </a>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 flex-1 justify-center">
          {NAV.map(l => (
            <a
              key={l.label}
              href={l.href}
              className={`relative font-black text-[15px] py-2 transition hover:text-[#FF6B00] whitespace-nowrap ${
                isActive(l.href) ? 'text-[#FF6B00]' : 'text-[#14213D]'
              }`}
            >
              {l.label}
              {isActive(l.href) && (
                <span className="absolute -bottom-0.5 right-0 left-0 h-[3px] rounded-full bg-[#FF6B00]" />
              )}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-3 mr-auto lg:mr-0 shrink-0">
          <a
            href="/chat"
            className="hidden md:flex items-center gap-2 bg-[linear-gradient(135deg,#FF8A00,#FF5A00)] text-white font-black text-sm px-5 py-2.5 rounded-full shadow hover:opacity-95 active:scale-95 transition whitespace-nowrap"
          >
            حمّل التطبيق
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="block"><path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M4 21h16" /></svg>
          </a>

          <a href="/checkout" aria-label="السلة" className="relative w-11 h-11 rounded-full border border-orange-200 bg-white grid place-items-center shadow-sm hover:border-[#FF6B00] transition shrink-0">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#14213D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block"><circle cx="9" cy="20" r="1.6" /><circle cx="17" cy="20" r="1.6" /><path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.1h7.9a1.5 1.5 0 0 0 1.5-1.2L20.5 7H6" /></svg>
            <CartBadge />
          </a>

          <div className="shrink-0 whitespace-nowrap">
            <LocationSelector />
          </div>
        </div>
      </div>
    </header>
  )
}