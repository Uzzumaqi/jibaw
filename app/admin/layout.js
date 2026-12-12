import { cookies } from 'next/headers'

export default async function AdminLayout({ children }) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('jibaw_admin')?.value === 'yes'

  // Kan-douz l'info l'page l'wel - bla ma n-weriw l'mot de passe
  // L'page hiya li ghadi t-9arer wach t-weri l'form wla les commandes
  return <>{children}</>
}