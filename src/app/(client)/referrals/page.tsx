'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Copy, Check, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { REFERRAL_BONUS_STAMPS } from '@/lib/constants'

export default function ReferralsPage() {
  const [profile, setProfile] = useState<any>(null)
  const [referrals, setReferrals] = useState<any[]>([])
  const [copied, setCopied] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const [{ data: profileData }, { data: referralData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('profiles').select('full_name, created_at').eq('referred_by', user.id),
      ])

      setProfile(profileData)
      setReferrals(referralData ?? [])
    }
    load()
  }, [router])

  const referralLink = profile
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${profile.referral_code}`
    : ''

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!profile) return <div className="flex justify-center pt-20"><div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Invita Amigos</h1>
        <p className="text-purple-400 text-sm mt-1">
          Gana <span className="text-amber-400 font-semibold">{REFERRAL_BONUS_STAMPS} sellos</span> por cada amigo que se registre
        </p>
      </div>

      <div className="rounded-2xl border border-purple-800/50 bg-purple-950/50 p-5 space-y-4">
        <div>
          <p className="text-sm text-purple-400 mb-2">Tu código de referido</p>
          <div className="flex items-center gap-2 rounded-xl bg-purple-900/50 border border-purple-700/50 px-4 py-3">
            <span className="flex-1 font-mono text-amber-300 font-semibold tracking-widest text-lg">
              {profile.referral_code}
            </span>
            <button onClick={copyLink} className="text-purple-400 hover:text-amber-400 transition-colors">
              {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
            </button>
          </div>
        </div>
        <button
          onClick={copyLink}
          className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-semibold transition-all active:scale-95"
        >
          {copied ? '¡Enlace copiado!' : 'Copiar enlace de invitación'}
        </button>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Users size={16} className="text-purple-400" />
          <h2 className="text-purple-200 font-semibold">Amigos invitados ({referrals.length})</h2>
        </div>
        {referrals.length === 0
          ? <p className="text-purple-600 text-sm text-center py-6">Aún no has invitado a nadie. ¡Comparte tu código!</p>
          : <div className="space-y-2">
            {referrals.map((r, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-purple-950/50 border border-purple-800/30 px-4 py-3">
                <span className="text-purple-200 text-sm">{r.full_name || 'Amigo'}</span>
                <span className="text-xs text-purple-500">{new Date(r.created_at).toLocaleDateString('es-ES')}</span>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  )
}
