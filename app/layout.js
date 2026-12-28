import './globals.css'
import { Tajawal } from 'next/font/google'
import SiteChrome from './SiteChrome'
import RateNotification from './RateNotification'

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
        <SiteChrome>{children}</SiteChrome>
        <RateNotification />
      </body>
    </html>
  )
}