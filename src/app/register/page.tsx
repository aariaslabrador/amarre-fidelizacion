'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { APP_NAME, REFERRAL_FRIEND_STAMPS } from '@/lib/constants'
import { Suspense } from 'react'

function RegisterForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const refCode = searchParams.get('ref')

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password })
    if (signUpError) { setError(signUpError.message); setLoading(false); return }

    const userId = data.user?.id
    if (!userId) { setLoading(false); return }

    const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase()

    let referrerId: string | null = null
    if (refCode) {
      const { data: referrer } = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', refCode)
        .single()
      referrerId = referrer?.id ?? null
    }

    await supabase.from('profiles').insert({
      id: userId,
      full_name: name,
      referral_code: referralCode,
      referred_by: referrerId,
      points: referrerId ? REFERRAL_FRIEND_STAMPS : 0,
    })

    await supabase.from('stamp_cards').insert({ user_id: userId, stamps: 0 })

    if (referrerId) {
      const { data: referrerProfile } = await supabase
        .from('profiles')
        .select('points')
        .eq('id', referrerId)
        .single()

      await supabase
        .from('profiles')
        .update({ points: (referrerProfile?.points ?? 0) + 2 })
        .eq('id', referrerId)
    }

    router.push('/')
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 max-w-md mx-auto">
      <div className="text-center mb-10">
        <div className="text-5xl mb-3">🪝</div>
        <h1 className="text-3xl font-bold text-white">{APP_NAME}</h1>
        <p className="text-purple-400 mt-2">Crea tu cuenta gratuita</p>
        {refCode && (
          <div className="mt-3 text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl px-4 py-2">
            🎁 Código de amigo aplicado — ganarás {REFERRAL_FRIEND_STAMPS} sello de regalo
          </div>
        )}
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm text-purple-300 mb-1.5">Nombre</label>
          <input
            type="text" value={name} onChange={e => setName(e.target.value)} required
            className="w-full rounded-xl bg-purple-950/60 border border-purple-700/50 px-4 py-3 text-white placeholder-purple-600 focus:outline-none focus:border-amber-500/60 transition-colors"
            placeholder="Tu nombre"
          />
        </div>
        <div>
          <label className="block text-sm text-purple-300 mb-1.5">Email</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)} required
            className="w-full rounded-xl bg-purple-950/60 border border-purple-700/50 px-4 py-3 text-white placeholder-purple-600 focus:outline-none focus:border-amber-500/60 transition-colors"
            placeholder="tu@email.com"
          />
        </div>
        <div>
          <label className="block text-sm text-purple-300 mb-1.5">Contraseña</label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
            className="w-full rounded-xl bg-purple-950/60 border border-purple-700/50 px-4 py-3 text-white placeholder-purple-600 focus:outline-none focus:border-amber-500/60 transition-colors"
            placeholder="Mínimo 6 caracteres"
          />
        </div>
        {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2">{error}</p>}
        <button
          type="submit" disabled={loading}
          className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-semibold transition-all active:scale-95 disabled:opacity-60 mt-2"
        >
          {loading ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </form>

      <p className="text-center text-purple-400 mt-6 text-sm">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="text-amber-400 hover:text-amber-300 font-medium">Inicia sesión</Link>
      </p>
    </div>
  )
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>
}
