-- 1. Create Storage Bucket
insert into storage.buckets (id, name, public) 
values ('accounting-pdfs', 'accounting-pdfs', true);

-- 2. Create Accounting Documents Table
create table public.accounting_documents (
  id uuid default gen_random_uuid() primary_key,
  tenant_id uuid references public.tenants(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  file_url text not null,
  status text default 'pending',
  uploaded_at timestamp with time zone default now()
);

-- 3. Create Extracted Invoices Table
create table public.extracted_invoices (
  id uuid default gen_random_uuid() primary_key,
  document_id uuid references public.accounting_documents(id) on delete cascade,
  invoice_number text,
  invoice_date date,
  party_name text,
  gst_rate text,
  taxable_amount numeric,
  gst_amount numeric,
  total_amount numeric,
  invoice_type text
);

-- 4. Create Tally Entries Table
create table public.tally_entries (
  id uuid default gen_random_uuid() primary_key,
  invoice_id uuid references public.extracted_invoices(id) on delete cascade,
  ledger_name text,
  voucher_date date,
  voucher_type text,
  amount numeric,
  status text default 'pending'
);

-- 5. Enable RLS
alter table public.accounting_documents enable row level security;
alter table public.extracted_invoices enable row level security;
alter table public.tally_entries enable row level security;

-- 6. Basic RLS Policies (Adjust as needed for roles)
create policy "Users can view their tenant's accounting docs" 
on public.accounting_documents for select 
using (tenant_id = (select tenant_id from profiles where user_id = auth.uid()));

create policy "Users can insert accounting docs for their tenant" 
on public.accounting_documents for insert 
with check (tenant_id = (select tenant_id from profiles where user_id = auth.uid()));

-- Repeat similar policies for other tables...
