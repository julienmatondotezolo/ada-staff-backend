-- Add receive_notifications flag to employees (default true)
ALTER TABLE employees ADD COLUMN IF NOT EXISTS receive_notifications BOOLEAN NOT NULL DEFAULT true;
