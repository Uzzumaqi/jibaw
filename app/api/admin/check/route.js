import { cookies } from 'next/headers'

export async function GET() {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('jibaw_admin')?.value === 'yes'
  return Response.json({ isAdmin })
}