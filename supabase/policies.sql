-- Supabase Row Level Security policies for KMC Commerce

-- Enable RLS on all tables where data should be protected.
alter table if exists customers enable row level security;
alter table if exists admins enable row level security;
alter table if exists products enable row level security;
alter table if exists components enable row level security;
alter table if exists compatibility_rules enable row level security;
alter table if exists categories enable row level security;
alter table if exists projects enable row level security;
alter table if exists media_assets enable row level security;
alter table if exists orders enable row level security;
alter table if exists cart_items enable row level security;
alter table if exists wishlist_items enable row level security;
alter table if exists reviews enable row level security;
alter table if exists notifications enable row level security;
alter table if exists platform_settings enable row level security;

-- Common helpers
create or replace function is_admin() returns boolean stable language sql as $$
  select exists(select 1 from admins where user_id = auth.uid());
$$;

-- Customers: users can manage only their own profile.
create policy "Customers can manage own profile" on customers
  for all
  using (id = auth.uid())
  with check (id = auth.uid());

-- Admins: only admins can read or write admin mapping.
create policy "Admins can read admin mapping" on admins
  for select
  using (is_admin());

create policy "Admins can manage admin mapping" on admins
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

-- Products, Projects, Components, Categories, Compatibility Rules, Media: public read, admin CRUD.
create policy "Public can read products" on products
  for select
  using (true);
create policy "Admins can manage products" on products
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

create policy "Public can read components" on components
  for select
  using (true);
create policy "Admins can manage components" on components
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

create policy "Public can read compatibility rules" on compatibility_rules
  for select
  using (true);
create policy "Admins can manage compatibility rules" on compatibility_rules
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

create policy "Public can read categories" on categories
  for select
  using (true);
create policy "Admins can manage categories" on categories
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

create policy "Public can read projects" on projects
  for select
  using (true);
create policy "Admins can manage projects" on projects
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

create policy "Public can read media assets" on media_assets
  for select
  using (true);
create policy "Admins can manage media assets" on media_assets
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

-- Platform settings: public read, admin manage.
create policy "Public can read settings" on platform_settings
  for select
  using (true);
create policy "Admins can manage settings" on platform_settings
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

-- Orders: customers own their orders, admins can manage all.
create policy "Customers can create orders" on orders
  for insert
  with check (customerId = auth.uid());
create policy "Customers can read own orders" on orders
  for select
  using (customerId = auth.uid());
create policy "Admins can manage all orders" on orders
  for all
  using (is_admin())
  with check (is_admin());

-- Cart items: customers manage own cart.
create policy "Customers can manage own cart" on cart_items
  for all
  using (customerId = auth.uid())
  with check (customerId = auth.uid());

-- Wishlist items: customers manage own wishlist.
create policy "Customers can manage own wishlist" on wishlist_items
  for all
  using (customerId = auth.uid())
  with check (customerId = auth.uid());

-- Reviews: customers can manage their own reviews, admins can manage all.
create policy "Customers can manage own reviews" on reviews
  for all
  using (customerId = auth.uid())
  with check (customerId = auth.uid());
create policy "Admins can manage all reviews" on reviews
  for all
  using (is_admin())
  with check (is_admin());

-- Notifications: customers can read their notifications, admins can write.
create policy "Customers can read notifications" on notifications
  for select
  using (customerId = auth.uid());
create policy "Customers can manage own notifications" on notifications
  for insert, update, delete
  using (customerId = auth.uid())
  with check (customerId = auth.uid());
create policy "Admins can manage notifications" on notifications
  for insert, update, delete
  using (is_admin())
  with check (is_admin());

-- Audit logs: admins can read and create audit logs.
create policy "Admins can read audit logs" on audit_logs
  for select
  using (is_admin());
create policy "Admins can create audit logs" on audit_logs
  for insert
  with check (is_admin());
