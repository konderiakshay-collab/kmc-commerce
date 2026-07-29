-- Supabase initial schema for KMC Commerce
-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Platform settings as a singleton configuration record
create table if not exists platform_settings (
  id uuid primary key default uuid_generate_v4(),
  companyName text not null,
  gstin text not null,
  whatsappNumber text not null,
  upiId text,
  supportEmail text not null,
  supportPhone text not null,
  address text not null,
  defaultShippingCharge int not null default 0,
  freeShippingThreshold int not null default 0,
  bannerMessage text not null,
  enableWhatsAppCheckout boolean not null default true,
  social_links jsonb not null default '{}'::jsonb,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create unique index if not exists platform_settings_singleton_idx on platform_settings ((true));

-- Customer profile data linked to Supabase Auth users
create table if not exists customers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  address text,
  city text,
  state text,
  pincode text,
  landmark text,
  gstin text,
  emailVerified boolean not null default false,
  metadata jsonb default '{}'::jsonb,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create unique index if not exists customers_email_idx on customers (id);

-- Admin accounts stored as a mapping of Supabase user IDs
create table if not exists admins (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now()
);

create unique index if not exists admins_user_id_idx on admins (user_id);

-- Shared catalog and CMS data tables
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  sku text unique not null,
  name text not null,
  category text not null,
  subcategory text,
  price numeric not null default 0,
  gstPercent int not null default 18,
  stock int not null default 0,
  description text not null default '',
  specifications jsonb not null default '{}'::jsonb,
  images text[] not null default '{}',
  datasheetUrl text,
  manualUrl text,
  relatedProductIds uuid[] not null default '{}',
  visibility text not null default 'Draft',
  isFeatured boolean not null default false,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists components (
  id uuid primary key default uuid_generate_v4(),
  sku text unique not null,
  name text not null,
  category text not null,
  subcategory text,
  price numeric not null default 0,
  gstPercent int not null default 18,
  stock int not null default 0,
  voltageRange text not null default '',
  currentDraw text not null default '',
  powerDraw text not null default '',
  interfaces text[] not null default '{}',
  compatibleBoards text[] not null default '{}',
  compatibleSensors text[] not null default '{}',
  compatibleMotors text[] not null default '{}',
  compatibleDrivers text[] not null default '{}',
  requiredAccessories text[] not null default '{}',
  datasheetUrl text,
  imageUrl text not null default '',
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists compatibility_rules (
  id uuid primary key default uuid_generate_v4(),
  source_component_id uuid references components(id) on delete set null,
  target_component_id uuid references components(id) on delete set null,
  relationType text not null,
  notes text,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  subcategoryCount int not null default 0,
  iconName text not null,
  description text not null default '',
  imageUrl text not null,
  itemCount int not null default 0,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  category text not null,
  technology text[] not null default '{}',
  difficulty text not null,
  estimatedBudget numeric not null default 0,
  durationHours int not null default 0,
  requiredSkills text[] not null default '{}',
  abstract text not null default '',
  description text not null default '',
  applications text[] not null default '{}',
  componentsRequired jsonb not null default '[]'::jsonb,
  demoImages text[] not null default '{}',
  demoVideoUrl text,
  stages jsonb not null default '[]'::jsonb,
  visibility text not null default 'Draft',
  isFeatured boolean not null default false,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists media_assets (
  id uuid primary key default uuid_generate_v4(),
  fileName text not null,
  fileType text not null,
  fileSize text not null,
  url text not null,
  uploadedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  orderNumber text unique not null,
  customerId uuid references auth.users(id) on delete set null,
  customer jsonb not null,
  items jsonb not null,
  subtotal numeric not null default 0,
  gst_total numeric not null default 0,
  shipping_charge numeric not null default 0,
  discount numeric not null default 0,
  grand_total numeric not null default 0,
  status text not null,
  project_progress_status text,
  paymentMethod text not null,
  paymentStatus text not null,
  paymentSubmittedAt timestamptz,
  paymentReference text,
  upiId text,
  internal_notes text,
  timelineLogs jsonb not null default '[]'::jsonb,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists cart_items (
  id uuid primary key default uuid_generate_v4(),
  customerId uuid references auth.users(id) on delete cascade,
  item jsonb not null,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists wishlist_items (
  id uuid primary key default uuid_generate_v4(),
  customerId uuid references auth.users(id) on delete cascade,
  item jsonb not null,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  customerId uuid references auth.users(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  rating int not null,
  title text,
  body text,
  metadata jsonb default '{}'::jsonb,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists notifications (
  id uuid primary key default uuid_generate_v4(),
  customerId uuid references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  read boolean not null default false,
  metadata jsonb default '{}'::jsonb,
  createdAt timestamptz not null default now(),
  updatedAt timestamptz not null default now(),
  deletedAt timestamptz
);

create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  event text not null,
  resource text not null,
  details jsonb default '{}'::jsonb,
  createdAt timestamptz not null default now()
);
