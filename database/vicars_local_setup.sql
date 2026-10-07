-- DCORAMED LOCAL - OFFICIAL FOR VICARS
-- Matches Section 2 & 3 of your setup guide
-- Run this inside Docker PostgreSQL 15

CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS hospitals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hospital_id TEXT DEFAULT 'vicars_001',
  full_name TEXT NOT NULL,
  phone TEXT,
  gender TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS encounters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hospital_id TEXT DEFAULT 'vicars_001',
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_name TEXT,
  notes TEXT,
  diagnosis TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vitals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id),
  bp TEXT,
  temperature DECIMAL,
  pulse INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id),
  drug_name TEXT,
  dosage TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id),
  amount DECIMAL(10,2) DEFAULT 0,
  status TEXT DEFAULT 'unpaid',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action TEXT,
  table_name TEXT,
  user_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO hospitals (id, name) VALUES ('vicars_001', 'Vicar Hospital') ON CONFLICT DO NOTHING;
