'use client'
// app/(dashboard)/services/page.tsx

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input, { Textarea } from '@/components/ui/Input'
import { Plus, Trash2, Pencil, CheckCircle, X } from 'lucide-react'
import type { Service } from '@/lib/types'

const BLANK: Partial<Service> = { name: '', description: '', price: undefined, category: 'General', is_active: true }

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState<Partial<Service>>(BLANK)
  const [editId, setEditId]     = useState<string | null>(null)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => { loadServices() }, [])

  async function loadServices() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('services')
      .select('*')
      .eq('user_id', user.id)
      .order('sort_order', { ascending: true })

    setServices(data || [])
    setLoading(false)
  }

  function openNew() {
    setForm(BLANK)
    setEditId(null)
    setShowForm(true)
  }

  function openEdit(s: Service) {
    setForm({ ...s })
    setEditId(s.id)
    setShowForm(true)
  }

  function cancelForm() {
    setShowForm(false)
    setForm(BLANK)
    setEditId(null)
    setError('')
  }

  async function handleSave() {
    if (!form.name?.trim()) { setError('Service name is required.'); return }
    setSaving(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (editId) {
      await supabase.from('services').update({
        name: form.name, description: form.description, price: form.price ?? null,
        category: form.category, is_active: form.is_active,
      }).eq('id', editId)
    } else {
      await supabase.from('services').insert({
        user_id: user.id,
        name: form.name, description: form.description, price: form.price ?? null,
        category: form.category, is_active: form.is_active,
        sort_order: services.length,
      })
    }

    await loadServices()
    cancelForm()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this service?')) return
    await supabase.from('services').delete().eq('id', id)
    setServices(prev => prev.filter(s => s.id !== id))
  }

  async function toggleActive(s: Service) {
    await supabase.from('services').update({ is_active: !s.is_active }).eq('id', s.id)
    setServices(prev => prev.map(x => x.id === s.id ? { ...x, is_active: !x.is_active } : x))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-brand-gray-text text-sm uppercase tracking-widest mb-1">Settings</p>
          <h1 className="font-display text-3xl text-white">Services & Menu</h1>
          <p className="text-brand-gray-text text-sm mt-1">
            Your AI receptionist can quote these services to callers.
          </p>
        </div>
        <Button onClick={openNew} className="flex-shrink-0">
          <Plus className="w-4 h-4" /> Add Service
        </Button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <Card title={editId ? 'Edit Service' : 'New Service'}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Service Name *" placeholder="e.g. Oil Change" value={form.name || ''} onChange={e => setForm(p => ({...p, name: e.target.value}))} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Description" placeholder="Brief description of this service" value={form.description || ''} onChange={e => setForm(p => ({...p, description: e.target.value}))} />
            </div>
            <Input label="Price (optional)" type="number" placeholder="0.00" value={form.price ?? ''} onChange={e => setForm(p => ({...p, price: e.target.value ? parseFloat(e.target.value) : undefined}))} />
            <Input label="Category" placeholder="e.g. Maintenance" value={form.category || ''} onChange={e => setForm(p => ({...p, category: e.target.value}))} />
          </div>
          {error && <p className="text-sm text-red-400 mt-3">{error}</p>}
          <div className="flex gap-3 mt-5">
            <Button onClick={handleSave} loading={saving}>Save</Button>
            <Button variant="ghost" onClick={cancelForm}><X className="w-4 h-4" /> Cancel</Button>
          </div>
        </Card>
      )}

      {/* Services list */}
      <Card>
        {loading ? (
          <p className="text-brand-gray-text text-sm">Loading…</p>
        ) : services.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-brand-gray-text text-sm mb-3">No services yet.</p>
            <Button onClick={openNew} variant="outline" size="sm"><Plus className="w-4 h-4" /> Add your first service</Button>
          </div>
        ) : (
          <div className="space-y-3">
            {services.map(s => (
              <div key={s.id} className="flex items-center gap-4 p-3 rounded-lg border border-brand-gray-border hover:border-brand-gold/20 transition-colors">
                {/* Active toggle */}
                <button
                  onClick={() => toggleActive(s)}
                  className={`w-8 h-4 rounded-full flex-shrink-0 transition-colors ${s.is_active ? 'bg-brand-gold' : 'bg-brand-gray-border'}`}
                >
                  <span className={`block w-3 h-3 bg-white rounded-full shadow mx-0.5 transition-transform ${s.is_active ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${s.is_active ? 'text-white' : 'text-brand-gray-text'}`}>{s.name}</span>
                    {s.category && <span className="text-xs px-2 py-0.5 rounded-full bg-brand-gold/10 text-brand-gold border border-brand-gold/20">{s.category}</span>}
                  </div>
                  {s.description && <p className="text-xs text-brand-gray-text truncate mt-0.5">{s.description}</p>}
                </div>

                {s.price != null && (
                  <span className="text-sm text-brand-gold font-medium flex-shrink-0">
                    ${Number(s.price).toFixed(2)}
                  </span>
                )}

                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(s)} className="p-1.5 rounded text-brand-gray-text hover:text-white hover:bg-white/5 transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded text-brand-gray-text hover:text-red-400 hover:bg-red-900/20 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
