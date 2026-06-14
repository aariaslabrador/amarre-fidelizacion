import BottomNav from '@/components/BottomNav'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen max-w-md mx-auto">
      <main className="pb-20 px-4 pt-6">{children}</main>
      <BottomNav />
    </div>
  )
}
