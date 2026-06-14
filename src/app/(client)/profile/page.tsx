'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { LogOut, Mail, Star } from 'lucide-react'

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null)
  const [email, setEmail] = useState('')
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setEmail(user.email ?? '')
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(data)
    }
    load()
  }, [router])

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (!profile) return <div className="flex justify-center pt-20"><div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Mi Perfil</h1>

      <div className="rounded-2xl border border-purple-800/40 bg-purple-950/40 p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-2xl font-bold text-white">
            {(profile.full_name || email)[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-white">{profile.full_name || 'Cliente'}</p>
            <p className="text-sm text-purple-400 flex items-center gap-1"><Mail size={12} />{email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-center">
            <p className="text-2xl font-bold text-amber-400">{profile.points}</p>
            <p className="text-xs text-amber-600 mt-1 flex items-center justify-center gap-1"><Star size={10} />Puntos</p>
          </div>
          <div className="rounded-xl bg-purple-800/20 border border-purple-700/30 p-3 text-center">
            <p className="text-2xl font-bold text-purple-300">{profile.total_visits ?? 0}</p>
            <p className="text-xs text-purple-500 mt-1">Visitas totales</p>
          </div>
        </div>
      </div>

      <button
        onClick={signOut}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-800/40 text-red-400 hover:bg-red-900/20 transition-all"
      >
        <LogOut size={16} />
        Cerrar sesión
      </button>
    </div>
  )
}
