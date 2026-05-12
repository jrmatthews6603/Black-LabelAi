'use client'
// app/(dashboard)/hours/page.tsx

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { CheckCircle } from 'lucide-react'
import type { HoursOfOperation } from '@/lib/types'

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'] as const
const DAY_LABELS: Record<string, string> = {
  monday:'Monday', tuesday:'Tuesday', wednesday:'Wednesday',
  thursday:'Thursday', friday:'Friday', saturday:'Saturday', sunday:'Sunday',
}

const DEFAULT_HOURS = DAYS.map(day => ({
  day_of_week: day,
  is_open: !['saturday','sunday'].includes(day),
  open_time: '09:00',
  close_time: '17:00',
}))

export default function HoursPage() {
  const [hours, setHours]   = useState(DEFAULT_HOURS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('hours_of_operation')
        .select('*')
        .eq('user_id', user.id)
        .order('day_of_week')

      if (data && data.length > 0) {
        // Map DB rows back to our state, preserving order
        const mapped = DAYS.map(day => {
          const row = data.find(r => r.day_of_week === day)
          return row ? {
            day_of_week: row.day_of_week,
            is_open:     row.is_open,
            open_time:   row.open_time,
            close_time:  row.close_time,
          } : DEFAULT_HOURS.find(d => d.day_of_week === day)!
        })
        setHours(mapped)
      }
      setLoading(false)
    }
    load()
  }, [])

  function updateDay(day: string, field: string, value: string | boolean) {
    setHours(prev => prev.map(h =>
      h.day_of_week === day ? { ...h, [field]: value } : h
    ))
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    setSaved(false)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const rows = hours.map(h => ({ ...h, user_id: user.id }))

    const { error } = await supabase
      .from('hours_of_operation')
      .upsert(rows, { onConflict: 'user_id,day_of_week' })

    if (error) setError(error.message)
    else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  if (loading) return <div className="text-brand-gray-text text-sm">Loading…</div>

  return (
    <div className="space-y-6">
      <div>
        <p className="text-brand-gray-text text-sm uppercase tracking-widest mb-1">Settings</p>
        <h1 className="font-display text-3xl text-white">Hours of Operation</h1>
        <p className="text-brand-gray-text text-sm mt-1">
          Your AI receptionist will tell callers these hours automatically.
        </p>
      </div>

      <Card>
        <div className="space-y-4">
          {hours.map(h => (
            <div key={h.day_of_week} className="flex items-center gap-4 py-3 border-b border-brand-gray-border last:border-0">
              {/* Toggle */}
              <button
                type="button"
                onClick={() => updateDay(h.day_of_week, 'is_open', !h.is_open)}
                className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
                  h.is_open ? 'bg-brand-gold' : 'bg-brand-gray-border'
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  h.is_open ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>

              {/* Day label */}
              <span className={`w-28 text-sm font-medium ${h.is_open ? 'text-white' : 'text-brand-gray-text'}`}>
                {DAY_LABELS[h.day_of_week]}
              </span>

              {/* Time inputs */}
              {h.is_open ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="time"
                    value={h.open_time}
                    onChange={e => updateDay(h.day_of_week, 'open_time', e.target.value)}
                    className="bg-brand-gray-dark border border-brand-gray-border rounded px-2 py-1 text-sm text-white"
                  />
                  <span className="text-brand-gray-text text-sm">to</span>
                  <input
                    type="time"
                    value={h.close_time}
                    onChange={e => updateDay(h.day_of_week, 'close_time', e.target.value)}
                    className="bg-brand-gray-dark border border-brand-gray-border rounded px-2 py-1 text-sm text-white"
                  />
                </div>
              ) : (
                <span className="text-brand-gray-text text-sm italic">Closed</span>
              )}
            </div>
          ))}
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded px-3 py-2 mt-4">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 mt-6">
          <Button onClick={handleSave} loading={saving}>Save Hours</Button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-emerald-400">
              <CheckCircle className="w-4 h-4" /> Saved!
            </span>
          )}
        </div>
      </Card>
    </div>
  )
}
