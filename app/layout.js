import './globals.css'
import { Tajawal } from 'next/font/google'
import CartBadge from './CartBadge'
import HeaderSearch from './HeaderSearch'

const tajawal = Tajawal({
  subsets: ['arabic'],
  weight: ['400', '500', '700', '800', '900'],
  display: 'swap',
})

export const metadata = { title: 'Jibaw - بني ملال', description: 'اللي بغيتي، نجيبوه ليك' }

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`bg-[#FFF7ED] ${tajawal.className}`}>
        <div className="min-h-screen max-w-[1280px] mx-auto px-3 md:px-6 py-3">
          <header className="bg-white rounded-2xl shadow-sm px-4 md:px-6 py-3 sticky top-3 z-50 overflow-visible">
            <div className="flex items-center gap-3 overflow-visible">
              <a href="/" className="shrink-0">
                <img src="/logo.jpeg" alt="Jibaw" className="h-12 md:h-16 w-auto object-contain" />
              </a>

              {/* Search f header - PC */}
              <div className="hidden md:block flex-1 min-w-0">
                <HeaderSearch />
              </div>

              <div className="hidden lg:flex items-center gap-1 border border-orange-300 rounded-full px-3 py-1.5 text-sm font-bold text-gray-700 shrink-0">
                <span>📍</span> بني ملال، المغرب <span className="text-xs">▼</span>
              </div>

              <a href="/checkout" className="relative bg-jibaw text-white px-4 py-2 rounded-full font-bold text-sm md:text-base inline-flex items-center overflow-visible shrink-0 mr-auto md:mr-0">
                <img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/shopping.png" alt="Jibaw" className="h-5 md:h-4 w-auto object-contain" />
                <CartBadge />
              </a>
            </div>

            {/* Search f header - telephone, ster tani */}
            <div className="md:hidden mt-3">
              <HeaderSearch />
            </div>
          </header>

          <main className="mt-3">{children}</main>

          <footer className="bg-[#FFE4C7] rounded-2xl mt-6 p-6 text-center">
            <div className="font-black text-jibaw text-xl"> خليك مرتاح... <span className='text-black'>جيب او!</span> هنا باش يجيب ليك كلشي</div>
            <div className="text-gray-700 mt-1">أكثر من 1000 طلب تم توصيله بنجاح في بني ملال</div>
          </footer>
        </div>
      </body>
    </html>
  )
}