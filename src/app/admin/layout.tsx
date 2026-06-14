import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { LayoutDashboard, Users, Gift, LogOut } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role, full_name').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  return (
    <div className="min-h-screen bg-[#0a0714]">
      <header className="border-b border-purple-900/50 px-6 py-4 flex items-center justify-between">
        <div>
          <span className="text-amber-400 font-bold text-lg">🪝 Admin Panel</span>
          <span className="text-purple-500 text-sm ml-3">Bienvenido, {profile.full_name}</span>
        </div>
        <form action="/api/auth/signout" method="post">
          <button className="flex items-center gap-1.5 text-sm text-purple-400 hover:text-red-400 transition-colors">
            <LogOut size={14} /> Salir
          </button>
        </form>
      </header>
      <div className="flex">
        <nav className="w-56 border-r border-purple-900/40 min-h-[calc(100vh-57px)] p-4 space-y-1">
          {[
            { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/admin/clients', label: 'Clientes', icon: Users },
            { href: '/admin/rewards', label: 'Premios', icon: Gift },
          ].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-purple-300 hover:bg-purple-900/30 hover:text-white transition-colors">
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
