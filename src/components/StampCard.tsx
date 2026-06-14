'use client'
import { STAMPS_PER_CARD, STAMP_EMOJI } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface StampCardProps {
  stamps: number
  totalCompleted: number
}

export default function StampCard({ stamps, totalCompleted }: StampCardProps) {
  return (
    <div className="rounded-2xl border border-purple-800/50 bg-gradient-to-br from-purple-950/80 to-indigo-950/80 p-6 purple-glow">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold text-purple-200">Tarjeta de Sellos</h2>
        <span className="text-xs text-amber-400 font-medium bg-amber-400/10 px-2 py-1 rounded-full">
          {totalCompleted} completadas
        </span>
      </div>
      <p className="text-sm text-purple-400 mb-5">
        Consigue {STAMPS_PER_CARD} sellos y llévate una shisha gratis 🎁
      </p>

      <div className="grid grid-cols-5 gap-3">
        {Array.from({ length: STAMPS_PER_CARD }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'aspect-square rounded-xl flex items-center justify-center text-xl transition-all duration-300',
              i < stamps
                ? 'bg-gradient-to-br from-amber-500 to-amber-700 gold-glow scale-105'
                : 'bg-purple-900/40 border border-purple-800/40'
            )}
          >
            {i < stamps ? STAMP_EMOJI : (
              <span className="text-purple-700 text-sm font-bold">{i + 1}</span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm text-purple-400">
          {stamps < STAMPS_PER_CARD
            ? `Te faltan ${STAMPS_PER_CARD - stamps} sellos`
            : '¡Tarjeta completa! Habla con el staff'}
        </span>
        <span className="text-2xl font-bold text-amber-400">{stamps}/{STAMPS_PER_CARD}</span>
      </div>

      {stamps >= STAMPS_PER_CARD && (
        <div className="mt-4 rounded-xl bg-amber-500/20 border border-amber-500/40 p-3 text-center">
          <p className="text-amber-300 font-semibold">🎉 ¡Shisha gratis lista para canjear!</p>
          <p className="text-amber-400/70 text-xs mt-1">Muestra esta pantalla al staff</p>
        </div>
      )}
    </div>
  )
}
