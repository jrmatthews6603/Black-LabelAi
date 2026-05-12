'use client'
// components/Sidebar.tsx
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import clsx from 'clsx'
import {
  LayoutDashboard,
  Building2,
  Clock,
  ListChecks,
  PhoneCall,
  MessageSquare,
  LogOut,
  Bot,
} from 'lucide-react'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/profile',   label: 'Business Profile', icon: Building2 },
  { href: '/hours',     label: 'Hours',       icon: Clock },
  { href: '/services',  label: 'Services',    icon: ListChecks },
  { href: '/calls',     label: 'Call Logs',   icon: PhoneCall },
  { href: '/messages',  label: 'Messages',    icon: MessageSquare },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-60 min-h-screen bg-brand-gray-dark border-r border-brand-gray-border flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-brand-gray-border">
        <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-black" />
        </div>
        <div>
          <span className="font-display text-base text-brand-gold block leading-tight">BlackLabel</span>
          <span className="text-[10px] text-brand-gray-text tracking-widest uppercase">AI Receptionist</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded text-sm transition-all duration-150',
                active
                  ? 'bg-brand-gold/10 text-brand-gold border border-brand-gold/20'
                  : 'text-brand-gray-text hover:text-white hover:bg-white/5'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-brand-gray-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded text-sm text-brand-gray-text hover:text-red-400 hover:bg-red-900/20 w-full transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
