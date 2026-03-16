-- ============================================================
-- PHASE 2: LEGAL SaaS SCHEMA UPDATES
-- ============================================================

-- 1) UPDATE ENUM TYPES
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'client';

-- 2) HEARINGS TABLE
CREATE TABLE IF NOT EXISTS public.hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  hearing_date TIMESTAMPTZ NOT NULL,
  court TEXT,
  judge TEXT,
  purpose TEXT,
  status TEXT DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hearings ENABLE ROW LEVEL SECURITY;

-- 3) CALENDAR EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  location TEXT,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- 4) NOTES TABLE
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- 5) UPDATE PROFILES (Link to client)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL;

-- 6) RLS POLICIES FOR NEW TABLES

-- HEARINGS
CREATE POLICY "Tenant members can view hearings" ON public.hearings FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant admins/staff can manage hearings" ON public.hearings FOR ALL USING (
  public.user_belongs_to_tenant(auth.uid(), tenant_id) AND (public.has_role(auth.uid(), 'advocate_admin') OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'))
);

-- CALENDAR EVENTS
CREATE POLICY "Users can view own or tenant calendar events" ON public.calendar_events FOR SELECT USING (user_id = auth.uid() OR public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Users can manage own calendar events" ON public.calendar_events FOR ALL USING (user_id = auth.uid());

-- NOTES
CREATE POLICY "Tenant members can view public notes" ON public.notes FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id) AND (is_private = false OR author_id = auth.uid()));
CREATE POLICY "Tenant members can manage own notes" ON public.notes FOR ALL USING (author_id = auth.uid());

-- UPDATING CASE RLS FOR CLIENTS
CREATE POLICY "Clients can view their own cases" ON public.cases FOR SELECT USING (
  client_id IN (SELECT client_id FROM public.profiles WHERE user_id = auth.uid())
);

-- UPDATING DOCUMENT RLS FOR CLIENTS
CREATE POLICY "Clients can view their own documents" ON public.documents FOR SELECT USING (
  client_id IN (SELECT client_id FROM public.profiles WHERE user_id = auth.uid())
);

-- 7) TRIGGERS FOR UPDATED_AT
CREATE TRIGGER update_hearings_updated_at BEFORE UPDATE ON public.hearings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON public.calendar_events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON public.notes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
