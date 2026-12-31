import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export async function GET() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req) {
  const type = req.headers.get('content-type') || ''

  if (type.includes('multipart/form-data')) {
    const form = await req.formData()
    const device_id = form.get('device_id')
    const phone = form.get('phone') || null
    const file = form.get('audio')
    if (!device_id || !file) {
      return Response.json({ error: 'missing' }, { status: 400 })
    }

    const ext = file.type.includes('mp4') ? 'm4a' : 'webm'
    const path = `${device_id}/admin_${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('chat-audios')
      .upload(path, file, { contentType: file.type })

    if (uploadError) return Response.json({ error: uploadError.message }, { status: 500 })

    const { data: urlData } = supabase.storage
      .from('chat-audios')
      .getPublicUrl(path)

    const { data, error } = await supabase
      .from('messages')
      .insert({ device_id, phone, sender: 'admin', body: null, audio_url: urlData.publicUrl })
      .select()
      .single()

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json(data)
  }

  const { device_id, phone, body } = await req.json()
  if (!device_id || !body?.trim()) {
    return Response.json({ error: 'missing' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({ device_id, phone: phone || null, sender: 'admin', body: body.trim() })
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function PATCH(req) {
  const { device_id, admin_name } = await req.json()

  if (admin_name !== undefined) {
    const { error } = await supabase
      .from('messages')
      .update({ admin_name: admin_name.trim() || null })
      .eq('device_id', device_id)

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json({ ok: true })
  }

  const { error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('device_id', device_id)
    .eq('sender', 'customer')

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url)
  const device_id = searchParams.get('device_id')

  if (!device_id) {
    return Response.json({ error: 'missing' }, { status: 400 })
  }

  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('device_id', device_id)

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}