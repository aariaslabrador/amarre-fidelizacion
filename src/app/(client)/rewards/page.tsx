'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import RewardCard from '@/components/RewardCard'
import { useRouter } from 'next/navigation'

export default function RewardsPage() {
  const [rewards, setRewards] = useState<any[]>([])
  const [userPoints, setUserPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const [{ data: profile }, { data: rewardsList }] = await Promise.all([
        supabase.from('profiles').select('points').eq('id', user.id).single(),
        supabase.from('rewards').select('*').eq('active', true).order('points_cost'),
      ])

      setUserPoints(profile?.points ?? 0)
      setRewards(rewardsList ?? [])
      setLoading(false)
    }
    load()
  }, [router])

  const handleRedeem = async (rewardId: string) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const reward = rewards.find(r => r.id === rewardId)
    if (!reward || userPoints < reward.points_cost) return

    const confirmed = confirm(`¿Canjear "${reward.name}" por ${reward.points_cost} puntos?`)
    if (!confirmed) return

    const { error } = await supabase.from('redemptions').insert({
      user_id: user.id,
      reward_id: rewardId,
      points_spent: reward.points_cost,
    })

    if (!error) {
      await supabase.from('profiles').update({ points: userPoints - reward.points_cost }).eq('id', user.id)
      setUserPoints(prev => prev - reward.points_cost)
      alert('¡Premio canjeado! Muestra esto al staff.')
    }
  }

  if (loading) return <div className="flex justify-center pt-20"><div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Premios</h1>
        <p className="text-purple-400 text-sm mt-1">Tienes <span className="text-amber-400 font-semibold">{userPoints} puntos</span></p>
      </div>
      <div className="space-y-3">
        {rewards.length === 0
          ? <p className="text-purple-500 text-center py-10">No hay premios disponibles aún</p>
          : rewards.map(r => (
            <RewardCard key={r.id} reward={r} userPoints={userPoints} onRedeem={handleRedeem} />
          ))
        }
      </div>
    </div>
  )
}
