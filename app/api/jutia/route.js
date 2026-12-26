import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

async function isAdmin() {
  const cookieStore = await cookies()
  return cookieStore.get('jibaw_admin')?.value === 'yes'
}

export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: 'غير مسموح' }, { status: 401 })
  const { data, error } = await supabase
    .from('jutia_items').select('*').order('created_at', { ascending: false })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data || [])
}

export async function PATCH(req) {
  if (!(await isAdmin())) return Response.json({ error: 'غير مسموح' }, { status: 401 })
  const body = await req.json()
  const { id, status, is_featured, featured_order, old_price } = body
  if (!id) return Response.json({ error: 'id na9s' }, { status: 400 })

  const update = {}

  if (status !== undefined) {
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return Response.json({ error: 'status ghalet' }, { status: 400 })
    }
    update.status = status
  }

  if (is_featured !== undefined) {
    if (typeof is_featured !== 'boolean') return Response.json({ error: 'is_featured ghalet' }, { status: 400 })
    update.is_featured = is_featured
  }

  if (featured_order !== undefined) {
    const n = Number(featured_order)
    if (!Number.isInteger(n) || n < 0) return Response.json({ error: 'featured_order ghalet' }, { status: 400 })
    update.featured_order = n
  }

  if (old_price !== undefined) {
    if (old_price === null || old_price === '') update.old_price = null
    else {
      const n = Number(old_price)
      if (!Number.isFinite(n) || n <= 0) return Response.json({ error: 'old_price ghalet' }, { status: 400 })
      update.old_price = n
    }
  }

  if (!Object.keys(update).length) return Response.json({ error: 'ma kayn walo ytbddel' }, { status: 400 })

  const { error } = await supabase.from('jutia_items').update(update).eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}

export async function DELETE(req) {
  if (!(await isAdmin())) return Response.json({ error: 'غير مسموح' }, { status: 401 })
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return Response.json({ error: 'id na9s' }, { status: 400 })
  const { error } = await supabase.from('jutia_items').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}