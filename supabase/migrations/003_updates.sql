-- Allow 'onepeak' as expense payer
ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_paid_by_check;
ALTER TABLE expenses ADD CONSTRAINT expenses_paid_by_check
  CHECK (paid_by IN ('abdel', 'zakaria', 'onepeak'));

-- Add monthly amount to clients (for mixed contracts)
ALTER TABLE clients ADD COLUMN IF NOT EXISTS monthly_amount numeric(10,2);
