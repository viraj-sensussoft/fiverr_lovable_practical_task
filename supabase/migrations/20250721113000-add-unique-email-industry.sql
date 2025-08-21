-- Add unique constraint to prevent duplicate email + industry combinations
-- This ensures a user can't submit the same industry multiple times with the same email

-- First, remove any existing duplicates (keep the most recent one)
DELETE FROM public.leads 
WHERE id NOT IN (
  SELECT DISTINCT ON (email, industry) id
  FROM public.leads
  ORDER BY email, industry, submitted_at DESC
);

-- Add unique constraint
ALTER TABLE public.leads 
ADD CONSTRAINT unique_email_industry 
UNIQUE (email, industry);

-- Add index for better performance
CREATE INDEX idx_leads_email_industry ON public.leads(email, industry);
