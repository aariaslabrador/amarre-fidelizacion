import { createClient } from '@/lib/supabase/server'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: totalClients },
    { count: totalVisits },
    { count: totalRedemptions },
    { data: recentClients },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'client'),
    supabase.from('stamp_cards').select('stamps', { count: 'exact', head: true }),
    supabase.from('redemptions').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('full_name, created_at, points').eq('role', 'client').order('created_at', { ascending: false }).limit(5),
  ])

  const stats = [
    { label: 'Clientes totales', value: totalClients ?? 0, color: 'text-purple-300' },
    { label: 'Visitas selladas', value: totalVisits ?? 0, color: 'text-amber-400' },
    { label: 'Premios canjeados', value: totalRedemptions ?? 0, color: 'text-green-400' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        {stats.map(s => (
          <div key={s.label} className="rounded-2xl border border-purple-800/40 bg-purple-950/40 p-5">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-purple-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-purple-800/40 bg-purple-950/30 p-5">
        <h2 className="text-purple-200 font-semibold mb-4">Últimos clientes registrados</h2>
        <div className="space-y-2">
          {recentClients?.map((c, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-purple-900/40 last:border-0">
              <span className="text-purple-200 text-sm">{c.full_name || '—'}</span>
              <div className="flex items-center gap-4">
                <span className="text-amber-400 text-sm font-medium">{c.points} pts</span>
                <span className="text-purple-500 text-xs">{new Date(c.created_at).toLocaleDateString('es-ES')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
