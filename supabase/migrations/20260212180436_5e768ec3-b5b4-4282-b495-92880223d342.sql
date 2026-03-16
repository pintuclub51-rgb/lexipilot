
-- ============================================================
-- SOLUGROW MULTI-TENANT LEGAL SaaS SCHEMA
-- ============================================================

-- 1) ENUM TYPES
CREATE TYPE public.app_role AS ENUM ('super_admin', 'advocate_admin', 'staff');
CREATE TYPE public.case_status AS ENUM ('active', 'pending', 'closed', 'archived');
CREATE TYPE public.client_status AS ENUM ('active', 'inactive');
CREATE TYPE public.gst_return_type AS ENUM ('gstr1', 'gstr3b', 'annual', 'other');
CREATE TYPE public.gst_filing_status AS ENUM ('pending', 'filed', 'overdue', 'na');
CREATE TYPE public.subscription_status AS ENUM ('active', 'expired', 'cancelled', 'trial');
CREATE TYPE public.notification_type AS ENUM ('hearing_reminder', 'gst_due', 'payment_due', 'system');
CREATE TYPE public.plan_tier AS ENUM ('basic', 'pro', 'enterprise');

-- 2) TENANTS
CREATE TABLE public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#6B2639',
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

-- 3) USER ROLES (links auth.users to tenants + roles)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'staff',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, tenant_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 4) PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE SET NULL,
  display_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 5) CLIENTS
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  gstin TEXT,
  pan TEXT,
  address TEXT,
  status client_status NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- 6) CASES
CREATE TABLE public.cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  case_type TEXT,
  court TEXT,
  case_number TEXT,
  next_hearing_date DATE,
  status case_status NOT NULL DEFAULT 'active',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;

-- 7) CASE TASKS
CREATE TABLE public.case_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  due_date DATE,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.case_tasks ENABLE ROW LEVEL SECURITY;

-- 8) GST RETURNS
CREATE TABLE public.gst_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  return_type gst_return_type NOT NULL,
  period TEXT NOT NULL,
  due_date DATE NOT NULL,
  filing_status gst_filing_status NOT NULL DEFAULT 'pending',
  filed_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.gst_returns ENABLE ROW LEVEL SECURITY;

-- 9) COMPLIANCE CHECKLISTS
CREATE TABLE public.compliance_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  item TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.compliance_checklists ENABLE ROW LEVEL SECURITY;

-- 10) DOCUMENTS
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  case_id UUID REFERENCES public.cases(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT DEFAULT 'application/pdf',
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- 11) SUBSCRIPTION PLANS (platform-level)
CREATE TABLE public.plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  tier plan_tier NOT NULL UNIQUE,
  price_inr INTEGER NOT NULL,
  price_usd INTEGER,
  max_clients INTEGER,
  max_cases INTEGER,
  storage_gb INTEGER NOT NULL DEFAULT 1,
  features JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- 12) SUBSCRIPTIONS
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.plans(id),
  status subscription_status NOT NULL DEFAULT 'trial',
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ,
  razorpay_subscription_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- 13) PAYMENT RECORDS
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  amount_inr INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  provider TEXT,
  provider_payment_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 14) NOTIFICATIONS
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 15) AI USAGE TRACKING
CREATE TABLE public.ai_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- SECURITY DEFINER FUNCTIONS
-- ============================================================

-- Get user's tenant_id
CREATE OR REPLACE FUNCTION public.get_user_tenant_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT tenant_id FROM public.profiles WHERE user_id = _user_id LIMIT 1;
$$;

-- Check role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
$$;

-- Check tenant membership
CREATE OR REPLACE FUNCTION public.user_belongs_to_tenant(_user_id UUID, _tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = _user_id AND tenant_id = _tenant_id
  );
$$;

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- TENANTS: super_admin sees all, tenant members see own
CREATE POLICY "Super admins can view all tenants" ON public.tenants FOR SELECT USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Tenant members can view own tenant" ON public.tenants FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), id));
CREATE POLICY "Super admins can manage tenants" ON public.tenants FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Advocate admins can update own tenant" ON public.tenants FOR UPDATE USING (
  public.user_belongs_to_tenant(auth.uid(), id) AND public.has_role(auth.uid(), 'advocate_admin')
);

-- USER ROLES: super_admin full, users see own
CREATE POLICY "Super admins manage all roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (user_id = auth.uid());

