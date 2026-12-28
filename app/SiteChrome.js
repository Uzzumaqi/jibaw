'use client'
import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import WhatsAppButton from './WhatsAppButton'
import OpenStatus from './OpenStatus'
import TrackButton from './TrackButton'

export default function SiteChrome({ children }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  if (isAdmin) return (
    <main className="min-h-screen max-w-[1100px] mx-auto px-3 md:px-6 py-4 pb-10">
      {children}
    </main>
  )

  return (
    <>
      <Header />
      <OpenStatus />
      <div className="min-h-screen w-full max-w-[1440px] mx-auto px-4 md:px-6 xl:px-10 py-3">
        <main>{children}</main>
      </div>
      <Footer />
      <TrackButton />
      <WhatsAppButton />
    </>
  )
}