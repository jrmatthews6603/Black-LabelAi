'use client'
// app/(dashboard)/messages/page.tsx

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { MessageSquare, Calendar, ShoppingBag, HelpCircle } from 'lucide-react'
import type { CustomerMessage } from '@/lib/types'

const TYPE_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  message:     { label: 'Message',     icon: MessageSquare, color: 'text-blue-400   bg-blue-900/20   border-blue-800' },
  order:       { label: 'Order',       icon: ShoppingBag,   color: 'text-brand-gold bg-brand-gold/10 border-brand-gold/30' },
  appointment: { label: 'Appointment', icon: Calendar,      color: 'text-purple-400 bg-purple-900/20 border-purple-800' },
  inquiry:     { label: 'Inquiry',     icon: HelpCircle,    color: 'text-cyan-400   bg-cyan-900/20   border-cyan-800' },
}

const STATUS_ORDER = ['new','read','replied','resolved'] as const

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<CustomerMessage[]>([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState<'all'|'new'|'read'|'replied'|'resolved'>('all')

  useEffect(() => { loadMessages() }, [])

  async function loadMessages() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('customer_messages')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setMessages(data || [])
    setLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('customer_messages').update({ status }).eq('id', id)
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status: status as CustomerMessage['status'] } : m))
  }

  async function deleteMessage(id: string) {
    if (!confirm('Delete this message?')) return
    await supabase.from('customer_messages').delete().eq('id', id)
    setMessages(prev => prev.filter(m => m.id !== id))
  }

  const filtered = filter === 'all' ? messages : messages.filter(m => m.status === filter)
  const newCount = messages.filter(m => m.status === 'new').length

  return (
    <div className="space-y-6">
      <div>
        <p className="text-brand-gray-text text-sm uppercase tracking-widest mb-1">Inbox</p>
        <h1 className="font-display text-3xl text-white">
          Messages & Orders
          {newCount > 0 && (
            <span className="ml-3 text-sm font-body bg-brand-gold text-black rounded-full px-2.5 py-0.5">
              {newCount} new
            </span>
          )}
        </h1>
        <p className="text-brand-gray-text text-sm mt-1">Messages collected by your AI receptionist.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all','new','read','replied','resolved'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-medium capitalize border transition-colors ${
              filter === f
                ? 'bg-brand-gold text-black border-brand-gold'
                : 'border-brand-gray-border text-brand-gray-text hover:border-brand-gold/40'
            }`}
          >
            {f} ({f === 'all' ? messages.length : messages.filter(m => m.status === f).length})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <Card><p className="text-brand-gray-text text-sm">Loading…</p></Card>
        ) : filtered.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <MessageSquare className="w-10 h-10 text-brand-gray-text mx-auto mb-3" />
              <p className="text-brand-gray-text text-sm">No messages found.</p>
            </div>
          </Card>
        ) : (
          filtered.map(msg => {
            const meta = TYPE_META[msg.type]
            const Icon = meta.icon
            const isNew = msg.status === 'new'
            return (
              <Card key={msg.id} className={isNew ? 'border-brand-gold/20' : ''}>
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg border flex-shrink-0 ${meta.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{msg.customer_name}</span>
                        {isNew && <span className="text-xs bg-brand-gold text-black px-1.5 py-0.5 rounded">NEW</span>}
                        <span className={`text-xs px-2 py-0.5 rounded border ${meta.color}`}>{meta.label}</span>
                      </div>
                      <span className="text-xs text-brand-gray-text flex-shrink-0">{timeAgo(msg.created_at)}</span>
                    </div>
                    <p className="text-xs text-brand-gray-text mb-2">{msg.customer_phone}</p>
                    <p className="text-sm text-white/80 leading-relaxed">{msg.message}</p>

                    {/* Status actions */}
                    <div className="flex items-center gap-2 mt-4 flex-wrap">
                      {STATUS_ORDER.map(s => (
                        <button
                          key={s}
                          onClick={() => updateStatus(msg.id, s)}
                          className={`text-xs px-2.5 py-1 rounded border capitalize transition-colors ${
                            msg.status === s
                              ? 'bg-brand-gold/20 text-brand-gold border-brand-gold/40'
                              : 'border-brand-gray-border text-brand-gray-text hover:border-brand-gold/30'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                      <button
                        onClick={() => deleteMessage(msg.id)}
                        className="text-xs px-2.5 py-1 rounded border border-red-800 text-red-400 hover:bg-red-900/20 transition-colors ml-auto"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
