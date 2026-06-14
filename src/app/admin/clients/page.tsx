'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, Stamp } from 'lucide-react'
import { STAMPS_PER_CARD } from '@/lib/constants'

export default function AdminClientsPage() {
  const [clients, setClients] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [stamping, setStamping] = useState<string | null>(null)

  const loadClients = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('profiles')
      .select(`*, stamp_cards(stamps, id, redeemed)`)
      .eq('role', 'client')
      .order('full_name')
    setClients(data ?? [])
    setLoading(false)
  }

  useEffect(() => { loadClients() }, [])

  const addStamp = async (clientId: string) => {
    setStamping(clientId)
    const supabase = createClient()

    const client = clients.find(c => c.id === clientId)
    const activeCard = client?.stamp_cards?.find((c: any) => !c.redeemed)

    if (!activeCard) {
      await supabase.from('stamp_cards').insert({ user_id: clientId, stamps: 1 })
    } else if (activeCard.stamps + 1 >= STAMPS_PER_CARD) {
      await supabase.from('stamp_cards').update({ stamps: STAMPS_PER_CARD, redeemed: true }).eq('id', activeCard.id)
      await supabase.from('stamp_cards').insert({ user_id: clientId, stamps: 0 })
    } else {
      await supabase.from('stamp_cards').update({ stamps: activeCard.stamps + 1 }).eq('id', activeCard.id)
    }

    await supabase.from('profiles').update({
      total_visits: (client?.total_visits ?? 0) + 1,
      points: (client?.points ?? 0) + 10,
    }).eq('id', clientId)

    await loadClients()
    setStamping(null)
  }

  const filtered = clients.filter(c =>
    (c.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (c.email ?? '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center pt-20"><div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Clientes</h1>
        <span className="text-purple-400 text-sm">{clients.length} registrados</span>
      </div>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nombre o email..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-purple-950/60 border border-purple-700/50 text-white placeholder-purple-600 focus:outline-none focus:border-amber-500/50 text-sm"
        />
      </div>
      <div className="space-y-2">
        {filtered.map(client => {
          const activeCard = client.stamp_cards?.find((c: any) => !c.redeemed)
          const stamps = activeCard?.stamps ?? 0
          return (
            <div key={client.id} className="rounded-xl border border-purple-800/30 bg-purple-950/40 p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center font-bold text-white shrink-0">
                {(client.full_name || '?')[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white text-sm">{client.full_name || '—'}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-purple-400">{client.total_visits ?? 0} visitas</span>
                  <span className="text-xs text-amber-400">{client.points ?? 0} puntos</span>
                  <span className="text-xs text-purple-500">{stamps}/{STAMPS_PER_CARD} sellos</span>
                </div>
              </div>
              <button
                onClick={() => addStamp(client.id)}
                disabled={stamping === client.id}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 text-sm font-semibold transition-all active:scale-95 disabled:opacity-60 shrink-0"
              >
                <Stamp size={14} />
                {stamping === client.id ? '...' : 'Sellar'}
              </button>
            </div>
          )
        })}
        {filtered.length === 0 && <p className="text-purple-500 text-center py-10">Sin resultados</p>}
      </div>
    </div>
  )
}
