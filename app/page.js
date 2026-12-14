'use client'
import { useState } from 'react'

export default function Home() {
  const [search, setSearch] = useState('')

  const cats = [
    { name: 'ماكلة', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/burger.png', link: '/makla' },
    { name: 'أدوية / صيدلية', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/medicine.png', link: '/saydaliya' },
    { name: 'تقضية / بقالة', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/store.png', link: '/ba9ala' },
    { name: 'إلكترونيات', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/electronic-devices.png', link: '/electroniques' },
    { name: 'كتب', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/stack-of-books.png', link: '/kotob' },
    // HNA JEDID - Wroud + Cakes
    { name: 'ورود', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/flower-bouquet.png', link: '/wroud' },
    { name: 'كيك / عيد ميلاد', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/cake.png', link: '/cakes' },
    { name: 'أي حاجة', icon: 'https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/donot-know.png', link: '/ay-haja' },
  ]

  const filtered = cats.filter(c => c.name.includes(search))

  return (
    <div>
      {/* HERO */}
      <section className="bg-[#FFD9A8] rounded-2xl overflow-hidden grid md:grid-cols-2 gap-6 p-6 md:p-10 items-center">
        <div>
          <h1 className="text-4xl md:text-6xl font-black leading-tight">
            <span className="text-jibaw">اللي بغيتي،</span> <span className="text-gray-800">نجيبوه ليك</span>
          </h1>
          <p className="text-gray-700 mt-3">خدمة التوصيل السريع والموثوق في بني ملال. نجيبو ليك أي حاجة بغيتيها لباب دارك في دقائق.</p>

          <form onSubmit={(e) => { e.preventDefault(); if(search) window.location.href = `/search?q=${encodeURIComponent(search)}` }} className="mt-5">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍 قلب على طاكوس، دواء، تقضية... - كتب سميت المقال هنا"
              className="w-full p-4 rounded-xl bg-[#FFF1E0] border border-orange-200 outline-none"
            />
            <button className="block mt-3 w-full bg-[#F97316] text-white text-center py-4 rounded-xl font-black text-lg">
             ابحث الآن ›
            </button>
          </form>
          <p className="mt-3 text-sm text-gray-700 text-center">🕒 التوصيل في 30 دقيقة • تتبع طلبك لحظة بلحظة • دفع عند التوصيل</p>
        </div>
        <div className="rounded-2xl overflow-hidden h-[280px] md:h-[360px] bg-orange-200">
          <img src="/hero.jpg" alt="Livreur Jibaw" className="w-full h-full object-cover" />
        </div>
      </section>

      {/* HNA JEDID - Banner New Year - Wroud + Cakes */}
      <section className="mt-4 rounded-2xl overflow-hidden bg-gradient-to-l from-red-500 via-orange-500 to-yellow-400 p-[1px]">
        <div className="bg-[#1A1A1A] rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-right">
            <div className="text-white text-xl md:text-2xl font-black">🎆 رأس السنة قرب - وجدتي الهدية؟</div>
            <p className="text-gray-300 text-sm mt-1">باقة ورد + كيك رأس السنة - توصيل 25 دقيقة ف بني ملال - و نكتبو ليك الرسالة فابور</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <a href="/wroud" className="bg-red-500 text-white px-5 py-3 rounded-full font-black text-sm">🌹 شوف الورود</a>
            <a href="/cakes" className="bg-white text-black px-5 py-3 rounded-full font-black text-sm">🎂 شوف الكيك</a>
          </div>
        </div>
      </section>

      {/* SECTION شنو بغيتي */}
      <section className="bg-white rounded-2xl mt-4 p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-black text-center mb-1">شنو بغيتي اليوم؟</h2>
        <p className="text-center text-gray-500 mb-6">{search ? `النتائج ديال "${search}"` : 'ختار شنو بغيتي و حنا نجيبوه ليك'}</p>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.length === 0 && <div className="col-span-full text-center py-6 font-bold">ماكاينش هاد المقال - جرب تكتب ف "أي حاجة" و نجيبوه ليك 📦</div>}
          {filtered.map((c) => (
            <a key={c.name} href={c.link} className="border border-orange-200 rounded-xl p-4 text-center hover:shadow-md bg-white">
              <div className="w-12 h-12 mx-auto bg-[#FFE4C7] rounded-full flex items-center justify-center text-2xl"><img src={c.icon} alt="Jibaw" className="h-16 md:h-16 w-auto object-contain" /></div>
              <div className="font-bold mt-2 text-sm md:text-base">{c.name}</div>
            </a>
          ))}
        </div>
        <a href="/ay-haja" className="block mt-4 text-center bg-orange-50 border border-orange-200 py-3 rounded-xl font-bold text-jibaw">
          مالقيتيش شنو بغيتي؟ كتبها لينا ف "أي حاجة" و نجيبوها ليك →
        </a>
      </section>
    </div>
  )
}