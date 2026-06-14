'use client'
import { cn } from '@/lib/utils'

interface Reward {
  id: string
  name: string
  description: string
  points_cost: number
  emoji: string
  available: boolean
}

interface RewardCardProps {
  reward: Reward
  userPoints: number
  onRedeem: (rewardId: string) => void
}

export default function RewardCard({ reward, userPoints, onRedeem }: RewardCardProps) {
  const canRedeem = userPoints >= reward.points_cost && reward.available

  return (
    <div className={cn(
      'rounded-xl border p-4 flex items-center gap-4 transition-all',
      canRedeem
        ? 'border-amber-600/50 bg-gradient-to-r from-amber-950/40 to-amber-900/20'
        : 'border-purple-800/30 bg-purple-950/40 opacity-60'
    )}>
      <div className="text-3xl">{reward.emoji}</div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-purple-100 truncate">{reward.name}</p>
        <p className="text-sm text-purple-400 truncate">{reward.description}</p>
        <p className="text-xs text-amber-400 mt-1 font-medium">{reward.points_cost} puntos</p>
      </div>
      <button
        onClick={() => canRedeem && onRedeem(reward.id)}
        disabled={!canRedeem}
        className={cn(
          'shrink-0 px-3 py-2 rounded-lg text-sm font-semibold transition-all',
          canRedeem
            ? 'bg-amber-500 hover:bg-amber-400 text-amber-950 active:scale-95'
            : 'bg-purple-900/50 text-purple-600 cursor-not-allowed'
        )}
      >
        Canjear
      </button>
    </div>
  )
}
