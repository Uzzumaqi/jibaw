'use client'
import { useState } from 'react'

export default function AyHaja() {
  const [form, setForm] = useState({ item: '', name: '', phone: '', address: '', note: '' })
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    setLoading(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          address: form.address,
          note: `📦 أي حاجة: ${form.item} | ملاحظة: ${form.note}`,
          total: 0,
          website: ''
        })
      })

      // HNA L'7EL - kan-9raw b7al texte l'wel, machi res.json() nichan
      const text = await res.text()
      let data = {}
      try { data = text ? JSON.parse(text) : {} } catch { data = {} }

      if (!res.ok) {
        setMsg(data.error || 'Erreur - 3awd jreb')
        setLoading(false)
        return
      }

      setDone(true)
    } catch (err) {
      setMsg('Erreur connexion: ' + err.message)
      setLoading(false)
    }
  }

  if (done) return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 shadow text-center">
      <div className="text-6xl">✅</div>
      <h2 className="text-2xl font-black mt-2">وصلنا طلبك!</h2>
      <p className="text-gray-500 mt-2">بغيتي: <b>{form.item}</b><br />غادي نعيطو ليك ف {form.phone} باش نأكدو التمن و التوصيل.</p>
      <a href="/" className="block mt-4 bg-jibaw text-white py-3 rounded-xl font-bold">رجع للرئيسية</a>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 md:p-8 shadow">
      <h2 className="text-2xl md:text-3xl font-black text-center"><img src="https://gxxccrmlatsodzohzcsn.supabase.co/storage/v1/object/public/products/donot-know.png" alt="Jibaw" className="h-16 md:h-16 w-auto object-contain m-auto" /> أي حاجة</h2>
      <p className="text-center text-gray-500 mt-1">كتب شنو بغيتي، و حنا نجيبوه ليك لباب دارك</p>

      <form onSubmit={submit} className="space-y-4 mt-6">
        <div>
          <label className="font-bold">شنو بغيتي نجيبو ليك؟ *</label>
          <textarea
            required
            rows={4}
            value={form.item}
            onChange={e => setForm({ ...form, item: e.target.value })}
            placeholder="مثال: بغيت دواء Paracetamol من صيدلية النور، و لا بغيت شارجور iPhone..."
            className="w-full mt-1 p-4 border-2 border-orange-200 rounded-xl outline-none bg-orange-50"
          />
        </div>

        <div className="border-t pt-4 space-y-4">
          <h3 className="font-bold text-lg">معلومات التوصيل</h3>
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل *" className="w-full p-3 border rounded-xl" />
          <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="رقم الهاتف - 06 00 00 00 00 *" className="w-full p-3 border rounded-xl" />
          <input value="بني ملال" disabled className="w-full p-3 border rounded-xl bg-gray-50" />
          <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الحي / العنوان - مثال: حي المسيرة، عمارة 5 *" className="w-full p-3 border rounded-xl" />
          <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="ملاحظة - الثمن، المحل، أي تفاصيل (اختياري)" className="w-full p-3 border rounded-xl" />
        </div>

        <div className="bg-orange-50 border-2 border-jibaw p-4 rounded-xl">
          <div className="font-bold">✅ الدفع عند الاستلام (نقداً)</div>
          <div className="text-sm text-gray-500">التمن غادي نأكدوه معاك ف الهاتف قبل ما نجيبو - التوصيل 10 د.م</div>
        </div>

        {msg && <p className="text-red-500 font-bold">{msg}</p>}
        <button disabled={loading} className="w-full bg-jibaw text-white py-4 rounded-xl font-black text-lg">
          {loading ? 'كانصيفطو... ⏳' : 'اطلب دابا - صيفط الطلب ›'}
        </button>
      </form>
    </div>
  )
}