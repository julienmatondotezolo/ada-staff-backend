-- Add sort_order column to employees for custom ordering
ALTER TABLE employees ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

-- Initialize sort_order based on current alphabetical order per restaurant
WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY restaurant_id ORDER BY first_name, last_name) - 1 AS rn
  FROM employees
)
UPDATE employees SET sort_order = numbered.rn FROM numbered WHERE employees.id = numbered.id;
