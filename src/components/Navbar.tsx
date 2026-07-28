import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Cpu,
  Boxes,
  Compass,
  Layers,
  Truck,
  X,
  ArrowRight,
  ExternalLink,
  MessageSquare,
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

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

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
          p.technology.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  const handleNavSelect = (tab: string) => {
    setActiveTab(tab);
    setOpenMenu(null);
  };

  const homeMenuItems = [
    { label: 'Products', action: () => handleNavSelect('products') },
    { label: 'Projects', action: () => handleNavSelect('projects') },
    { label: 'Categories', action: () => handleNavSelect('categories') },
  ];

  return (
    <>
      {/* Top Banner Notice */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 font-mono border-b border-slate-800 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>⚡ KAPIO Mind Creations Engineering Portal | B2B & University Lab Supply</span>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-slate-400">
            <span>GSTIN: 29KMCIO9823E1Z4</span>
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-400 transition-colors flex items-center space-x-1"
            >
              <MessageSquare className="w-3 h-3 text-amber-500" />
              <span>Direct WhatsApp Desk</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex cursor-pointer items-center space-x-3" onClick={() => setActiveTab('home')}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-lg font-bold text-white shadow-md">
                  K
                </div>
                <div>
                  <div className="font-mono text-base font-bold leading-none tracking-tight text-slate-900">
                    KMC COMMERCE
                  </div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-600">
                    Engineering Platform
                  </div>
                </div>
              </div>

              <nav className="hidden items-center gap-1 lg:flex">
                <div className="relative">
                  <button
                    onClick={() => setOpenMenu(openMenu === 'home' ? null : 'home')}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      activeTab === 'home' || openMenu === 'home'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    Home
                  </button>
                  {openMenu === 'home' && (
                    <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                      {homeMenuItems.map((entry) => (
                        <button
                          key={entry.label}
                          onClick={entry.action}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <span>{entry.label}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

              </nav>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex h-11 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 text-left shadow-sm transition hover:border-blue-400 hover:bg-white"
                title="Search Components & Projects"
              >
                <Search className="h-4 w-4 text-slate-500" />
                <span className="flex-1 text-sm text-slate-500">Search products, projects, STEM kits...</span>
                <span className="rounded-md bg-slate-200 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
                  Fast
                </span>
              </button>

              <button
                onClick={() => setActiveTab('stem-builder')}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  activeTab === 'stem-builder'
                    ? 'border-amber-300 bg-amber-500 text-slate-950 shadow-sm'
                    : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}
              >
                <Cpu className="h-4 w-4" />
                <span>Stem Builder</span>
              </button>

              {customerUser ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                  <span className="hidden md:inline">Hi, {customerUser.name}</span>
                  <button onClick={onCustomerLogout} className="text-xs font-bold text-emerald-800 hover:underline">
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={onOpenCustomerAuth}
                  className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  Customer Login
                </button>
              )}

              <button
                onClick={() => setIsOrderTrackerOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
                title="Track Order Status"
              >
                <Truck className="h-4 w-4" />
                <span className="hidden md:inline">Track</span>
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="rounded-full bg-orange-500 px-1.5 py-0.2 text-[11px] font-bold text-white font-mono">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-around gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600 lg:hidden">
          <button
            onClick={() => setOpenMenu(openMenu === 'home' ? null : 'home')}
            className={activeTab === 'home' || openMenu === 'home' ? 'text-blue-600' : ''}
          >
            Home
          </button>
          <button
            onClick={() => {
              setActiveTab('products');
              setSelectedCategory('');
              setOpenMenu(null);
            }}
            className={activeTab === 'products' ? 'text-blue-600' : ''}
          >
            Products
          </button>
          <button
            onClick={() => {
              setActiveTab('projects');
              setOpenMenu(null);
            }}
            className={activeTab === 'projects' ? 'text-blue-600' : ''}
          >
            Projects
          </button>
          <button
            onClick={() => {
              setActiveTab('categories');
              setOpenMenu(null);
            }}
            className={activeTab === 'categories' ? 'text-blue-600' : ''}
          >
            Categories
          </button>
          <button
            onClick={() => setActiveTab('stem-builder')}
            className={activeTab === 'stem-builder' ? 'text-amber-600' : ''}
          >
            Stem Builder
          </button>
        </div>
      </header>

      {/* Instant Search Modal Popover */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center space-x-3 bg-slate-50">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search ESP32, LiDAR, Solar Tracker, STEM Kit, SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-slate-900 focus:outline-none text-sm placeholder:text-slate-400 font-sans"
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 max-h-96 overflow-y-auto divide-y divide-slate-100">
              {!searchQuery.trim() && (
                <div className="text-center py-8 text-slate-400 text-xs font-mono">
                  Type component name, SKU, or project topic above...
                </div>
              )}

              {/* Products Results */}
              {filteredProducts.length > 0 && (
                <div className="py-2">
                  <div className="text-[11px] font-mono uppercase font-bold text-slate-400 mb-2">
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
                        className="p-2.5 rounded-lg hover:bg-blue-50 cursor-pointer flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-10 h-10 object-cover rounded border border-slate-200"
                          />
                          <div>
                            <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                              {p.name}
                            </div>
                            <div className="text-xs font-mono text-slate-400">
                              SKU: {p.sku} | {p.category}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold font-mono text-slate-900">₹{p.price}</div>
                          <div className="text-[10px] text-emerald-600 font-medium">In Stock ({p.stock})</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects Results */}
              {filteredProjects.length > 0 && (
                <div className="py-2">
                  <div className="text-[11px] font-mono uppercase font-bold text-slate-400 mb-2">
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
                        className="p-2.5 rounded-lg hover:bg-amber-50 cursor-pointer flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={proj.demoImages[0]}
                            alt={proj.title}
                            className="w-10 h-10 object-cover rounded border border-slate-200"
                          />
                          <div>
                            <div className="text-sm font-semibold text-slate-900 group-hover:text-amber-700">
                              {proj.title}
                            </div>
                            <div className="text-xs text-slate-500 font-mono">
                              Tech: {proj.technology.slice(0, 3).join(', ')}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 text-[10px] font-mono bg-slate-100 text-slate-700 rounded font-semibold">
                            {proj.difficulty}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchQuery.trim() && filteredProducts.length === 0 && filteredProjects.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No matching components or engineering projects found for "{searchQuery}".
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
