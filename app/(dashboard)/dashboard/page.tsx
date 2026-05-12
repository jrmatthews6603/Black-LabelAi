'use client'
// app/(dashboard)/dashboard/page.tsx
// The main overview page showing key stats at a glance.

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Card from '@/components/ui/Card'
import { PhoneCall, MessageSquare, ListChecks, Clock, TrendingUp, AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface Stats {
  totalCalls: number
  missedCalls: number
  newMessages: number
  totalServices: number
}

export default function DashboardPage() {
  const [stats, setStats]   = useState<Stats>({ totalCalls: 0, missedCalls: 0, newMessages: 0, totalServices: 0 })
  const [recentCalls, setRecentCalls] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [businessName, setBusinessName] = useState('')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Fetch all stats in parallel
      const [callsRes, messagesRes, servicesRes, profileRes, recentRes] = await Promise.all([
        supabase.from('call_logs').select('status').eq('user_id', user.id),
        supabase.from('customer_messages').select('status').eq('user_id', user.id).eq('status', 'new'),
        supabase.from('services').select('id').eq('user_id', user.id).eq('is_active', true),
        supabase.from('business_profiles').select('name').eq('user_id', user.id).single(),
        supabase.from('call_logs').select('*').eq('user_id', user.id).order('called_at', { ascending: false }).limit(5),
      ])

      const calls = callsRes.data || []
      setStats({
        totalCalls:    calls.length,
        missedCalls:   calls.filter(c => c.status === 'missed').length,
        newMessages:   messagesRes.data?.length || 0,
        totalServices: servicesRes.data?.length || 0,
      })
      setBusinessName(profileRes.data?.name || 'Your Business')
      setRecentCalls(recentRes.data || [])
      setLoading(false)
    }
    load()
  }, [])

  const statCards = [
    { label: 'Total Calls',    value: stats.totalCalls,    icon: PhoneCall,    href: '/calls',    color: 'text-brand-gold' },
    { label: 'Missed Calls',   value: stats.missedCalls,   icon: AlertCircle,  href: '/calls',    color: 'text-red-400' },
    { label: 'New Messages',   value: stats.newMessages,   icon: MessageSquare,href: '/messages', color: 'text-blue-400' },
    { label: 'Active Services',value: stats.totalServices, icon: ListChecks,   href: '/services', color: 'text-emerald-400' },
  ]

  const statusColors: Record<string, string> = {
    completed:   'text-emerald-400 bg-emerald-900/30',
    missed:      'text-red-400 bg-red-900/30',
    voicemail:   'text-yellow-400 bg-yellow-900/30',
    transferred: 'text-blue-400 bg-blue-900/30',
  }

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${String(s).padStart(2, '0')}`
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-brand-gray-text text-sm uppercase tracking-widest mb-1">Overview</p>
        <h1 className="font-display text-3xl text-white">
          {loading ? 'Loading…' : businessName}
        </h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4">
        {statCards.map(({ label, value, icon: Icon, href, color }) => (
          <Link href={href} key={label}>
            <Card className="hover:border-brand-gold/30 transition-colors cursor-pointer group">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-brand-gray-text text-xs uppercase tracking-wider mb-2">{label}</p>
                  <p className={`text-3xl font-display ${color}`}>
                    {loading ? '—' : value}
                  </p>
                </div>
                <div className={`p-2 rounded-lg bg-white/5 ${color} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Links */}
      <Card title="Quick Actions">
        <div className="grid grid-cols-3 gap-3">
          {[
            { href: '/profile',  icon: TrendingUp, label: 'Edit Profile' },
            { href: '/hours',    icon: Clock,      label: 'Set Hours' },
            { href: '/services', icon: ListChecks, label: 'Add Service' },
          ].map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-2 p-4 rounded-lg border border-brand-gray-border hover:border-brand-gold/40 hover:bg-brand-gold/5 transition-all group"
            >
              <Icon className="w-5 h-5 text-brand-gold group-hover:scale-110 transition-transform" />
              <span className="text-xs text-brand-gray-text group-hover:text-white transition-colors">{label}</span>
            </Link>
          ))}
        </div>
      </Card>

      {/* Recent Calls */}
      <Card title="Recent Calls" subtitle="Last 5 incoming calls">
        {loading ? (
          <p className="text-brand-gray-text text-sm">Loading…</p>
        ) : recentCalls.length === 0 ? (
          <p className="text-brand-gray-text text-sm">No calls yet. They'll appear here once your AI receptionist starts receiving calls.</p>
        ) : (
          <div className="space-y-3">
            {recentCalls.map(call => (
              <div key={call.id} className="flex items-center justify-between py-2 border-b border-brand-gray-border last:border-0">
                <div>
                  <p className="text-sm text-white">{call.caller_name}</p>
                  <p className="text-xs text-brand-gray-text">{call.caller_phone} · {formatDuration(call.duration_sec)}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded capitalize ${statusColors[call.status]}`}>
                  {call.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
