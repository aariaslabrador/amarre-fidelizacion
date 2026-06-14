'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { APP_NAME } from '@/lib/constants'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else router.push('/')
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 max-w-md mx-auto">
      <div className="text-center mb-10">
        <div className="text-5xl mb-3">🪝</div>
        <h1 className="text-3xl font-bold text-white">{APP_NAME}</h1>
        <p className="text-purple-400 mt-2">Tu programa de fidelización</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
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
            type="password" value={password} onChange={e => setPassword(e.target.value)} required
            className="w-full rounded-xl bg-purple-950/60 border border-purple-700/50 px-4 py-3 text-white placeholder-purple-600 focus:outline-none focus:border-amber-500/60 transition-colors"
            placeholder="••••••••"
          />
        </div>
        {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2">{error}</p>}
        <button
          type="submit" disabled={loading}
          className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-semibold transition-all active:scale-95 disabled:opacity-60 mt-2"
        >
          {loading ? 'Entrando...' : 'Iniciar sesión'}
        </button>
      </form>

      <p className="text-center text-purple-400 mt-6 text-sm">
        ¿No tienes cuenta?{' '}
        <Link href="/register" className="text-amber-400 hover:text-amber-300 font-medium">Regístrate</Link>
      </p>
    </div>
  )
}
