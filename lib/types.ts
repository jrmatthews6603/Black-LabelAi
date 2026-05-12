// lib/types.ts
// Shared TypeScript types that match the Supabase database tables.

export interface BusinessProfile {
  id: string
  user_id: string
  name: string
  phone: string
  email: string
  address: string
  website: string
  description: string
  logo_url: string
  created_at: string
  updated_at: string
}

export interface HoursOfOperation {
  id: string
  user_id: string
  day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  is_open: boolean
  open_time: string
  close_time: string
}

export interface Service {
  id: string
  user_id: string
  name: string
  description: string
  price: number | null
  category: string
  is_active: boolean
  sort_order: number
  created_at: string
}

export interface CallLog {
  id: string
  user_id: string
  caller_name: string
  caller_phone: string
  duration_sec: number
  summary: string
  status: 'completed' | 'missed' | 'voicemail' | 'transferred'
  called_at: string
}

export interface CustomerMessage {
  id: string
  user_id: string
  customer_name: string
  customer_phone: string
  message: string
  type: 'message' | 'order' | 'appointment' | 'inquiry'
  status: 'new' | 'read' | 'replied' | 'resolved'
  created_at: string
}
