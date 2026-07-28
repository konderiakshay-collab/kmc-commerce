import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Cpu,
  Boxes,
  Compass,
  Layers,
  Settings,
  Truck,
  X,
  ArrowRight,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import { CartItem, Product, Project } from '../types';

interface NavbarProps {
  activeTab: string;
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
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
                K
              </div>
              <div>
                <div className="font-bold text-slate-900 tracking-tight text-base leading-none font-mono">
                  KMC COMMERCE
                </div>
                <div className="text-[10px] text-blue-600 font-semibold tracking-wider uppercase leading-none mt-1">
                  Enterprise Engineering Platform
                </div>
              </div>
            </div>

            {/* Center Navigation Tabs */}
            <nav className="hidden lg:flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('home')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'home'
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Home
              </button>
              <button
                onClick={() => {
                  setActiveTab('products');
                  setSelectedCategory('');
                }}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'products'
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Products
              </button>
              <button
                onClick={() => setActiveTab('projects')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                  activeTab === 'projects'
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Boxes className="w-4 h-4 text-slate-500" />
                <span>Projects</span>
              </button>
              <button
                onClick={() => setActiveTab('stem-builder')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                  activeTab === 'stem-builder'
                    ? 'text-amber-700 bg-amber-50 border border-amber-200'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-amber-50/50'
                }`}
              >
                <Cpu className="w-4 h-4 text-amber-600" />
                <span className="font-semibold text-slate-900">STEM Builder</span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono bg-amber-500 text-white rounded font-bold">
                  PCPartPicker
                </span>
              </button>
              <button
                onClick={() => setActiveTab('categories')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'categories'
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Categories
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'about'
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                About
              </button>
              <button
                onClick={() => setActiveTab('contact')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'contact'
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Contact
              </button>
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center space-x-2">
              {/* Instant Search Bar Trigger */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors flex items-center space-x-2 border border-slate-200"
                title="Search Components & Projects"
              >
                <Search className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline-block text-xs text-slate-400 font-mono">Quick Search...</span>
              </button>

              {/* Order Tracker */}
              <button
                onClick={() => setIsOrderTrackerOpen(true)}
                className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors relative flex items-center space-x-1"
                title="Track Order Status"
              >
                <Truck className="w-4 h-4" />
                <span className="hidden md:inline-block text-xs font-medium">Track Order</span>
              </button>

              {/* Shopping Cart Drawer Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="p-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors relative flex items-center space-x-1.5 border border-slate-200"
              >
                <ShoppingBag className="w-5 h-5 text-slate-700" />
                {cartCount > 0 && (
                  <span className="bg-orange-500 text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Admin Mode Switcher */}
              <button
                onClick={() => {
                  setIsAdminMode(!isAdminMode);
                  if (!isAdminMode) setActiveTab('admin');
                  else setActiveTab('home');
                }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors flex items-center space-x-1 border ${
                  isAdminMode
                    ? 'bg-slate-900 text-amber-400 border-slate-800'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{isAdminMode ? 'CMS Active' : 'Admin Login'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Sub-bar */}
        <div className="lg:hidden flex items-center justify-around bg-slate-50 border-t border-slate-200 py-2 px-4 text-xs font-medium text-slate-600 overflow-x-auto whitespace-nowrap space-x-4">
          <button
            onClick={() => setActiveTab('home')}
            className={activeTab === 'home' ? 'text-blue-600 font-bold' : ''}
          >
            Home
          </button>
          <button
            onClick={() => {
              setActiveTab('products');
              setSelectedCategory('');
            }}
            className={activeTab === 'products' ? 'text-blue-600 font-bold' : ''}
          >
            Products
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={activeTab === 'projects' ? 'text-blue-600 font-bold' : ''}
          >
            Projects
          </button>
          <button
            onClick={() => setActiveTab('stem-builder')}
            className={activeTab === 'stem-builder' ? 'text-amber-600 font-bold' : ''}
          >
            STEM Builder
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={activeTab === 'categories' ? 'text-blue-600 font-bold' : ''}
          >
            Categories
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={activeTab === 'about' ? 'text-blue-600 font-bold' : ''}
          >
            About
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
