-- =====================================================
-- Ejaar Complete Database Schema - IDEMPOTENT
-- Safe to run multiple times without errors
-- =====================================================

-- =====================================================
-- USERS TABLE (Custom Auth)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Login credentials
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Profile information
    name VARCHAR(255),
    phone VARCHAR(50),
    
    -- Account status
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- Index for faster email lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- =====================================================
-- APPLICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS applications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Link to user (optional - for logged in users)
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Identity Information
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    marital_status VARCHAR(50) DEFAULT 'single',
    
    -- Financial Information
    income NUMERIC NOT NULL,
    rent NUMERIC NOT NULL,
    
    -- Document Information
    nin VARCHAR(50),
    
    -- Document URLs (stored in Supabase Storage)
    id_recto_url TEXT,
    id_verso_url TEXT,
    payslip_1_url TEXT,
    payslip_2_url TEXT,
    payslip_3_url TEXT,
    bank_statement_url TEXT,
    
    -- Eligibility Results
    is_eligible BOOLEAN DEFAULT false,
    eligibility_ratio NUMERIC,
    
    -- Application Status
    status VARCHAR(50) DEFAULT 'pending',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Admin notes
    admin_notes TEXT
);

-- Add user_id column if it doesn't exist (for existing tables)
ALTER TABLE applications ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_applications_email ON applications(email);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first
DROP POLICY IF EXISTS "Allow public inserts" ON applications;
DROP POLICY IF EXISTS "Service role full access" ON applications;
DROP POLICY IF EXISTS "Allow public inserts" ON users;
DROP POLICY IF EXISTS "Service role full access" ON users;

-- Applications policies
CREATE POLICY "Allow public inserts" ON applications
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

CREATE POLICY "Service role full access" ON applications
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Users policies
CREATE POLICY "Allow public inserts" ON users
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

CREATE POLICY "Service role full access" ON users
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- =====================================================
-- TRIGGERS
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Applications trigger
DROP TRIGGER IF EXISTS update_applications_updated_at ON applications;
CREATE TRIGGER update_applications_updated_at
    BEFORE UPDATE ON applications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Users trigger
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STORAGE BUCKET SETUP (Manual in Supabase Dashboard)
-- 1. Go to Storage > Create bucket
-- 2. Name: "documents"
-- 3. Public: Yes
-- =====================================================

-- =====================================================
-- DONE! Schema is ready.
-- =====================================================
