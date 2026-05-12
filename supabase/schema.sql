-- ============================================================
-- BlackLabelAI – Full Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================

-- 1. Business profiles (one per user)
CREATE TABLE IF NOT EXISTS business_profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name        TEXT NOT NULL DEFAULT '',
  phone       TEXT DEFAULT '',
  email       TEXT DEFAULT '',
  address     TEXT DEFAULT '',
  website     TEXT DEFAULT '',
  description TEXT DEFAULT '',
  logo_url    TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Hours of operation
CREATE TABLE IF NOT EXISTS hours_of_operation (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('monday','tuesday','wednesday','thursday','friday','saturday','sunday')),
  is_open     BOOLEAN DEFAULT true,
  open_time   TEXT DEFAULT '09:00',   -- 24h format e.g. "09:00"
  close_time  TEXT DEFAULT '17:00',
  UNIQUE(user_id, day_of_week)
);

-- 3. Services / menu items
CREATE TABLE IF NOT EXISTS services (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT DEFAULT '',
  price       NUMERIC(10,2),
  category    TEXT DEFAULT 'General',
  is_active   BOOLEAN DEFAULT true,
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Call logs
CREATE TABLE IF NOT EXISTS call_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  caller_name  TEXT DEFAULT 'Unknown',
  caller_phone TEXT DEFAULT '',
  duration_sec INT DEFAULT 0,
  summary      TEXT DEFAULT '',
  status       TEXT DEFAULT 'completed' CHECK (status IN ('completed','missed','voicemail','transferred')),
  called_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Customer messages / orders
CREATE TABLE IF NOT EXISTS customer_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  customer_name  TEXT DEFAULT 'Unknown',
  customer_phone TEXT DEFAULT '',
  message      TEXT NOT NULL,
  type         TEXT DEFAULT 'message' CHECK (type IN ('message','order','appointment','inquiry')),
  status       TEXT DEFAULT 'new' CHECK (status IN ('new','read','replied','resolved')),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Row Level Security (RLS) — users can only see their own data
-- ============================================================

ALTER TABLE business_profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE hours_of_operation   ENABLE ROW LEVEL SECURITY;
ALTER TABLE services             ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_logs            ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_messages    ENABLE ROW LEVEL SECURITY;

-- business_profiles
CREATE POLICY "Users manage own profile"
  ON business_profiles FOR ALL USING (auth.uid() = user_id);

-- hours_of_operation
CREATE POLICY "Users manage own hours"
  ON hours_of_operation FOR ALL USING (auth.uid() = user_id);

-- services
CREATE POLICY "Users manage own services"
  ON services FOR ALL USING (auth.uid() = user_id);

-- call_logs
CREATE POLICY "Users manage own calls"
  ON call_logs FOR ALL USING (auth.uid() = user_id);

-- customer_messages
CREATE POLICY "Users manage own messages"
  ON customer_messages FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- Seed default hours rows when a user is created
-- (Optional: you can also do this in the app on first login)
-- ============================================================
CREATE OR REPLACE FUNCTION create_default_hours()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO hours_of_operation (user_id, day_of_week, is_open, open_time, close_time)
  VALUES
    (NEW.id, 'monday',    true,  '09:00', '17:00'),
    (NEW.id, 'tuesday',   true,  '09:00', '17:00'),
    (NEW.id, 'wednesday', true,  '09:00', '17:00'),
    (NEW.id, 'thursday',  true,  '09:00', '17:00'),
    (NEW.id, 'friday',    true,  '09:00', '17:00'),
    (NEW.id, 'saturday',  false, '10:00', '15:00'),
    (NEW.id, 'sunday',    false, '10:00', '15:00');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_default_hours();

-- ============================================================
-- Sample seed data (optional – remove if not needed)
-- Uncomment and replace USER_ID_HERE with a real user UUID
-- ============================================================
/*
INSERT INTO call_logs (user_id, caller_name, caller_phone, duration_sec, summary, status) VALUES
  ('USER_ID_HERE', 'Alice Johnson', '+14045550101', 183, 'Asked about weekend hours and pricing for the deluxe package.', 'completed'),
  ('USER_ID_HERE', 'Bob Martinez',  '+14045550102', 0,   'No answer – went to voicemail.', 'missed'),
  ('USER_ID_HERE', 'Carol Lee',     '+14045550103', 47,  'Quick inquiry about location and parking.', 'completed');

INSERT INTO customer_messages (user_id, customer_name, customer_phone, message, type, status) VALUES
  ('USER_ID_HERE', 'Alice Johnson', '+14045550101', 'Hi, I would like to book an appointment for next Tuesday at 2pm.', 'appointment', 'new'),
  ('USER_ID_HERE', 'David Kim',     '+14045550104', 'Can I order 2x the premium package for Friday delivery?', 'order', 'new');
*/
