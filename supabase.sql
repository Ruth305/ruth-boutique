create table produits (
  id uuid primary key default gen_random_uuid(),
  nom text not null, categorie text not null, prix integer not null check (prix > 0),
  description text, image text, cree timestamptz default now()
);
create table commandes (
  id uuid primary key, nom text not null, telephone text not null, email text not null,
  adresse text not null, paiement text not null, articles jsonb not null, total integer not null,
  statut text not null default 'reçue', cree timestamptz default now()
);
grant select on produits to anon, authenticated;
grant insert, update, delete on produits to authenticated;
grant insert on commandes to anon, authenticated;
grant select, update on commandes to authenticated;
alter table produits enable row level security;
alter table commandes enable row level security;

create function est_admin() returns boolean language sql stable as
$$ select coalesce(auth.jwt() ->> 'email', '') = 'ruthaugusme050@gmail.com' $$;

create policy "lire" on produits for select using (true);
create policy "gerer" on produits for all using (est_admin()) with check (est_admin());
create policy "commander" on commandes for insert with check (statut = 'reçue');
create policy "voir" on commandes for select using (est_admin());
create policy "statut" on commandes for update using (est_admin());

insert into storage.buckets (id, name, public) values ('photos', 'photos', true);
create policy "ajouter photos" on storage.objects for insert with check (bucket_id = 'photos' and est_admin());
