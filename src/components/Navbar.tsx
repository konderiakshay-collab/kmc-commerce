import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Cpu,
  Truck,
  X,
  ArrowRight,
} from 'lucide-react';
import { CartItem, Product, Project } from '../types';

interface NavbarProps {
  activeTab: string;
  customerUser?: { id: string; name: string; email: string } | null;
  onOpenCustomerAuth: () => void;
  onCustomerLogout: () => void;
  setActiveTab: (tab: string) => void;
  cartItems: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  setIsOrderTrackerOpen: (open: boolean) => void;
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
  products: Product[];
  projects: Project[];
  onSelectProduct: (p: Product) => void;
  onSelectProject: (proj: Project) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  customerUser,
  onOpenCustomerAuth,
  onCustomerLogout,
  setActiveTab,
  cartItems,
  setIsCartOpen,
  setIsOrderTrackerOpen,
  isAdminMode,
  setIsAdminMode,
  products,
  projects,
  onSelectProduct,
  onSelectProject,
  selectedCategory,
  setSelectedCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const cartCount = cartItems.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  const filteredProducts = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const filteredProjects = searchQuery.trim()
    ? projects.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.technology.some((t) =>
            t.toLowerCase().includes(searchQuery.toLowerCase())
          )
      )
    : [];

  const handleNavSelect = (tab: string) => {
    setActiveTab(tab);
    setOpenMenu(null);
  };

  const homeMenuItems = [
    {
      label: 'Products',
      action: () => handleNavSelect('products'),
    },
    {
      label: 'Projects',
      action: () => handleNavSelect('projects'),
    },
    {
      label: 'Categories',
      action: () => handleNavSelect('categories'),
    },
  ];

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[72px] items-center gap-3">

            {/* ================= LOGO ================= */}
            <div
              className="group flex shrink-0 cursor-pointer items-center gap-3"
              onClick={() => setActiveTab('home')}
            >
              <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 text-lg font-black text-white shadow-md shadow-blue-500/20 transition duration-300 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-500/30">
                K
              </div>

              <div className="hidden sm:block">
                <div className="font-mono text-[15px] font-bold tracking-tight text-slate-900">
                  KMC COMMERCE
                </div>

                <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-blue-600">
                  Engineering Platform
                </div>
              </div>
            </div>

            {/* ================= HOME ================= */}
            <nav className="hidden lg:block">
              <div className="relative">
                <button
                  onClick={() =>
                    setOpenMenu(openMenu === 'home' ? null : 'home')
                  }
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
                    activeTab === 'home' || openMenu === 'home'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-blue-600'
                  }`}
                >
                  Home
                </button>

                {openMenu === 'home' && (
                  <div className="absolute left-0 top-full mt-3 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                    {homeMenuItems.map((entry) => (
                      <button
                        key={entry.label}
                        onClick={entry.action}
                        className="group flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <span>{entry.label}</span>

                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* ================= SEARCH ================= */}
            <div className="min-w-0 flex-1">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="group flex h-11 w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-left shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-white hover:shadow-md"
                title="Search Components & Projects"
              >
                <Search className="h-[18px] w-[18px] shrink-0 text-slate-400 transition group-hover:text-blue-500" />

                <span className="min-w-0 flex-1 truncate text-sm text-slate-500">
                  Search products, projects & kits...
                </span>

                <span className="hidden rounded-md border border-slate-200 bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500 shadow-sm sm:block">
                  FAST
                </span>
              </button>
            </div>

            {/* ================= STEM BUILDER ================= */}
            <button
              onClick={() => setActiveTab('stem-builder')}
              className={`hidden items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all duration-200 md:flex ${
                activeTab === 'stem-builder'
                  ? 'border-amber-400 bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300 hover:bg-amber-100'
              }`}
            >
              <Cpu className="h-4 w-4" />
              <span>STEM Builder</span>
            </button>

           {/* ================= USER ================= */}
{customerUser ? (
  <div className="relative hidden md:block">

    {/* Profile Button */}
    <button
      onClick={() =>
        setOpenMenu(openMenu === 'customer' ? null : 'customer')
      }
      className={`
        flex items-center gap-2.5 rounded-xl border px-3.5 py-2
        transition-all duration-200
        ${
          openMenu === 'customer'
            ? 'border-blue-200 bg-blue-50 shadow-sm'
            : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'
        }
      `}
    >
      {/* Avatar */}
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm">
        <User className="h-4 w-4" />
      </div>

      {/* Name */}
      <div className="max-w-[110px] text-left">
        <p className="truncate text-xs font-bold text-slate-900">
          {customerUser.name}
        </p>

        <p className="text-[9px] font-medium uppercase tracking-wider text-emerald-600">
          Customer
        </p>
      </div>

      <ChevronDown
        className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
          openMenu === 'customer' ? 'rotate-180 text-blue-500' : ''
        }`}
      />
    </button>

    {/* Profile Dropdown */}
    {openMenu === 'customer' && (
      <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">

        {/* User Info */}
        <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-4">
          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm">
              <User className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {customerUser.name}
              </p>

              <p className="truncate text-xs text-slate-500">
                {customerUser.email}
              </p>
            </div>

          </div>
        </div>

        {/* Account Label */}
        <div className="px-2 py-2">
          <div className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Account
          </div>

          {/* Logout */}
          <button
            onClick={() => {
              onCustomerLogout();
              setOpenMenu(null);
            }}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-red-50 hover:text-red-600"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-red-100 group-hover:text-red-600">
              <LogOut className="h-4 w-4" />
            </div>

            <span>Logout</span>
          </button>
        </div>

      </div>
    )}
  </div>
) : (
  <button
    onClick={onOpenCustomerAuth}
    className="hidden rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-100 hover:shadow-sm md:block"
  >
    Customer Login
  </button>
)}

            {/* ================= TRACK ================= */}
            <button
              onClick={() => setIsOrderTrackerOpen(true)}
              className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              title="Track Order Status"
            >
              <Truck className="h-[18px] w-[18px]" />

              <span className="hidden xl:inline">
                Track
              </span>
            </button>

            {/* ================= CART ================= */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              title="Shopping Cart"
            >
              <ShoppingBag className="h-[19px] w-[19px]" />

              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-orange-500 px-1 text-[10px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ================= MOBILE NAV ================= */}
        <div className="flex items-center justify-around gap-2 border-t border-slate-200 bg-slate-50/90 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 lg:hidden">
          <button
            onClick={() =>
              setOpenMenu(openMenu === 'home' ? null : 'home')
            }
            className={`transition ${
              activeTab === 'home' || openMenu === 'home'
                ? 'text-blue-600'
                : 'hover:text-blue-600'
            }`}
          >
            Home
          </button>

          <button
            onClick={() => {
              setActiveTab('products');
              setSelectedCategory('');
              setOpenMenu(null);
            }}
            className={`transition ${
              activeTab === 'products'
                ? 'text-blue-600'
                : 'hover:text-blue-600'
            }`}
          >
            Products
          </button>

          <button
            onClick={() => {
              setActiveTab('projects');
              setOpenMenu(null);
            }}
            className={`transition ${
              activeTab === 'projects'
                ? 'text-blue-600'
                : 'hover:text-blue-600'
            }`}
          >
            Projects
          </button>

          <button
            onClick={() => {
              setActiveTab('categories');
              setOpenMenu(null);
            }}
            className={`transition ${
              activeTab === 'categories'
                ? 'text-blue-600'
                : 'hover:text-blue-600'
            }`}
          >
            Categories
          </button>

          <button
            onClick={() => setActiveTab('stem-builder')}
            className={`transition ${
              activeTab === 'stem-builder'
                ? 'text-amber-600'
                : 'hover:text-amber-600'
            }`}
          >
            STEM Builder
          </button>
        </div>
      </header>

      {/* ================= SEARCH MODAL ================= */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-16 backdrop-blur-md">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            
            {/* Search Header */}
            <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-4">
              <Search className="h-5 w-5 text-slate-400" />

              <input
                type="text"
                autoFocus
                placeholder="Search ESP32, LiDAR, Solar Tracker, STEM Kit, SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />

              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery('');
                }}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Results */}
            <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto p-4">
              
              {!searchQuery.trim() && (
                <div className="py-10 text-center">
                  <Search className="mx-auto mb-3 h-8 w-8 text-slate-300" />

                  <p className="text-sm font-medium text-slate-500">
                    Search engineering components & projects
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Try ESP32, Arduino, LiDAR, robotics...
                  </p>
                </div>
              )}

              {/* Products */}
              {filteredProducts.length > 0 && (
                <div className="py-2">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Products ({filteredProducts.length})
                  </div>

                  <div className="space-y-1">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          onSelectProduct(p);
                          setIsSearchOpen(false);
                        }}
                        className="group flex cursor-pointer items-center justify-between rounded-xl p-3 transition hover:bg-blue-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />

                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-slate-900 group-hover:text-blue-600">
                              {p.name}
                            </div>

                            <div className="mt-1 text-xs text-slate-400">
                              SKU: {p.sku} · {p.category}
                            </div>
                          </div>
                        </div>

                        <div className="ml-3 shrink-0 text-right">
                          <div className="font-mono text-sm font-bold text-slate-900">
                            ₹{p.price}
                          </div>

                          <div className="text-[10px] font-semibold text-emerald-600">
                            In Stock · {p.stock}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {filteredProjects.length > 0 && (
                <div className="py-2">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Engineering Projects ({filteredProjects.length})
                  </div>

                  <div className="space-y-1">
                    {filteredProjects.map((proj) => (
                      <div
                        key={proj.id}
                        onClick={() => {
                          onSelectProject(proj);
                          setIsSearchOpen(false);
                        }}
                        className="group flex cursor-pointer items-center justify-between rounded-xl p-3 transition hover:bg-amber-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={proj.demoImages[0]}
                            alt={proj.title}
                            className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />

                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-slate-900 group-hover:text-amber-700">
                              {proj.title}
                            </div>

                            <div className="mt-1 truncate text-xs text-slate-500">
                              Tech: {proj.technology.slice(0, 3).join(', ')}
                            </div>
                          </div>
                        </div>

                        <span className="ml-3 shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                          {proj.difficulty}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {searchQuery.trim() &&
                filteredProducts.length === 0 &&
                filteredProjects.length === 0 && (
                  <div className="py-10 text-center">
                    <Search className="mx-auto mb-3 h-8 w-8 text-slate-300" />

                    <p className="text-sm font-semibold text-slate-600">
                      No results found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try another component, SKU, or project name.
                    </p>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};