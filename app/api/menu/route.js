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
    .from('menu_items').select('*')
    .not('seller_name', 'is', null)
    .order('id', { ascending: false })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data || [])
}

export async function PATCH(req) {
  if (!(await isAdmin())) return Response.json({ error: 'غير مسموح' }, { status: 401 })
  const { id, status } = await req.json()
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return Response.json({ error: 'status ghalet' }, { status: 400 })
  }
  const { error } = await supabase.from('menu_items')
    .update({ status, is_available: status === 'approved' })
    .eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}

export async function DELETE(req) {
  if (!(await isAdmin())) return Response.json({ error: 'غير مسموح' }, { status: 401 })
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return Response.json({ error: 'id na9s' }, { status: 400 })
  const { error } = await supabase.from('menu_items').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}