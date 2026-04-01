-- Add language column to employees (default 'nl' for Dutch)
ALTER TABLE employees ADD COLUMN IF NOT EXISTS language VARCHAR(5) NOT NULL DEFAULT 'nl';
