'use client'
// app/(dashboard)/profile/page.tsx

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input, { Textarea } from '@/components/ui/Input'
import { CheckCircle } from 'lucide-react'

export default function ProfilePage() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', address: '', website: '', description: '',
  })
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (data) {
        setForm({
          name:        data.name || '',
          phone:       data.phone || '',
          email:       data.email || '',
          address:     data.address || '',
          website:     data.website || '',
          description: data.description || '',
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  function handleChange(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Upsert: insert if not exists, update if exists
    const { error } = await supabase
      .from('business_profiles')
      .upsert({
        user_id:     user.id,
        ...form,
        updated_at:  new Date().toISOString(),
      }, { onConflict: 'user_id' })

    if (error) {
      setError(error.message)
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  if (loading) {
    return <div className="text-brand-gray-text text-sm">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-brand-gray-text text-sm uppercase tracking-widest mb-1">Settings</p>
        <h1 className="font-display text-3xl text-white">Business Profile</h1>
        <p className="text-brand-gray-text text-sm mt-1">
          This information is used by your AI receptionist to answer caller questions.
        </p>
      </div>

      <form onSubmit={handleSave}>
        <Card>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Business Name"
                placeholder="e.g. Sunrise Dental"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                required
              />
            </div>
            <Input
              label="Phone Number"
              placeholder="+1 (404) 555-0100"
              value={form.phone}
              onChange={e => handleChange('phone', e.target.value)}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="hello@yourbusiness.com"
              value={form.email}
              onChange={e => handleChange('email', e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="Address"
                placeholder="123 Main St, Atlanta, GA 30301"
                value={form.address}
                onChange={e => handleChange('address', e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Website"
                placeholder="https://yourbusiness.com"
                value={form.website}
                onChange={e => handleChange('website', e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Textarea
                label="Business Description"
                placeholder="Briefly describe what your business does. The AI uses this to answer customer questions."
                value={form.description}
                onChange={e => handleChange('description', e.target.value)}
                rows={4}
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded px-3 py-2 mt-4">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 mt-6">
            <Button type="submit" loading={saving}>
              Save Profile
            </Button>
            {saved && (
              <span className="flex items-center gap-1.5 text-sm text-emerald-400">
                <CheckCircle className="w-4 h-4" /> Saved!
              </span>
            )}
          </div>
        </Card>
      </form>
    </div>
  )
}
