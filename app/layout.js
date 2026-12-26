import './globals.css'
import { Tajawal } from 'next/font/google'
import Header from './Header'
import WhatsAppButton from './WhatsAppButton'
import OpenStatus from './OpenStatus'
import TrackButton from './TrackButton'

const tajawal = Tajawal({
  subsets: ['arabic'],
  weight: ['400', '500', '700', '800', '900'],
  display: 'swap',
})

export const metadata = { title: 'Jibaw - بني ملال', description: 'اللي بغيتي، نجيبوه ليك' }

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`bg-[#FFF7ED] ${tajawal.className}`}>
        <Header />
        <OpenStatus />

        <div className="min-h-screen max-w-[1280px] mx-auto px-3 md:px-6 py-3 pb-24">
          <main>{children}</main>
        </div>
        <TrackButton />
        <WhatsAppButton />
      </body>
    </html>
  )
}