-- PROFILES
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Super admins can view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'super_admin'));

-- TENANT-SCOPED TABLES (clients, cases, case_tasks, gst_returns, compliance_checklists, documents, notifications, ai_usage)
-- Pattern: tenant members can CRUD their tenant's data

-- CLIENTS
CREATE POLICY "Tenant members can view clients" ON public.clients FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant admins can manage clients" ON public.clients FOR ALL USING (
  public.user_belongs_to_tenant(auth.uid(), tenant_id) AND (public.has_role(auth.uid(), 'advocate_admin') OR public.has_role(auth.uid(), 'staff'))
);

-- CASES
CREATE POLICY "Tenant members can view cases" ON public.cases FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant members can manage cases" ON public.cases FOR ALL USING (
  public.user_belongs_to_tenant(auth.uid(), tenant_id) AND (public.has_role(auth.uid(), 'advocate_admin') OR public.has_role(auth.uid(), 'staff'))
);

-- CASE TASKS
CREATE POLICY "Tenant members can view tasks" ON public.case_tasks FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant members can manage tasks" ON public.case_tasks FOR ALL USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));

-- GST RETURNS
CREATE POLICY "Tenant members can view gst_returns" ON public.gst_returns FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant members can manage gst_returns" ON public.gst_returns FOR ALL USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));

-- COMPLIANCE CHECKLISTS
CREATE POLICY "Tenant members can view checklists" ON public.compliance_checklists FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant members can manage checklists" ON public.compliance_checklists FOR ALL USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));

-- DOCUMENTS
CREATE POLICY "Tenant members can view documents" ON public.documents FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Tenant members can manage documents" ON public.documents FOR ALL USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));

-- PLANS: everyone can read active plans
CREATE POLICY "Anyone can view active plans" ON public.plans FOR SELECT USING (is_active = true);
CREATE POLICY "Super admins can manage plans" ON public.plans FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));

-- SUBSCRIPTIONS
CREATE POLICY "Tenant members can view own subscription" ON public.subscriptions FOR SELECT USING (public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Super admins can manage subscriptions" ON public.subscriptions FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));

-- PAYMENTS
CREATE POLICY "Tenant admins can view own payments" ON public.payments FOR SELECT USING (
  public.user_belongs_to_tenant(auth.uid(), tenant_id) AND public.has_role(auth.uid(), 'advocate_admin')
);
CREATE POLICY "Super admins can manage payments" ON public.payments FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));

-- NOTIFICATIONS
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (user_id = auth.uid() OR public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "System can insert notifications" ON public.notifications FOR INSERT WITH CHECK (public.user_belongs_to_tenant(auth.uid(), tenant_id));

-- AI USAGE
CREATE POLICY "Users can view own ai_usage" ON public.ai_usage FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own ai_usage" ON public.ai_usage FOR INSERT WITH CHECK (user_id = auth.uid() AND public.user_belongs_to_tenant(auth.uid(), tenant_id));
CREATE POLICY "Super admins can view all ai_usage" ON public.ai_usage FOR SELECT USING (public.has_role(auth.uid(), 'super_admin'));

-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON public.cases FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_gst_returns_updated_at BEFORE UPDATE ON public.gst_returns FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SEED PLANS
-- ============================================================
INSERT INTO public.plans (name, tier, price_inr, price_usd, max_clients, max_cases, storage_gb, features) VALUES
  ('Basic', 'basic', 999, 12, 5, 10, 1, '["Email Support", "5 Clients", "10 Cases"]'::jsonb),
  ('Pro', 'pro', 1999, 24, 50, -1, 10, '["Priority Support", "50 Clients", "Unlimited Cases", "AI Assistant"]'::jsonb),
  ('Enterprise', 'enterprise', 2999, 36, -1, -1, 50, '["Dedicated Support", "Unlimited", "AI Assistant", "White-label Branding"]'::jsonb);

-- STORAGE BUCKET for documents
INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);

CREATE POLICY "Tenant members can upload documents" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents' AND auth.uid() IS NOT NULL);

CREATE POLICY "Tenant members can view own documents" ON storage.objects FOR SELECT
  USING (bucket_id = 'documents' AND auth.uid() IS NOT NULL);

CREATE POLICY "Tenant members can delete own documents" ON storage.objects FOR DELETE
  USING (bucket_id = 'documents' AND auth.uid() IS NOT NULL);
