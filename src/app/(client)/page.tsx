import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import StampCard from '@/components/StampCard'
import { STAMPS_PER_CARD } from '@/lib/constants'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: card } = await supabase
    .from('stamp_cards')
    .select('*')
    .eq('user_id', user.id)
    .eq('redeemed', false)
    .single()

  const { count: completedCards } = await supabase
    .from('stamp_cards')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('redeemed', true)

  const currentStamps = card?.stamps ?? 0

  return (
    <div className="space-y-6">
      <div>
        <p className="text-purple-400 text-sm">Bienvenido de vuelta</p>
        <h1 className="text-2xl font-bold text-white">{profile?.full_name ?? user.email?.split('@')[0]}</h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-amber-400 font-semibold text-lg">{profile?.points ?? 0}</span>
          <span className="text-purple-400 text-sm">puntos acumulados</span>
        </div>
      </div>

      <StampCard stamps={currentStamps} totalCompleted={completedCards ?? 0} />

      <div className="rounded-2xl border border-purple-800/30 bg-purple-950/30 p-5">
        <h3 className="text-purple-200 font-semibold mb-3">¿Cómo funciona?</h3>
        <ol className="space-y-2 text-sm text-purple-400">
          <li className="flex gap-2"><span className="text-amber-400 font-bold">1.</span> Visita el bar y pide al staff que selle tu tarjeta</li>
          <li className="flex gap-2"><span className="text-amber-400 font-bold">2.</span> Con {STAMPS_PER_CARD} sellos obtienes una shisha gratis</li>
          <li className="flex gap-2"><span className="text-amber-400 font-bold">3.</span> Invita amigos y gana sellos extra</li>
        </ol>
      </div>
    </div>
  )
}
