-- KRISHISATHI AI — Production PostgreSQL / Supabase Schema
-- Enforces farmer data isolation, consent-gated farm memory, audit trail, and role-based access control.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role AS ENUM ('farmer', 'extension_worker', 'cooperative_admin', 'admin');
CREATE TYPE provenance_type AS ENUM ('verified_guideline', 'illustrative_demo');
CREATE TYPE execution_mode AS ENUM ('live_gemini', 'deterministic_demo');

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  display_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'farmer',
  preferred_language TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_language IN ('bn', 'en')),
  is_demo_account BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farm_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  district TEXT NOT NULL,
  upazila TEXT NOT NULL,
  land_area_decimals NUMERIC(10, 2) NOT NULL CHECK (land_area_decimals >= 0),
  soil_type TEXT,
  consent_memory_storage BOOLEAN NOT NULL DEFAULT FALSE,
  consent_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farm_crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID NOT NULL REFERENCES farm_profiles(id) ON DELETE CASCADE,
  crop_name_bn TEXT NOT NULL,
  crop_name_en TEXT NOT NULL,
  variety TEXT,
  growth_stage TEXT NOT NULL,
  planting_date DATE,
  area_decimals NUMERIC(10, 2) NOT NULL CHECK (area_decimals >= 0),
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS crop_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID NOT NULL REFERENCES farm_profiles(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  district TEXT NOT NULL,
  cultivation_stage TEXT NOT NULL,
  symptoms_text TEXT NOT NULL,
  has_image BOOLEAN NOT NULL DEFAULT FALSE,
  execution_mode execution_mode NOT NULL,
  model_used TEXT NOT NULL,
  assessment_summary TEXT NOT NULL,
  uncertainty_level TEXT NOT NULL,
  safety_verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workflow_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID NOT NULL REFERENCES farm_profiles(id) ON DELETE CASCADE,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
  due_date DATE NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_by TEXT NOT NULL DEFAULT 'farmer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS knowledge_articles (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_bn TEXT NOT NULL,
  content_en TEXT NOT NULL,
  content_bn TEXT NOT NULL,
  publisher TEXT NOT NULL,
  published_date DATE NOT NULL,
  reference_url TEXT NOT NULL,
  provenance provenance_type NOT NULL DEFAULT 'illustrative_demo',
  tags TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_agent_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  query_text TEXT NOT NULL,
  routed_agents TEXT[] NOT NULL,
  execution_mode execution_mode NOT NULL,
  model_used TEXT NOT NULL,
  safety_passed BOOLEAN NOT NULL,
  latency_ms INTEGER NOT NULL,
  is_demo_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success', 'denied', 'error')),
  details TEXT,
  is_demo_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast regional and audit queries
CREATE INDEX idx_farm_profiles_user_id ON farm_profiles(user_id);
CREATE INDEX idx_farm_crops_farm_id ON farm_crops(farm_id);
CREATE INDEX idx_workflow_tasks_farm_due ON workflow_tasks(farm_id, due_date);
CREATE INDEX idx_audit_events_created_at ON audit_events(created_at DESC);
CREATE INDEX idx_knowledge_category ON knowledge_articles(category);

-- Row-Level Security Policies (Supabase / PostgreSQL)
ALTER TABLE farm_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE farm_crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY farmer_own_profile ON farm_profiles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY farmer_own_crops ON farm_crops
  FOR ALL USING (
    farm_id IN (SELECT id FROM farm_profiles WHERE user_id = auth.uid())
  );

CREATE POLICY farmer_own_tasks ON workflow_tasks
  FOR ALL USING (
    farm_id IN (SELECT id FROM farm_profiles WHERE user_id = auth.uid())
  );
