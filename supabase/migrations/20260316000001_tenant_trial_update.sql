-- Add plan and trial columns to tenants
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'starter';
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS trial_start_date TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS trial_end_date TIMESTAMPTZ DEFAULT (now() + interval '3 days');
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);

-- Update RLS policies to allow owner to update their tenant info
CREATE POLICY "Owners can update their own tenant" ON public.tenants
  FOR UPDATE USING (auth.uid() = owner_id);
