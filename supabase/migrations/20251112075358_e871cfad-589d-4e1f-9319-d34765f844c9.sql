-- Create agencies table
CREATE TABLE public.agencies (
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  manager_name TEXT NOT NULL,
  avatar_url TEXT,
  
  -- Staff information
  staff_count INTEGER,
  average_age NUMERIC,
  average_tenure NUMERIC,
  
  -- Business information
  business_type TEXT,
  main_products TEXT[],
  annual_anp NUMERIC,
  annual_contracts INTEGER,
  
  -- Personal information for icebreaker
  hobbies TEXT[],
  family_structure TEXT,
  local_topics TEXT[],
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;

-- Create policies for agencies
CREATE POLICY "Agencies are viewable by everyone"
ON public.agencies
FOR SELECT
USING (true);

CREATE POLICY "Agencies are insertable by everyone"
ON public.agencies
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Agencies are updatable by everyone"
ON public.agencies
FOR UPDATE
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_agencies_updated_at
BEFORE UPDATE ON public.agencies
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Modify conversation_topics table: remove theme_id and add theme_ids array
ALTER TABLE public.conversation_topics
DROP COLUMN IF EXISTS theme_id,
ADD COLUMN theme_ids UUID[] DEFAULT '{}';