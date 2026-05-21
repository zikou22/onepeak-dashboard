-- Run this in the Supabase SQL Editor
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS paid boolean NOT NULL DEFAULT false;
