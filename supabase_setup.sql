-- Portfolio Study Skills: table for uploaded PDFs
create table if not exists public.portfolio_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  category text default 'projet',
  file_name text not null,
  storage_path text not null unique,
  public_url text not null,
  created_at timestamptz not null default now()
);

alter table public.portfolio_documents enable row level security;

-- Visitors can read document metadata.
create policy "Public can read portfolio documents"
on public.portfolio_documents for select
using (true);

-- Only authenticated admin account(s) may add or delete metadata.
create policy "Authenticated can add portfolio documents"
on public.portfolio_documents for insert
to authenticated with check (true);

create policy "Authenticated can delete portfolio documents"
on public.portfolio_documents for delete
 to authenticated using (true);

-- Storage bucket: create it in the dashboard as public named portfolio-pdfs.
-- Anyone may read public PDF files; authenticated admins may upload/delete.
create policy "Public can read portfolio PDF files"
on storage.objects for select
using (bucket_id = 'portfolio-pdfs');

create policy "Authenticated can upload portfolio PDF files"
on storage.objects for insert
 to authenticated with check (bucket_id = 'portfolio-pdfs');

create policy "Authenticated can delete portfolio PDF files"
on storage.objects for delete
 to authenticated using (bucket_id = 'portfolio-pdfs');
