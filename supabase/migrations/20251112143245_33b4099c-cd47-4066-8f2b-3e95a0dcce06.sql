-- Phase 1: Add detail_theme column to hearing_history
ALTER TABLE hearing_history 
ADD COLUMN detail_theme text;

-- Phase 2: Clean theme names - Remove Roman numerals from major_theme
UPDATE themes 
SET major_theme = REGEXP_REPLACE(major_theme, '^[IVX]+\.\s*', '', 'g');

UPDATE hearing_history 
SET major_theme = REGEXP_REPLACE(major_theme, '^[IVX]+\.\s*', '', 'g');

-- Remove numbers from middle_theme
UPDATE themes 
SET middle_theme = REGEXP_REPLACE(middle_theme, '^\d+\.\s*', '', 'g');

-- Remove numbers from detail_theme (patterns like "1-1. " or "1. ")
UPDATE themes 
SET detail_theme = REGEXP_REPLACE(detail_theme, '^\d+-?\d*\.\s*', '', 'g');