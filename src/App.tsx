import React, { useState, useEffect } from 'react';
import {
  Product,
  Project,
  ElectronicComponent,
  CompatibilityRule,
  CategoryInfo,
  Order,
  MediaAsset,
  PlatformSettings,
  CartItem,
} from './types';
import { api } from './lib/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { StemBuilder } from './components/StemBuilder';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { AdminCMS } from './components/AdminCMS';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { AdminAuthModal } from './components/AdminAuthModal';
import { QuotationModal, QuotationItem } from './components/QuotationModal';
import { PaymentModal } from './components/PaymentModal';
import { Cpu, Search, Filter, Mail, Lock, UserRound } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [components, setComponents] = useState<ElectronicComponent[]>([]);
  const [rules, setRules] = useState<CompatibilityRule[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [settings, setSettings] = useState<PlatformSettings | null>(null);

  const defaultSettings: PlatformSettings = {
    companyName: 'KAPIO Mind Creations',
    gstin: '29KMCIO9823E1Z4',
    whatsappNumber: '919876543210',
    upiId: 'kapiomind@hdfcbank',
    supportEmail: 'support@kapiomind.com',
    supportPhone: '+91 98765 43210',
    address: 'KAPIO Mind Creations Innovation Lab, Electronic City, Bengaluru, KA - 560100',
    defaultShippingCharge: 90,
    freeShippingThreshold: 2000,
    bannerMessage: 'Welcome to KAPIO Mind Creations Commerce',
    enableWhatsAppCheckout: true,
    socialLinks: {
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      youtube: 'https://youtube.com',
      instagram: 'https://instagram.com',
    },
  };

  const activeSettings = settings
    ? {
        ...defaultSettings,
        ...settings,
        socialLinks: {
          ...defaultSettings.socialLinks,
          ...(settings.socialLinks || {}),
        },
      }
    : defaultSettings;

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('kmc_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals & Drawers
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [customerSession, setCustomerSession] = useState<{ id: string; name: string; email: string } | null>(() => {
    try {
      const saved = localStorage.getItem('kmc_customer_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isCustomerAuthOpen, setIsCustomerAuthOpen] = useState(false);
  const [customerAuthMode, setCustomerAuthMode] = useState<'login' | 'register' | 'forgotPassword' | 'verifyEmail'>('login');
  const [customerAuthEmail, setCustomerAuthEmail] = useState('');
  const [customerAuthPassword, setCustomerAuthPassword] = useState('');
  const [customerAuthName, setCustomerAuthName] = useState('');
  const [customerAuthVerifyToken, setCustomerAuthVerifyToken] = useState('');
  const [customerAuthResetToken, setCustomerAuthResetToken] = useState('');
  const [customerAuthNewPassword, setCustomerAuthNewPassword] = useState('');
  const [customerAuthMessage, setCustomerAuthMessage] = useState('');
  const [customerProfile, setCustomerProfile] = useState<any | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [routePath, setRoutePath] = useState<string>(() => window.location.pathname || '/');

  // Admin Encryption & Auth State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState(false);

  const navigateTo = (path: string) => {
    const nextPath = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoutePath(nextPath);
  };

  // Quotation Modal State
  const [isQuotationModalOpen, setIsQuotationModalOpen] = useState(false);
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>([]);
  const [quotationSource, setQuotationSource] = useState<string>('Cart');
  const [quotationOrderId, setQuotationOrderId] = useState<string | undefined>(undefined);

  // Payment Modal State
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const handleOpenPaymentModal = (order: Order) => {
    setPaymentModalOrder(order);
    setIsPaymentModalOpen(true);
  };

  const handleOpenQuotation = (items: QuotationItem[], source = 'Cart', orderId?: string) => {
    setQuotationItems(items);
    setQuotationSource(source);
    setQuotationOrderId(orderId);
    setIsQuotationModalOpen(true);
  };

  const refreshCustomerAccount = async (user: { id: string; email: string }) => {
    try {
      const [profileRes, ordersRes] = await Promise.all([
        api.getCustomerProfile(user.id),
        api.getCustomerOrders(user.id),
      ]);
      setCustomerProfile(profileRes.customer || null);
      setCustomerOrders(ordersRes.orders || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCustomerAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerAuthMessage('');

    try {
      if (customerAuthMode === 'forgotPassword') {
        if (customerAuthResetToken.trim() && customerAuthNewPassword) {
          const response = await api.customerAuthResetPassword({
            token: customerAuthResetToken.trim(),
            newPassword: customerAuthNewPassword,
          });
          setCustomerAuthMessage(response.message || 'Password updated successfully.');
          setCustomerAuthMode('login');
          setCustomerAuthResetToken('');
          setCustomerAuthNewPassword('');
          return;
        }

        const response = await api.customerAuthForgotPassword({ email: customerAuthEmail.trim() });
        setCustomerAuthMessage(response.message || 'Password reset request sent.');
        setCustomerAuthResetToken(response.resetToken || '');
        return;
      }

      if (customerAuthMode === 'verifyEmail') {
        const response = await api.customerAuthVerifyEmail({ email: customerAuthEmail.trim(), token: customerAuthVerifyToken.trim() });
        setCustomerAuthMessage(response.message || 'Email verified.');
        if (response.success) {
          setCustomerAuthMode('login');
          setCustomerAuthVerifyToken('');
        }
        return;
      }

      const payload = {
        email: customerAuthEmail.trim(),
        password: customerAuthPassword,
        ...(customerAuthMode === 'register' ? { name: customerAuthName.trim() || 'Customer' } : {}),
      };

      const response =
        customerAuthMode === 'login'
          ? await api.customerAuthLogin(payload)
          : await api.customerAuthRegister(payload);

      if (response.success) {
        setCustomerSession(response.user);
        setCustomerAuthEmail('');
        setCustomerAuthPassword('');
        setCustomerAuthName('');
        setCustomerAuthVerifyToken('');
        setCustomerAuthMessage(response.message || 'Authentication successful');

        if (response.requiresVerification) {
          setCustomerAuthMode('verifyEmail');
          setCustomerAuthVerifyToken(response.verificationToken || '');
          return;
        }

        await refreshCustomerAccount(response.user);
        setIsCustomerAuthOpen(false);
      } else {
        setCustomerAuthMessage(response.message || 'Authentication failed');
      }
    } catch (error) {
      setCustomerAuthMessage(error instanceof Error ? error.message : 'Authentication failed');
    }
  };

  const handleOpenCartQuotation = () => {
    const items: QuotationItem[] = cartItems.map((item) => ({
      id: item.id,
      name: item.title,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: Math.round((item.price / 1.18) * 100) / 100,
      gstPercent: item.gstPercent || 18,
    }));
    handleOpenQuotation(items, 'Shopping Cart');
  };

  const handleAdminToggle = (targetState: boolean) => {
    if (targetState) {
      if (isAdminAuthenticated) {
        setIsAdminMode(true);
        navigateTo('/admin');
      } else {
        navigateTo('/admin');
        setIsAdminAuthModalOpen(true);
      }
    } else {
      setIsAdminMode(false);
      setIsAdminAuthenticated(false);
      setIsAdminAuthModalOpen(false);
      setActiveTab('home');
      navigateTo('/');
    }
  };

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [productSearch, setProductSearch] = useState<string>('');
  const [projectSearch, setProjectSearch] = useState<string>('');
  const [projectDifficultyFilter, setProjectDifficultyFilter] = useState<string>('');

  // Initial Data Fetch
  const refreshAllData = () => {
    api.getProducts().then(setProducts).catch(console.error);
    api.getProjects().then(setProjects).catch(console.error);
    api.getComponents().then(setComponents).catch(console.error);
    api.getCompatibilityRules().then(setRules).catch(console.error);
    api.getCategories().then(setCategories).catch(console.error);
    api.getOrders().then(setOrders).catch(console.error);
    api.getMediaAssets().then(setMediaAssets).catch(console.error);
    api.getSettings().then(setSettings).catch(console.error);
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  useEffect(() => {
    const handleLocationChange = () => {
      setRoutePath(window.location.pathname || '/');
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => {
    if (routePath === '/admin' && !isAdminAuthenticated) {
      setIsAdminAuthModalOpen(true);
    } else {
      setIsAdminAuthModalOpen(false);
    }
  }, [routePath, isAdminAuthenticated]);

  // Sync Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('kmc_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (customerSession) {
        localStorage.setItem('kmc_customer_session', JSON.stringify(customerSession));
      } else {
        localStorage.removeItem('kmc_customer_session');
        setCustomerProfile(null);
        setCustomerOrders([]);
      }
    } catch (e) {
      console.error(e);
    }
  }, [customerSession]);

  useEffect(() => {
    if (customerSession) {
      refreshCustomerAccount(customerSession);
    }
  }, [customerSession]);

  // Cart Functions
  const handleAddToCart = (product: Product, quantity = 1) => {
    const gstAmt = Math.round(product.price * (product.gstPercent / 100) * 100) / 100;
    const existingIndex = cartItems.findIndex((item) => item.id === product.id);

    if (existingIndex > -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += quantity;
      setCartItems(updated);
    } else {
      setCartItems([
        ...cartItems,
        {
          id: product.id,
          type: 'product',
          title: product.name,
          sku: product.sku,
          price: product.price,
          gstPercent: product.gstPercent,
          quantity,
          image: product.images[0],
        },
      ]);
    }
    setIsCartOpen(true);
  };

  const handleAddGenericCartItem = (item: CartItem) => {
    const existingIndex = cartItems.findIndex((i) => i.id === item.id);
    if (existingIndex > -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += item.quantity;
      setCartItems(updated);
    } else {
      setCartItems([...cartItems, item]);
    }
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveCartItem(id);
    } else {
      setCartItems(cartItems.map((item) => (item.id === id ? { ...item, quantity: qty } : item)));
    }
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const handleOrderCompleted = async (newOrder: Order) => {
    setOrders([newOrder, ...orders]);
    setCartItems([]);
    setPaymentModalOrder(newOrder);
    setIsPaymentModalOpen(true);
    if (customerSession) {
      await refreshCustomerAccount(customerSession);
    }
  };

  // Filtered Products List
  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory ? p.category === selectedCategory : true;
    const matchesSearch = productSearch
      ? p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.sku.toLowerCase().includes(productSearch.toLowerCase())
      : true;
    return matchesCat && matchesSearch;
  });

  // Filtered Projects List
  const filteredProjects = projects.filter((p) => {
    const matchesDiff = projectDifficultyFilter ? p.difficulty === projectDifficultyFilter : true;
    const matchesSearch = projectSearch
      ? p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
        p.technology.some((t) => t.toLowerCase().includes(projectSearch.toLowerCase()))
      : true;
    return matchesDiff && matchesSearch;
  });

  if (routePath === '/admin' && isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
        {/* Admin Header Bar */}
        <div className="bg-slate-950 border-b border-slate-800 p-3 px-6 flex items-center justify-between text-xs font-mono">
          <span className="text-amber-400 font-bold flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>KMC COMMERCE - ENTERPRISE ADMIN CMS SESSION ACTIVE (AES-256 ENCRYPTED)</span>
          </span>
          <button
            onClick={() => handleAdminToggle(false)}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold"
          >
            Exit CMS & Lock Session
          </button>
        </div>

        <AdminCMS
          products={products}
          projects={projects}
          components={components}
          rules={rules}
          categories={categories}
          orders={orders}
          mediaAssets={mediaAssets}
          settings={activeSettings}
          onRefreshData={refreshAllData}
          onOpenQuotation={handleOpenQuotation}
        />

        <QuotationModal
          isOpen={isQuotationModalOpen}
          onClose={() => setIsQuotationModalOpen(false)}
          items={quotationItems}
          sourceName={quotationSource}
          orderId={quotationOrderId}
          companyDetails={activeSettings}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        customerUser={customerSession}
        onOpenCustomerAuth={() => {
          setCustomerAuthMode('login');
          setCustomerAuthMessage('');
          setIsCustomerAuthOpen(true);
        }}
        onCustomerLogout={() => setCustomerSession(null)}
        setActiveTab={(tab) => {
          if (tab === 'admin') {
            handleAdminToggle(true);
          } else {
            setActiveTab(tab);
            navigateTo('/');
          }
        }}
        cartItems={cartItems}
        setIsCartOpen={setIsCartOpen}
        setIsOrderTrackerOpen={setIsOrderTrackerOpen}
        isAdminMode={isAdminMode && isAdminAuthenticated}
        setIsAdminMode={(val) => handleAdminToggle(val)}
        products={products}
        projects={projects}
        onSelectProduct={setSelectedProduct}
        onSelectProject={setSelectedProject}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      {isCustomerAuthOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {customerAuthMode === 'login' ? 'Customer Login' : 'Create Customer Account'}
                </h3>
                <p className="text-sm text-slate-400">Use your email and password to access your account.</p>
              </div>
              <button
                onClick={() => setIsCustomerAuthOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                onClick={() => {
                  setCustomerAuthMode('login');
                  setCustomerAuthMessage('');
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  customerAuthMode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => {
                  setCustomerAuthMode('register');
                  setCustomerAuthMessage('');
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  customerAuthMode === 'register' ? 'bg-blue-600 text-white' : 'text-slate-400'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleCustomerAuthSubmit} className="space-y-3">
              {customerAuthMode === 'register' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Full Name
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                    <UserRound className="mr-2 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={customerAuthName}
                      onChange={(e) => setCustomerAuthName(e.target.value)}
                      className="w-full bg-transparent text-sm text-white outline-none"
                      placeholder="Your name"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Email
                </label>
                <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                  <Mail className="mr-2 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={customerAuthEmail}
                    onChange={(e) => setCustomerAuthEmail(e.target.value)}
                    className="w-full bg-transparent text-sm text-white outline-none"
                    placeholder="customer@example.com"
                  />
                </div>
              </div>

              {(customerAuthMode === 'login' || customerAuthMode === 'register') && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Password
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                    <Lock className="mr-2 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required={customerAuthMode !== 'forgotPassword'}
                      value={customerAuthPassword}
                      onChange={(e) => setCustomerAuthPassword(e.target.value)}
                      className="w-full bg-transparent text-sm text-white outline-none"
                      placeholder="Enter your password"
                    />
                  </div>
                </div>
              )}

              {customerAuthMode === 'forgotPassword' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Reset Token
                    </label>
                    <input
                      type="text"
                      value={customerAuthResetToken}
                      onChange={(e) => setCustomerAuthResetToken(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
                      placeholder="Paste reset token"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={customerAuthNewPassword}
                      onChange={(e) => setCustomerAuthNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
                      placeholder="Enter a new password"
                    />
                  </div>
                </>
              )}

              {customerAuthMode === 'verifyEmail' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Verification Token
                  </label>
                  <input
                    type="text"
                    value={customerAuthVerifyToken}
                    onChange={(e) => setCustomerAuthVerifyToken(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
                    placeholder="Paste verification token"
                  />
                </div>
              )}

              {customerAuthMessage && (
                <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-300">
                  {customerAuthMessage}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                {customerAuthMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerAuthMode('forgotPassword');
                      setCustomerAuthMessage('');
                    }}
                    className="text-blue-400 hover:text-blue-300"
                  >
                    Forgot password?
                  </button>
                )}
                {customerAuthMode !== 'verifyEmail' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerAuthMode('verifyEmail');
                      setCustomerAuthMessage('');
                    }}
                    className="text-slate-400 hover:text-white"
                  >
                    Verify email
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                {customerAuthMode === 'login'
                  ? 'Sign In'
                  : customerAuthMode === 'register'
                    ? 'Create Account'
                    : customerAuthMode === 'forgotPassword'
                      ? 'Send Reset Link'
                      : 'Verify Email'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Workspace Body */}
      <main className="flex-1">
        {/* VIEW 1: HOME */}
        {activeTab === 'home' && (
          <HomeView
            products={products}
            projects={projects}
            categories={categories}
            onSelectProduct={setSelectedProduct}
            onSelectProject={setSelectedProject}
            onAddToCart={handleAddToCart}
            setActiveTab={setActiveTab}
            setSelectedCategory={setSelectedCategory}
          />
        )}

        {/* VIEW 2: PRODUCTS CATALOGUE */}
        {activeTab === 'products' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
              <div>
                <button
                  onClick={() => setActiveTab('home')}
                  className="mb-3 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-600"
                >
                  ← Back to Home
                </button>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Products & Components Catalogue
                </h1>
                <p className="text-xs font-mono text-slate-500 mt-1">
                  100% Tested Microcontrollers, Sensors, Displays, Communication & Power Modules
                </p>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search SKU or Name..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onSelect={setSelectedProduct}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-16 text-slate-400 font-mono text-xs">
                No matching products found. Try resetting filters or search query.
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: PROJECT MARKETPLACE */}
        {activeTab === 'projects' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
              <div>
                <button
                  onClick={() => setActiveTab('home')}
                  className="mb-3 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-600"
                >
                  ← Back to Home
                </button>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Engineering Project Marketplace
                </h1>
                <p className="text-xs font-mono text-slate-500 mt-1">
                  Capstone Engineering Packs with Synopsis, Algorithm, Schematics, PCB GERBER & Hardware Kits
                </p>
              </div>

              {/* Filters */}
              <div className="flex items-center space-x-3">
                <select
                  value={projectDifficultyFilter}
                  onChange={(e) => setProjectDifficultyFilter(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900"
                >
                  <option value="">All Difficulties</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredProjects.map((proj) => (
                <ProjectCard key={proj.id} project={proj} onSelect={setSelectedProject} />
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: STEM BUILDER (PCPartPicker) */}
        {activeTab === 'stem-builder' && (
          <StemBuilder
            components={components}
            onAddToCart={handleAddGenericCartItem}
            onSelectProject={setSelectedProject}
            onOpenQuotation={handleOpenQuotation}
          />
        )}

        {/* VIEW 5: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <button
              onClick={() => setActiveTab('home')}
              className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-600"
            >
              ← Back to Home
            </button>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Component Categories</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setActiveTab('products');
                  }}
                  className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mb-4 leading-relaxed">{cat.description}</p>
                  <span className="text-xs font-mono font-bold text-blue-600">
                    Browse Category ({cat.itemCount} items) →
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 6: ABOUT */}
        {activeTab === 'about' && <AboutView />}

        {/* VIEW 7: CONTACT */}
        {activeTab === 'contact' && <ContactView settings={activeSettings} />}
      </main>

      {/* Footer */}
      <Footer settings={activeSettings} setActiveTab={setActiveTab} />

      {/* Modals & Slide-over Drawers */}
      <AdminAuthModal
        isOpen={isAdminAuthModalOpen}
        onClose={() => {
          setIsAdminAuthModalOpen(false);
          if (routePath === '/admin') {
            navigateTo('/');
          }
        }}
        onSuccess={() => {
          setIsAdminAuthModalOpen(false);
          setIsAdminAuthenticated(true);
          setIsAdminMode(true);
          navigateTo('/admin');
        }}
      />

      <QuotationModal
        isOpen={isQuotationModalOpen}
        onClose={() => setIsQuotationModalOpen(false)}
        items={quotationItems}
        sourceName={quotationSource}
        orderId={quotationOrderId}
        companyDetails={activeSettings}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        allProducts={products}
        onSelectRelated={setSelectedProduct}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onAddToCart={handleAddGenericCartItem}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        onOpenQuotation={handleOpenCartQuotation}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        customerSession={customerSession}
        onOrderCompleted={handleOrderCompleted}
      />

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        order={paymentModalOrder}
        settings={activeSettings}
        onPaymentSubmitted={(updatedOrder) => {
          setOrders(orders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
          setPaymentModalOrder(updatedOrder);
        }}
      />

      <OrderTrackerModal
        isOpen={isOrderTrackerOpen}
        onClose={() => setIsOrderTrackerOpen(false)}
        recentOrders={orders}
        customerUser={customerSession}
        customerProfile={customerProfile}
        customerOrders={customerOrders}
        onOpenPaymentModal={handleOpenPaymentModal}
      />
    </div>
  );
}
