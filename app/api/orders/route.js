import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// Mli l'client kay-sift talab
export async function POST(req) {
  try {
    const body = await req.json()
    console.log('Order reçu:', body)

    // ===== 1 - VERIFI N'MRA - N-NDFOHA =====
    let phone = (body.phone || '').toString().replace(/[\s\-\.]/g, '')
    if (phone.startsWith('+212')) phone = '0' + phone.slice(4)
    if (phone.startsWith('212')) phone = '0' + phone.slice(3)

    // Khassa t-koun 06 / 07 / 05 - w 10 ar9am
    if (!/^0[567]\d{8}$/.test(phone)) {
      return Response.json({ error: 'رقم الهاتف غير صحيح - خصو يبدا بـ 06 / 07 / 05 و يكون فيه 10 أرقام' }, { status: 400 })
    }

    // ===== 2 - MAX 5 TALABAT F 1H L KOL N'MRA =====
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()

    const { count, error: countError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('phone', phone)
      .gte('created_at', oneHourAgo)

    if (countError) console.log('Count error:', countError)

    if ((count || 0) >= 5) {
      return Response.json({ error: 'وصلتي للحد الأقصى - 5 طلبات في الساعة - عاود من بعد ساعة ⏳' }, { status: 429 })
    }

    // ===== 3 - LES ITEMS BACH Y9AYEM MEN BA3D =====
    const items = Array.isArray(body.items)
      ? body.items
          .filter(i => i && i.id)
          .slice(0, 20)
          .map(i => ({
            id: i.id,
            name: i.name || '',
            branch: i.branch || '',
            image_url: i.image_url || '',
            qty: i.qty || 1,
          }))
      : []

    const { data, error } = await supabase.from('orders').insert([{
      name: body.name,
      phone: phone,
      address: body.address,
      note: body.note || '',
      total: body.total || 0,
      status: 'new',
      items: items.length ? items : null
    }]).select().single()

    if (error) {
      console.log('Supabase error:', error)
      return Response.json({ error: error.message }, { status: 500 })
    }

    return Response.json({ order: data })
  } catch (e) {
    console.log('API crash:', e)
    return Response.json({ error: 'Erreur serveur: ' + e.message }, { status: 500 })
  }
}

// Mli l'admin kay-jbed les commandes
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json(data || [])
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}

// Mli l'admin kay-beddel l'statut
export async function PATCH(req) {
  try {
    const { id, status } = await req.json()
    const patch = { status }
    // Mli twsal, nsajlo lwa9t bach tban notification dyal rate mor 30min
    if (status === 'delivered') patch.delivered_at = new Date().toISOString()
    const { error } = await supabase.from('orders').update(patch).eq('id', id)
    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json({ ok: true })
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}

// HNA JEDID - Mli l'admin kay-mse7 commande
export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return Response.json({ error: 'id na9s' }, { status: 400 })

    const { error } = await supabase.from('orders').delete().eq('id', id)
    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json({ ok: true })
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}