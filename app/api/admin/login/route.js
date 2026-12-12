import { cookies } from 'next/headers'

export async function POST(req) {
  const { pass } = await req.json()

  if (pass === process.env.ADMIN_PASSWORD) {
    const cookieStore = await cookies()
    cookieStore.set('jibaw_admin', 'yes', {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    })
    return Response.json({ ok: true })
  }
  return Response.json({ error: 'Mot de passe ghalet' }, { status: 401 })
}