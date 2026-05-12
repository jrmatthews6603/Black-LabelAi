'use client'
// app/(dashboard)/calls/page.tsx

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { PhoneCall, PhoneMissed, PhoneForwarded, Voicemail } from 'lucide-react'
import type { CallLog } from '@/lib/types'

const STATUS_META: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  completed:   { label: 'Completed',   color: 'text-emerald-400 bg-emerald-900/30 border-emerald-800',  icon: PhoneCall },
  missed:      { label: 'Missed',      color: 'text-red-400    bg-red-900/30    border-red-800',         icon: PhoneMissed },
  voicemail:   { label: 'Voicemail',   color: 'text-yellow-400 bg-yellow-900/30 border-yellow-800',     icon: Voicemail },
  transferred: { label: 'Transferred', color: 'text-blue-400   bg-blue-900/30   border-blue-800',       icon: PhoneForwarded },
}

type Filter = 'all' | 'completed' | 'missed' | 'voicemail' | 'transferred'

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export default function CallsPage() {
  const [calls, setCalls]     = useState<CallLog[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState<Filter>('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('call_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('called_at', { ascending: false })
      setCalls(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const filtered = filter === 'all' ? calls : calls.filter(c => c.status === filter)

  const counts: Record<string, number> = {
    all: calls.length,
    completed: calls.filter(c => c.status === 'completed').length,
    missed: calls.filter(c => c.status === 'missed').length,
    voicemail: calls.filter(c => c.status === 'voicemail').length,
    transferred: calls.filter(c => c.status === 'transferred').length,
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-brand-gray-text text-sm uppercase tracking-widest mb-1">Logs</p>
        <h1 className="font-display text-3xl text-white">Call Log</h1>
        <p className="text-brand-gray-text text-sm mt-1">Every call handled by your AI receptionist.</p>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(['all','completed','missed','voicemail','transferred'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-medium capitalize border transition-colors ${
              filter === f
                ? 'bg-brand-gold text-black border-brand-gold'
                : 'border-brand-gray-border text-brand-gray-text hover:border-brand-gold/40'
            }`}
          >
            {f === 'all' ? 'All' : f} ({counts[f]})
          </button>
        ))}
      </div>

      <Card>
        {loading ? (
          <p className="text-brand-gray-text text-sm">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <PhoneCall className="w-10 h-10 text-brand-gray-text mx-auto mb-3" />
            <p className="text-brand-gray-text text-sm">No calls found.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(call => {
              const meta = STATUS_META[call.status]
              const Icon = meta.icon
              const isOpen = expanded === call.id
              return (
                <div key={call.id} className="border border-brand-gray-border rounded-lg overflow-hidden">
                  <button
                    className="w-full flex items-center gap-4 p-4 hover:bg-white/3 transition-colors text-left"
                    onClick={() => setExpanded(isOpen ? null : call.id)}
                  >
                    <div className={`p-2 rounded-full border ${meta.color} flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{call.caller_name || 'Unknown'}</p>
                      <p className="text-xs text-brand-gray-text">{call.caller_phone}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-brand-gray-text">{timeAgo(call.called_at)}</p>
                      <p className="text-xs text-brand-gray-text">{formatDuration(call.duration_sec)}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded border ${meta.color} flex-shrink-0 ml-2`}>
                      {meta.label}
                    </span>
                  </button>
                  {isOpen && call.summary && (
                    <div className="px-4 pb-4 pt-0 border-t border-brand-gray-border bg-black/20">
                      <p className="text-xs text-brand-gray-text uppercase tracking-wider mb-1 mt-3">AI Summary</p>
                      <p className="text-sm text-white/80">{call.summary}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
