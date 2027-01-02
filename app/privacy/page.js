const SECTIONS = [
  {
    icon: '🗂️',
    title: 'المعلومات اللي كنجمعو',
    items: [
      'الاسم الكامل ورقم الهاتف والحي / العنوان، باش نوصلو ليك الطلب ونتاصلو بيك.',
      'الموقع الجغرافي GPS، غير باش نلقاوك بسهولة وقت التوصيل.',
      'تفاصيل الطلب: المنتجات، الثمن، والتاريخ.',
      'التسجيلات الصوتية والصور اللي كتصيفط لينا بنفسك باش تشرح شنو بغيتي، بدل ما تكتب.',
    ],
  },
  {
    icon: '💵',
    title: 'الدفع',
    text: 'الدفع كيكون نقدا عند الاستلام. ما كنجمعو حتى معلومة بنكية ولا ديال البطاقة.',
  },
  {
    icon: '🤝',
    title: 'مع من كنتقاسمو المعلومات',
    text: 'كنتقاسمو غير المعلومات الضرورية مع الموصل والبائع المعني بالطلب ديالك، بحال الاسم ورقم الهاتف والعنوان. ما كنبيعو المعلومات ديالك حتى لشي جهة. المعلومات مخزنة عند مزود خدمة قاعدة البيانات Supabase، وكتستعمل خدمة Expo لإرسال الإشعارات.',
  },
  {
    icon: '🕐',
    title: 'شحال كنحتافظو بالمعلومات',
    text: 'كنحتافظو بمعلومات الحساب والطلبات ما دام الحساب خدام، ولا حتى تطلب الحذف.',
  },
  {
    icon: '✋',
    title: 'حقوقك',
    text: 'تقدر تطلب تشوف، تصحح، ولا تحذف المعلومات ديالك في أي وقت بمراسلتنا على abdellahabibi09@gmail.com',
  },
  {
    icon: '🧒',
    title: 'الأطفال',
    text: 'الخدمة موجهة للبالغين، وما كنجمعوش عن قصد معلومات الأطفال أقل من 18 سنة.',
  },
  {
    icon: '🔄',
    title: 'تغييرات',
    text: 'إلا بدلنا هاد السياسة، غادي ننشرو النسخة الجديدة في هاد الصفحة مع تاريخ التحديث.',
  },
]

export default function PrivacyPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#FFF6EC] px-3 md:px-6 py-6 md:py-10">
      <div className="max-w-[760px] mx-auto">
        <div className="relative overflow-hidden rounded-[24px] border border-orange-200 bg-[linear-gradient(160deg,#FFE4C7_0%,#FFF1E0_45%,#FFFFFF_100%)] px-5 md:px-8 py-6 md:py-8 text-center">
          <span className="absolute -top-16 -left-16 w-44 h-44 rounded-full bg-[#FF6B00]/10 pointer-events-none" />
          <div className="relative text-4xl mb-2">🔒</div>
          <h1 className="relative font-black text-2xl md:text-3xl text-[#14213D]">
            سياسة الخصوصية <span className="text-[#FF6B00]">Jibaw</span>
          </h1>
          <p className="relative mt-2 font-bold text-sm text-gray-600">
            Jibaw خدمة توصيل في بني ملال. هاد الصفحة كتشرح شنو المعلومات اللي كنجمعو وعلاش.
          </p>
          <span className="relative inline-block mt-3 bg-white border border-orange-100 shadow-sm rounded-full px-3 py-1 font-black text-xs text-gray-600">
            آخر تحديث: 1 يناير 2027
          </span>
        </div>

        <div className="flex flex-col gap-3 mt-4">
          {SECTIONS.map(s => (
            <section key={s.title} className="bg-white rounded-[20px] border border-orange-100 shadow-sm px-5 md:px-6 py-4 md:py-5">
              <h2 className="font-black text-base md:text-lg text-[#14213D] flex items-center gap-2">
                <span className="bg-[#FFF1E0] rounded-xl w-9 h-9 grid place-items-center text-lg shrink-0">{s.icon}</span>
                {s.title}
              </h2>
              {s.text && (
                <p className="mt-2 font-bold text-sm md:text-[15px] leading-7 text-gray-700">{s.text}</p>
              )}
              {s.items && (
                <ul className="mt-2 flex flex-col gap-1.5">
                  {s.items.map(item => (
                    <li key={item} className="font-bold text-sm md:text-[15px] leading-7 text-gray-700 flex gap-2">
                      <span className="text-[#FF6B00] shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-4 rounded-[20px] bg-[#14213D] px-5 md:px-6 py-5 text-center">
          <div className="font-black text-white text-base md:text-lg">📩 اتصل بينا</div>
          <p className="mt-1 font-bold text-sm text-white/80">Jibaw - بني ملال</p>
          <a href="mailto:abdellahabibi09@gmail.com" dir="ltr" className="inline-block mt-2 bg-[#FF6B00] hover:bg-[#e55f00] transition text-white font-black text-sm rounded-full px-4 py-2">
            abdellahabibi09@gmail.com
          </a>
        </div>
      </div>
    </main>
  )
}