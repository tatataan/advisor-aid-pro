-- Add last_visit_date column to agencies table
ALTER TABLE agencies 
ADD COLUMN last_visit_date date;

-- Populate with dummy data (random dates in 2025 before 2025-11-13)
UPDATE agencies 
SET last_visit_date = '2025-01-15'::date + (random() * 300)::int
WHERE last_visit_date IS NULL;