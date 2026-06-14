'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Gift, Users, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/rewards', label: 'Premios', icon: Gift },
  { href: '/referrals', label: 'Amigos', icon: Users },
  { href: '/profile', label: 'Perfil', icon: User },
]

export default function BottomNav() {
  const pathname = usePathname()
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-purple-800/40 bg-[#0f0a1e]/95 backdrop-blur-md">
      <div className="max-w-md mx-auto flex">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors',
                active ? 'text-amber-400' : 'text-purple-500 hover:text-purple-300'
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
