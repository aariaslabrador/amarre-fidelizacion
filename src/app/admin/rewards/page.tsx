'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2 } from 'lucide-react'

export default function AdminRewardsPage() {
  const [rewards, setRewards] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', points_cost: 100, emoji: '🎁' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('rewards').select('*').order('points_cost')
    setRewards(data ?? [])
  }

  useEffect(() => { load() }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const supabase = createClient()
    await supabase.from('rewards').insert({ ...form, active: true })
    await load()
    setForm({ name: '', description: '', points_cost: 100, emoji: '🎁' })
    setShowForm(false)
    setSaving(false)
  }

  const toggle = async (id: string, active: boolean) => {
    const supabase = createClient()
    await supabase.from('rewards').update({ active: !active }).eq('id', id)
    await load()
  }

  const del = async (id: string) => {
    if (!confirm('¿Eliminar este premio?')) return
    const supabase = createClient()
    await supabase.from('rewards').delete().eq('id', id)
    await load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Premios</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-sm font-semibold transition-all"
        >
          <Plus size={16} /> Nuevo premio
        </button>
      </div>

      {showForm && (
        <form onSubmit={save} className="rounded-2xl border border-purple-700/40 bg-purple-950/50 p-5 space-y-4">
          <h2 className="text-purple-200 font-semibold">Nuevo premio</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-purple-400 mb-1 block">Emoji</label>
              <input value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))}
                className="w-full rounded-xl bg-purple-900/50 border border-purple-700/40 px-3 py-2 text-white text-lg focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-purple-400 mb-1 block">Puntos necesarios</label>
              <input type="number" value={form.points_cost} onChange={e => setForm(f => ({ ...f, points_cost: +e.target.value }))} required
                className="w-full rounded-xl bg-purple-900/50 border border-purple-700/40 px-3 py-2 text-white focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs text-purple-400 mb-1 block">Nombre del premio</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
              className="w-full rounded-xl bg-purple-900/50 border border-purple-700/40 px-3 py-2 text-white focus:outline-none" placeholder="Ej: Shisha gratis" />
          </div>
          <div>
            <label className="text-xs text-purple-400 mb-1 block">Descripción</label>
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full rounded-xl bg-purple-900/50 border border-purple-700/40 px-3 py-2 text-white focus:outline-none" placeholder="Descripción breve" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-semibold text-sm disabled:opacity-60">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl border border-purple-700/40 text-purple-400 text-sm hover:bg-purple-900/30">
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {rewards.map(r => (
          <div key={r.id} className="rounded-xl border border-purple-800/30 bg-purple-950/40 p-4 flex items-center gap-4">
            <span className="text-2xl">{r.emoji}</span>
            <div className="flex-1">
              <p className="text-white font-medium text-sm">{r.name}</p>
              <p className="text-purple-400 text-xs">{r.description} · <span className="text-amber-400">{r.points_cost} pts</span></p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggle(r.id, r.active)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${r.active ? 'bg-green-900/40 text-green-400 border border-green-700/30' : 'bg-purple-900/40 text-purple-500 border border-purple-700/30'}`}>
                {r.active ? 'Activo' : 'Inactivo'}
              </button>
              <button onClick={() => del(r.id)} className="text-red-500 hover:text-red-400 p-1"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {rewards.length === 0 && <p className="text-purple-500 text-center py-10">No hay premios creados aún</p>}
      </div>
    </div>
  )
}
