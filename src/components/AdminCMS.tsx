import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Boxes,
  Cpu,
  FolderTree,
  ShoppingBag,
  Users,
  FolderArchive,
  Settings,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Upload,
  FileText,
  DollarSign,
  TrendingUp,
  Download,
  MessageSquare,
  Sparkles,
  Printer,
  Search,
  Filter,
  ExternalLink,
  Zap,
  Activity,
  Radio,
  Tv,
  Wrench,
  UploadCloud,
  FileCode,
  Image as ImageIcon,
  FileSpreadsheet,
  Maximize2,
  X,
  Link as LinkIcon,
  Check,
  QrCode,
  CreditCard,
  Star,
  ImagePlus,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  Project,
  ElectronicComponent,
  CompatibilityRule,
  CategoryInfo,
  Order,
  MediaAsset,
  PlatformSettings,
} from '../types';
import { api } from '../lib/api';

import { QuotationItem } from './QuotationModal';
import { ShieldCheck, Lock, KeyRound, Mail } from 'lucide-react';
import { createAdminCredentialRecord, saveStoredAdminAuth } from '../lib/adminAuth';

interface AdminCMSProps {
  products: Product[];
  projects: Project[];
  components: ElectronicComponent[];
  rules: CompatibilityRule[];
  categories: CategoryInfo[];
  orders: Order[];
  mediaAssets: MediaAsset[];
  settings: PlatformSettings;
  onRefreshData: () => void;
  onOpenQuotation?: (items: QuotationItem[], source: string, orderId?: string) => void;
}

export const AdminCMS: React.FC<AdminCMSProps> = ({
  products,
  projects,
  components,
  rules,
  categories,
  orders,
  mediaAssets,
  settings,
  onRefreshData,
  onOpenQuotation,
}) => {
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'products' | 'projects' | 'components' | 'categories' | 'orders' | 'customers' | 'media' | 'settings'
  >('dashboard');

  // Product Modals
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Project Modals
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);

  // Component Modals
  const [editingComponent, setEditingComponent] = useState<Partial<ElectronicComponent> | null>(null);

  // Rule Modal
  const [editingRule, setEditingRule] = useState<Partial<CompatibilityRule> | null>(null);

  // Category Modal
  const [editingCategory, setEditingCategory] = useState<Partial<CategoryInfo> | null>(null);

  // Media Modal
  const [editingMedia, setEditingMedia] = useState<Partial<MediaAsset> | null>(null);

  // Settings State
  const [settingsForm, setSettingsForm] = useState<PlatformSettings>(settings);
  const [newAdminEmail, setNewAdminEmail] = useState('admin@kapiomind.com');
  const [newAdminPasscode, setNewAdminPasscode] = useState('');
  const [passcodeNotice, setPasscodeNotice] = useState('');

  // Sync settings prop to settingsForm state
  useEffect(() => {
    if (settings) {
      setSettingsForm(settings);
    }
  }, [settings]);

  // Product Image Management States
  const [productImageInput, setProductImageInput] = useState('');
  const [showProductMediaPicker, setShowProductMediaPicker] = useState(false);
  const [showDatasheetMediaPicker, setShowDatasheetMediaPicker] = useState(false);

  // Product Image Handlers
  const handleAddProductImageUrl = (urlToAdd?: string) => {
    const targetUrl = (urlToAdd || productImageInput).trim();
    if (!targetUrl || !editingProduct) return;
    const currentImages = editingProduct.images || [];
    setEditingProduct({
      ...editingProduct,
      images: [...currentImages, targetUrl],
    });
    setProductImageInput('');
    setShowProductMediaPicker(false);
  };

  const handleRemoveProductImage = (indexToRemove: number) => {
    if (!editingProduct) return;
    const currentImages = editingProduct.images || [];
    setEditingProduct({
      ...editingProduct,
      images: currentImages.filter((_, idx) => idx !== indexToRemove),
    });
  };

  const handleSetPrimaryProductImage = (indexToPrimary: number) => {
    if (!editingProduct) return;
    const currentImages = [...(editingProduct.images || [])];
    if (indexToPrimary <= 0 || indexToPrimary >= currentImages.length) return;
    const [selected] = currentImages.splice(indexToPrimary, 1);
    currentImages.unshift(selected);
    setEditingProduct({
      ...editingProduct,
      images: currentImages,
    });
  };

  const handleProductLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const currentImages = editingProduct.images || [];
        setEditingProduct({
          ...editingProduct,
          images: [...currentImages, result],
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateAdminPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminPasscode.trim()) return;

    const record = await createAdminCredentialRecord(newAdminEmail, newAdminPasscode);
    await saveStoredAdminAuth(record);

    setPasscodeNotice('🔒 Admin email and passcode updated with salted PBKDF2 protection.');
    setNewAdminEmail('admin@kapiomind.com');
    setNewAdminPasscode('');
    setTimeout(() => setPasscodeNotice(''), 4000);
  };

  React.useEffect(() => {
    if (settings) {
      setSettingsForm(settings);
    }
  }, [settings]);

  // Search Filter in Admin Table
  const [adminSearch, setAdminSearch] = useState('');

  // Search Filters for Electronic Components
  const [componentSearch, setComponentSearch] = useState('');
  const [componentCategoryFilter, setComponentCategoryFilter] = useState('All');

  const filteredComponents = components.filter((comp) => {
    const matchesSearch =
      componentSearch === '' ||
      comp.name.toLowerCase().includes(componentSearch.toLowerCase()) ||
      comp.sku.toLowerCase().includes(componentSearch.toLowerCase()) ||
      (comp.subcategory && comp.subcategory.toLowerCase().includes(componentSearch.toLowerCase())) ||
      (comp.interfaces && comp.interfaces.some((inf) => inf.toLowerCase().includes(componentSearch.toLowerCase())));

    const matchesCategory =
      componentCategoryFilter === 'All' || comp.category === componentCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Media Asset Manager State & Handlers
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaTypeFilter, setMediaTypeFilter] = useState<'all' | 'pdf' | 'image' | 'zip' | 'cad' | 'code'>('all');
  const [selectedPdfPreview, setSelectedPdfPreview] = useState<MediaAsset | null>(null);
  const [copiedAssetId, setCopiedAssetId] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');

  const filteredMediaAssets = mediaAssets.filter((asset) => {
    const matchesSearch =
      mediaSearch === '' ||
      asset.fileName.toLowerCase().includes(mediaSearch.toLowerCase()) ||
      asset.url.toLowerCase().includes(mediaSearch.toLowerCase());

    const matchesType = mediaTypeFilter === 'all' || asset.fileType === mediaTypeFilter;

    return matchesSearch && matchesType;
  });

  const handleDeleteMedia = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this media asset / PDF?')) {
      await api.deleteMediaAsset(id);
      onRefreshData();
    }
  };

  const handleCopyMediaLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedAssetId(id);
    setTimeout(() => setCopiedAssetId(null), 2500);
  };

  const handleFileUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    const sizeStr = file.size >= 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;

    let fileType: 'pdf' | 'image' | 'zip' | 'cad' | 'code' = 'pdf';
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
      fileType = 'image';
    } else if (['pdf'].includes(ext)) {
      fileType = 'pdf';
    } else if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
      fileType = 'zip';
    } else if (['stl', 'step', 'stp', 'dwg', 'dxf', 'cad'].includes(ext)) {
      fileType = 'cad';
    } else if (['cpp', 'ino', 'py', 'js', 'ts', 'json', 'h', 'c', 'doc', 'docx'].includes(ext)) {
      fileType = 'code';
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setEditingMedia({
        fileName: file.name,
        fileType,
        fileSize: sizeStr,
        url: result || URL.createObjectURL(file),
      });
    };
    reader.readAsDataURL(file);
  };

  // Save Handlers
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (editingProduct.id) {
      await api.updateProduct(editingProduct.id, editingProduct);
    } else {
      await api.createProduct(editingProduct);
    }
    setEditingProduct(null);
    onRefreshData();
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    if (editingProject.id) {
      await api.updateProject(editingProject.id, editingProject);
    } else {
      await api.createProject(editingProject);
    }
    setEditingProject(null);
    onRefreshData();
  };

  const handleSaveComponent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComponent) return;

    if (editingComponent.id) {
      await api.updateComponent(editingComponent.id, editingComponent);
    } else {
      await api.createComponent(editingComponent);
    }
    setEditingComponent(null);
    onRefreshData();
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;

    await api.createCompatibilityRule(editingRule);
    setEditingRule(null);
    onRefreshData();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    if (editingCategory.id) {
      await api.updateCategory(editingCategory.id, editingCategory);
    } else {
      await api.createCategory(editingCategory);
    }
    setEditingCategory(null);
    onRefreshData();
  };

  const handleDeleteComponent = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this electronic component?')) {
      await api.deleteComponent(id);
      onRefreshData();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      await api.deleteCategory(id);
      onRefreshData();
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMedia) return;

    await api.uploadMediaAsset(editingMedia);
    setEditingMedia(null);
    onRefreshData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updateSettings(settingsForm);
    alert('Settings saved successfully!');
    onRefreshData();
  };

  // Dashboard Stats Calculations
  const totalRevenue = orders.reduce((sum, o) => sum + o.grandTotal, 0);
  const totalOrders = orders.length;
  const lowStockProducts = products.filter((p) => p.stock < 10);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-4 space-y-2 flex-shrink-0">
        <div className="px-3 py-2 border-b border-slate-800 mb-4">
          <div className="font-bold text-white font-mono text-sm tracking-wide flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>KMC ADMIN CMS</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
            KAPIO Mind Creations v2.0
          </div>
        </div>

        <nav className="space-y-1 font-mono text-xs">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'projects', label: 'Projects & Stages', icon: Boxes },
            { id: 'components', label: 'Components & Compatibility', icon: Cpu },
            { id: 'categories', label: 'Categories', icon: FolderTree },
            { id: 'orders', label: 'Orders Management', icon: ShoppingBag },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'media', label: 'Media Library', icon: FolderArchive },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Workspace View */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h1 className="text-xl font-bold font-mono text-white">Platform Analytics & CMS</h1>
                <p className="text-xs text-slate-400 font-mono">Overview of engineering store metrics & orders</p>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-xs font-mono text-slate-400 mb-1">Total Revenue</div>
                <div className="text-2xl font-bold font-mono text-white">₹{totalRevenue.toFixed(2)}</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-1">+14.2% from last month</div>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-xs font-mono text-slate-400 mb-1">Total Orders</div>
                <div className="text-2xl font-bold font-mono text-white">{totalOrders}</div>
                <div className="text-[10px] text-blue-400 font-mono mt-1">100% WhatsApp Verified</div>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-xs font-mono text-slate-400 mb-1">Published Products</div>
                <div className="text-2xl font-bold font-mono text-white">{products.length}</div>
                <div className="text-[10px] text-slate-400 font-mono mt-1">Across 11 Categories</div>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-xs font-mono text-slate-400 mb-1">Low Stock Alerts</div>
                <div className="text-2xl font-bold font-mono text-amber-400">{lowStockProducts.length}</div>
                <div className="text-[10px] text-amber-400 font-mono mt-1">Items &lt; 10 units</div>
              </div>
            </div>

            {/* Low Stock Table */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
              <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-3">
                Low Stock Hardware Items
              </div>
              <div className="divide-y divide-slate-800 text-xs font-mono">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white">{p.name}</span>
                      <span className="text-slate-500 ml-2">(SKU: {p.sku})</span>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded font-bold">
                      {p.stock} units
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS CMS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h1 className="text-xl font-bold font-mono text-white">Product Management</h1>
                <p className="text-xs text-slate-400 font-mono">Manage catalog, GST rates, datasheets & inventory</p>
              </div>
              <button
                onClick={() =>
                  setEditingProduct({
                    name: 'New Electronic Component',
                    sku: `KMC-PRD-${Math.floor(100 + Math.random() * 900)}`,
                    category: 'Development Boards',
                    price: 299,
                    gstPercent: 18,
                    stock: 50,
                    description: 'High-grade component.',
                    specifications: { Voltage: '3.3V', Interface: 'I2C' },
                    images: ['https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'],
                    visibility: 'Published',
                  })
                }
                className="bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs px-3 py-2 rounded-lg transition-colors flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Create Product</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <div className="p-3 border-b border-slate-800 bg-slate-900/50">
                <input
                  type="text"
                  placeholder="Filter by SKU or name..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="w-full max-w-xs px-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs font-mono text-white focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Image</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Visibility</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {products
                      .filter((p) =>
                        p.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
                        p.sku.toLowerCase().includes(adminSearch.toLowerCase())
                      )
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-slate-900/40">
                          <td className="p-3">
                            {p.images && p.images.length > 0 ? (
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="w-10 h-10 object-cover rounded border border-slate-800 bg-slate-900"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded border border-slate-800 bg-slate-900 flex items-center justify-center text-slate-600">
                                <ImageIcon className="w-4 h-4" />
                              </div>
                            )}
                          </td>
                          <td className="p-3 font-bold text-amber-400">{p.sku}</td>
                          <td className="p-3 font-bold text-white max-w-xs truncate">{p.name}</td>
                          <td className="p-3 text-slate-400">{p.category}</td>
                          <td className="p-3 font-bold text-emerald-400">₹{p.price}</td>
                          <td className="p-3">{p.stock}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                p.visibility === 'Published'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {p.visibility}
                            </span>
                          </td>
                          <td className="p-3 text-right space-x-2">
                            <button
                              onClick={() => setEditingProduct(p)}
                              className="p-1 hover:text-blue-400"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => api.duplicateProduct(p.id).then(() => onRefreshData())}
                              className="p-1 hover:text-amber-400"
                              title="Duplicate"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => api.deleteProduct(p.id).then(() => onRefreshData())}
                              className="p-1 hover:text-rose-400"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* EDIT / CREATE PRODUCT MODAL */}
        {editingProduct && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl w-full text-slate-100 font-mono text-xs max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <Package className="w-5 h-5 text-blue-400" />
                  <h3 className="text-sm font-bold text-white">
                    {editingProduct.id ? 'Edit Product Item' : 'Create New Catalog Product'}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductMediaPicker(false);
                    setShowDatasheetMediaPicker(false);
                  }}
                  className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                {/* 1. Name & Category */}
                <div>
                  <label className="block text-slate-400 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g. ESP32-WROOM-32D Development Board"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select
                      value={editingProduct.category || 'Development Boards'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as ProductCategory })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    >
                      {categories && categories.length > 0 ? (
                        categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="Development Boards">Development Boards</option>
                          <option value="Sensors">Sensors</option>
                          <option value="Communication">Communication</option>
                          <option value="Displays">Displays</option>
                          <option value="Motors">Motors</option>
                          <option value="Drivers">Drivers</option>
                          <option value="Power">Power</option>
                          <option value="Mechanical">Mechanical</option>
                          <option value="Tools">Tools</option>
                          <option value="Accessories">Accessories</option>
                          <option value="STEM Kits">STEM Kits</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Subcategory</label>
                    <input
                      type="text"
                      value={editingProduct.subcategory || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, subcategory: e.target.value })}
                      placeholder="e.g. Microcontrollers / Wi-Fi & BT"
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                {/* 2. SKU, Price, GST % & Stock */}
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">SKU Code</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.sku || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editingProduct.price || 0}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">GST Tax (%)</label>
                    <input
                      type="number"
                      value={editingProduct.gstPercent ?? 18}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          gstPercent: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Stock Level</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editingProduct.stock || 0}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stock: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                {/* 3. PRODUCT IMAGES & IMAGE LINK EDITING (Core User Request) */}
                <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-blue-400 font-bold">
                      <ImageIcon className="w-4 h-4" />
                      <span>Product Image Gallery & Link Management</span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {(editingProduct.images || []).length} Image(s) Attached
                    </span>
                  </div>

                  {/* Thumbnail List */}
                  {(editingProduct.images || []).length > 0 ? (
                    <div className="grid grid-cols-4 gap-3">
                      {(editingProduct.images || []).map((imgUrl, idx) => (
                        <div
                          key={idx}
                          className="relative group bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col items-center p-1.5"
                        >
                          <img
                            src={imgUrl}
                            alt={`Product image ${idx + 1}`}
                            className="w-full h-20 object-cover rounded bg-slate-950"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80';
                            }}
                          />
                          <div className="w-full mt-1 flex items-center justify-between text-[10px]">
                            {idx === 0 ? (
                              <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 font-bold rounded flex items-center space-x-1">
                                <Star className="w-2.5 h-2.5 fill-blue-400" />
                                <span>Cover</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryProductImage(idx)}
                                className="text-slate-400 hover:text-amber-400 transition-colors"
                                title="Set as primary cover image"
                              >
                                Set Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveProductImage(idx)}
                              className="text-rose-400 hover:text-rose-300 p-0.5"
                              title="Delete image"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 border border-dashed border-slate-800 rounded-lg text-center text-slate-500 text-[11px]">
                      No images added yet. Add an image URL, upload a file, or pick from the Media Library below.
                    </div>
                  )}

                  {/* Add Image Link Controls */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="block text-slate-400 text-[11px] font-semibold">
                      Add Product Image or Image Link
                    </label>
                    <div className="flex space-x-2">
                      <div className="relative flex-1">
                        <input
                          type="url"
                          value={productImageInput}
                          onChange={(e) => setProductImageInput(e.target.value)}
                          placeholder="Paste image URL (https://images.unsplash.com/...)"
                          className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white text-xs pl-7"
                        />
                        <LinkIcon className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2.5" />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddProductImageUrl()}
                        disabled={!productImageInput.trim()}
                        className="px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded flex items-center space-x-1 text-xs"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Add Link</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-3 pt-1">
                      {/* Option B: Local File Upload */}
                      <label className="cursor-pointer px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 flex items-center space-x-1.5 transition-colors">
                        <UploadCloud className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Upload Image File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductLocalFileUpload}
                          className="hidden"
                        />
                      </label>

                      {/* Option C: Media Library Asset Picker */}
                      <button
                        type="button"
                        onClick={() => setShowProductMediaPicker(!showProductMediaPicker)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 flex items-center space-x-1.5 transition-colors"
                      >
                        <FolderArchive className="w-3.5 h-3.5 text-amber-400" />
                        <span>{showProductMediaPicker ? 'Close Library Picker' : 'Pick from Media Assets'}</span>
                      </button>
                    </div>

                    {/* Media Assets Picker Dropdown / Grid */}
                    {showProductMediaPicker && (
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg max-h-48 overflow-y-auto space-y-2 mt-2">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          Select from Media Asset Library
                        </div>
                        {mediaAssets && mediaAssets.length > 0 ? (
                          <div className="grid grid-cols-3 gap-2">
                            {mediaAssets.map((asset) => (
                              <div
                                key={asset.id}
                                onClick={() => handleAddProductImageUrl(asset.url)}
                                className="cursor-pointer p-1.5 bg-slate-950 hover:bg-blue-900/30 border border-slate-800 hover:border-blue-500 rounded flex items-center space-x-2 transition-all"
                              >
                                {asset.fileType === 'image' || asset.url.match(/\.(jpg|jpeg|png|webp|gif)/i) ? (
                                  <img src={asset.url} alt={asset.fileName} className="w-8 h-8 object-cover rounded bg-slate-900" />
                                ) : (
                                  <div className="w-8 h-8 bg-slate-800 rounded flex items-center justify-center text-slate-400">
                                    <FileText className="w-4 h-4" />
                                  </div>
                                )}
                                <div className="truncate flex-1">
                                  <p className="text-[10px] text-slate-200 font-bold truncate">{asset.fileName}</p>
                                  <p className="text-[9px] text-slate-500">{asset.fileType.toUpperCase()}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-500 text-[11px]">No assets in Media Library yet. Upload in the Media tab!</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Datasheet PDF & Documentation Links */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Datasheet PDF URL</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={editingProduct.datasheetUrl || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, datasheetUrl: e.target.value })}
                        placeholder="https://.../datasheet.pdf"
                        className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white pl-7"
                      />
                      <FileText className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2.5" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">User Manual / Schematic URL</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={editingProduct.manualUrl || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, manualUrl: e.target.value })}
                        placeholder="https://.../manual.pdf"
                        className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white pl-7"
                      />
                      <FileCode className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2.5" />
                    </div>
                  </div>
                </div>

                {/* 5. Visibility & Description */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Store Visibility</label>
                    <select
                      value={editingProduct.visibility || 'Published'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, visibility: e.target.value as any })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    >
                      <option value="Published">Published (Active on Store)</option>
                      <option value="Draft">Draft (Internal Only)</option>
                      <option value="Hidden">Hidden</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Product Description</label>
                  <textarea
                    rows={3}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    placeholder="Enter detailed description, pinout overview, and STEM applications..."
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Modal Footer Buttons */}
                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setShowProductMediaPicker(false);
                      setShowDatasheetMediaPicker(false);
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded text-white font-bold flex items-center space-x-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Product</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: PROJECTS & STAGE MANAGER */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h1 className="text-xl font-bold font-mono text-white">Project & Stage Manager</h1>
                <p className="text-xs text-slate-400 font-mono">
                  Configure multi-stage engineering projects & downloadable assets
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {projects.map((proj) => (
                <div key={proj.id} className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs font-mono text-amber-400 font-bold">{proj.category}</div>
                      <h3 className="text-base font-bold text-white mt-0.5">{proj.title}</h3>
                      <div className="text-xs text-slate-400 font-mono mt-1">
                        Difficulty: {proj.difficulty} | Budget: ₹{proj.estimatedBudget}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          api.addProjectStage(proj.id, {
                            title: `Stage ${proj.stages.length}: Custom Phase`,
                            price: 999,
                            description: 'Newly configured stage phase.',
                            features: ['Stage Documentation'],
                          }).then(() => onRefreshData());
                        }}
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-mono flex items-center space-x-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Stage</span>
                      </button>
                    </div>
                  </div>

                  {/* Stage List */}
                  <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {proj.stages.map((stg) => (
                      <div
                        key={stg.id}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-blue-400">Stage {stg.stageNumber}</span>
                          <span className="text-amber-400 font-bold">
                            {stg.isFree ? 'FREE' : `₹${stg.price}`}
                          </span>
                        </div>
                        <div className="font-semibold text-white truncate">{stg.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: COMPONENTS & COMPATIBILITY RULES */}
        {activeTab === 'components' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
              <div>
                <h1 className="text-xl font-bold font-mono text-white flex items-center space-x-2">
                  <Cpu className="w-5 h-5 text-amber-400" />
                  <span>STEM Kit Components & Compatibility Engine</span>
                </h1>
                <p className="text-xs text-slate-400 font-mono">
                  Manage electronic inventory, tech specs, datasheets, and compatibility rules
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() =>
                    setEditingRule({
                      sourceComponentId: components[0]?.id || '',
                      targetComponentId: components[1]?.id || '',
                      relationType: 'Compatible',
                      notes: '',
                    })
                  }
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-mono text-xs rounded-xl font-bold border border-slate-700 flex items-center space-x-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Rule</span>
                </button>

                <button
                  onClick={() =>
                    setEditingComponent({
                      name: '',
                      sku: `KMC-CMP-${Math.floor(1000 + Math.random() * 9000)}`,
                      category: 'Development Boards',
                      subcategory: 'Microcontroller',
                      price: 299,
                      gstPercent: 18,
                      stock: 50,
                      voltageRange: '3.3V - 5V',
                      currentDraw: '100mA',
                      powerDraw: '0.5W',
                      interfaces: ['I2C', 'UART'],
                      compatibleBoards: ['ESP32', 'Arduino Uno'],
                      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
                    })
                  }
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs rounded-xl font-bold flex items-center space-x-1.5 shadow-md transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add STEM Component</span>
                </button>
              </div>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search by component name, SKU, specs or interface (e.g. I2C, ESP32)..."
                  value={componentSearch}
                  onChange={(e) => setComponentSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={componentCategoryFilter}
                  onChange={(e) => setComponentCategoryFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* STEM Components Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredComponents.map((comp) => (
                <div key={comp.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3 font-mono hover:border-slate-700 transition-colors">
                  <div>
                    <div className="flex items-start space-x-3">
                      <img
                        src={comp.imageUrl}
                        alt={comp.name}
                        className="w-16 h-16 object-cover rounded-lg border border-slate-800 bg-slate-900 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-amber-400 font-bold">{comp.sku}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            comp.stock > 10
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {comp.stock > 0 ? `Stock: ${comp.stock}` : 'Out of Stock'}
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-white truncate mt-0.5">{comp.name}</h3>
                        <div className="text-[11px] text-slate-400 mt-0.5">{comp.category} • {comp.subcategory || 'General'}</div>
                      </div>
                    </div>

                    {/* Specifications Summary */}
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-slate-300">
                        <span className="text-slate-500">Price & GST:</span>
                        <span className="text-emerald-400 font-bold">₹{comp.price} (+{comp.gstPercent || 18}% GST)</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span className="text-slate-500">Voltage / Power:</span>
                        <span className="text-slate-300">{comp.voltageRange || 'N/A'} • {comp.powerDraw || 'N/A'}</span>
                      </div>
                      {comp.interfaces && comp.interfaces.length > 0 && (
                        <div className="flex items-center space-x-1 flex-wrap gap-1 pt-1">
                          <span className="text-slate-500 text-[10px]">Interfaces:</span>
                          {comp.interfaces.map((inf, idx) => (
                            <span key={idx} className="bg-slate-900 border border-slate-800 text-blue-400 px-1.5 py-0.5 rounded text-[10px]">
                              {inf}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    {comp.datasheetUrl ? (
                      <a
                        href={comp.datasheetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-blue-400 hover:underline flex items-center space-x-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Datasheet</span>
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-600">No Datasheet</span>
                    )}

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setEditingComponent(comp)}
                        className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-900 rounded-lg transition-colors"
                        title="Edit Component"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteComponent(comp.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors"
                        title="Delete Component"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Compatibility Engine Matrix */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 font-mono">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Active Compatibility Engine Rules Matrix ({rules.length})
                </div>
              </div>

              <div className="space-y-2">
                {rules.map((r) => {
                  const srcComp = components.find((c) => c.id === r.sourceComponentId);
                  const tgtComp = components.find((c) => c.id === r.targetComponentId);

                  return (
                    <div
                      key={r.id}
                      className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs flex items-center justify-between"
                    >
                      <div>
                        <span className="text-amber-400 font-bold">{srcComp?.name || r.sourceComponentId}</span>
                        <span className={`mx-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.relationType === 'Compatible'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : r.relationType === 'Requires'
                            ? 'bg-amber-500/20 text-amber-300'
                            : r.relationType === 'Incompatible'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}>
                          {r.relationType}
                        </span>
                        <span className="text-blue-400 font-bold">{tgtComp?.name || r.targetComponentId}</span>
                        {r.notes && <div className="text-[10px] text-slate-400 mt-0.5">{r.notes}</div>}
                      </div>

                      <button
                        onClick={() => api.deleteCompatibilityRule(r.id).then(() => onRefreshData())}
                        className="text-rose-400 hover:underline text-xs"
                      >
                        Remove Rule
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
              <div>
                <h1 className="text-xl font-bold font-mono text-white flex items-center space-x-2">
                  <FolderTree className="w-5 h-5 text-amber-400" />
                  <span>Categories Management</span>
                </h1>
                <p className="text-xs text-slate-400 font-mono">
                  Manage platform product categories, icons, image previews, and item metrics
                </p>
              </div>

              <button
                onClick={() =>
                  setEditingCategory({
                    name: 'Sensors',
                    description: 'High-precision sensors and modules for electronics & IoT projects.',
                    subcategoryCount: 1,
                    itemCount: 0,
                    iconName: 'Cpu',
                    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
                  })
                }
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs rounded-xl font-bold flex items-center space-x-1.5 shadow-md transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="h-28 bg-slate-900 relative overflow-hidden">
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                      <div className="absolute bottom-2.5 left-3.5 right-3.5 flex justify-between items-end">
                        <span className="font-bold text-white font-mono text-sm drop-shadow-md">{cat.name}</span>
                        <span className="text-[10px] font-mono bg-amber-500/20 border border-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full backdrop-blur-sm">
                          {cat.itemCount || 0} Items
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between text-slate-400 text-[11px]">
                        <span>Icon: {cat.iconName || 'Cpu'}</span>
                        <span>Subcategories: {cat.subcategoryCount || 1}</span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-slate-900/50 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">ID: {cat.id}</span>
                    <div className="flex items-center space-x-2 font-mono">
                      <button
                        onClick={() => setEditingCategory(cat)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950 text-rose-400 rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h1 className="text-xl font-bold font-mono text-white border-b border-slate-800 pb-4">
              Orders Management
            </h1>
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="p-5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-amber-400 text-sm">ORDER #{ord.id}</span>
                        <span
                          className={`px-2 py-0.5 text-[10px] rounded font-bold ${
                            ord.status === 'Payment Verified'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : ord.status === 'Payment Submitted'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : ord.status === 'Payment Rejected'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      <div className="text-white font-bold text-xs mt-1.5">{ord.customer.fullName || 'Customer'} ({ord.customer.phone})</div>
                      <div className="text-slate-400">{ord.customer.address}, {ord.customer.city}</div>
                      
                      {/* UPI Payment Metadata */}
                      <div className="mt-2 text-[11px] bg-slate-900 p-2 rounded border border-slate-800 space-y-0.5">
                        <div className="text-slate-300">
                          <span className="text-slate-500">Payment Method:</span> {ord.paymentMethod || 'Dynamic UPI QR'}
                        </div>
                        {ord.upiId && (
                          <div className="text-slate-300">
                            <span className="text-slate-500">Business UPI ID:</span> {ord.upiId}
                          </div>
                        )}
                        {ord.paymentSubmittedAt && (
                          <div className="text-amber-300">
                            <span className="text-slate-500">Payment Submitted At:</span> {new Date(ord.paymentSubmittedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-bold text-emerald-400">₹{ord.grandTotal}</div>
                      <div className="text-xs text-slate-400 mt-1">{ord.items.length} items</div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                    {onOpenQuotation && (
                      <button
                        onClick={() => {
                          const qItems: QuotationItem[] = ord.items.map((i) => ({
                            id: i.id,
                            name: i.title,
                            quantity: i.quantity,
                            unitPrice: Math.round(i.price / 1.18),
                            gstPercent: 18,
                            sku: i.sku,
                          }));
                          onOpenQuotation(qItems, `Order #${ord.id}`, ord.id);
                        }}
                        className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded font-bold flex items-center space-x-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View Tax Invoice</span>
                      </button>
                    )}
                    <button
                      onClick={() =>
                        api.updateOrderStatus(ord.id, {
                          status: 'Payment Verified',
                          paymentStatus: 'Payment Verified',
                          note: 'Payment manually verified by admin',
                        }).then(() => onRefreshData())
                      }
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold"
                    >
                      Verify Payment
                    </button>
                    <button
                      onClick={() =>
                        api.updateOrderStatus(ord.id, {
                          status: 'Payment Rejected',
                          paymentStatus: 'Payment Rejected',
                          note: 'Payment rejected by admin',
                        }).then(() => onRefreshData())
                      }
                      className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold"
                    >
                      Reject Payment
                    </button>
                    <button
                      onClick={() =>
                        api.updateOrderStatus(ord.id, { status: 'Packing' }).then(() => onRefreshData())
                      }
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold"
                    >
                      Mark Packing
                    </button>
                    <button
                      onClick={() =>
                        api.updateOrderStatus(ord.id, { status: 'Completed' }).then(() => onRefreshData())
                      }
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold"
                    >
                      Mark Completed
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <h1 className="text-xl font-bold font-mono text-white border-b border-slate-800 pb-4">
              Registered Customer Records
            </h1>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-xs font-mono space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between">
                  <div>
                    <div className="font-bold text-white">{o.customer.fullName || 'Customer'}</div>
                    <div className="text-slate-400">{o.customer.phone} | {o.customer.email || 'No email'}</div>
                  </div>
                  <div className="text-right text-slate-400">
                    Order Total: ₹{o.grandTotal}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: MEDIA & DOCUMENT LIBRARY */}
        {activeTab === 'media' && (
          <div className="space-y-6 font-mono">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
              <div>
                <h1 className="text-xl font-bold text-white flex items-center space-x-2">
                  <FolderArchive className="w-5 h-5 text-amber-400" />
                  <span>Media & Technical Document Manager</span>
                </h1>
                <p className="text-xs text-slate-400">
                  Upload & manage technical datasheets, PDF lab guides, schematics, 3D STL CAD models, and product photos
                </p>
              </div>

              <button
                onClick={() => {
                  setUploadMode('file');
                  setEditingMedia({
                    fileName: '',
                    fileType: 'pdf',
                    fileSize: '1.2 MB',
                    url: '',
                  });
                }}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-md transition-colors"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload PDF / Media Asset</span>
              </button>
            </div>

            {/* Metrics Overview Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Total Media Assets</div>
                  <div className="text-lg font-bold text-white mt-0.5">{mediaAssets.length} Files</div>
                </div>
                <FolderArchive className="w-6 h-6 text-slate-700" />
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-rose-400 font-bold uppercase flex items-center space-x-1">
                    <FileText className="w-3 h-3" />
                    <span>PDF Datasheets & Guides</span>
                  </div>
                  <div className="text-lg font-bold text-rose-400 mt-0.5">
                    {mediaAssets.filter((m) => m.fileType === 'pdf').length} Documents
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-blue-400 font-bold uppercase flex items-center space-x-1">
                    <ImageIcon className="w-3 h-3" />
                    <span>Product Images</span>
                  </div>
                  <div className="text-lg font-bold text-blue-400 mt-0.5">
                    {mediaAssets.filter((m) => m.fileType === 'image').length} Photos
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-emerald-400 font-bold uppercase flex items-center space-x-1">
                    <Boxes className="w-3 h-3" />
                    <span>CAD, ZIP & Gerber</span>
                  </div>
                  <div className="text-lg font-bold text-emerald-400 mt-0.5">
                    {mediaAssets.filter((m) => m.fileType !== 'pdf' && m.fileType !== 'image').length} Packages
                  </div>
                </div>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search files by name, PDF title or URL..."
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              {/* Type Pills */}
              <div className="flex items-center space-x-1 overflow-x-auto pb-1 md:pb-0 text-xs">
                {(
                  [
                    { id: 'all', label: 'All Files' },
                    { id: 'pdf', label: '📄 PDFs & Lab Guides' },
                    { id: 'image', label: '🖼️ Images' },
                    { id: 'zip', label: '📦 ZIP / Gerber' },
                    { id: 'cad', label: '🧊 3D CAD / STL' },
                    { id: 'code', label: '💻 Firmware / Code' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    onClick={() => setMediaTypeFilter(pill.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      mediaTypeFilter === pill.id
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Media Asset Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMediaAssets.map((asset) => {
                const isPdf = asset.fileType === 'pdf';
                const isImage = asset.fileType === 'image';
                const isZip = asset.fileType === 'zip';
                const isCad = asset.fileType === 'cad';

                return (
                  <div
                    key={asset.id}
                    className={`bg-slate-950 border rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all hover:border-slate-700 group ${
                      isPdf
                        ? 'border-rose-900/40 bg-gradient-to-b from-rose-950/20 to-slate-950'
                        : isImage
                        ? 'border-blue-900/30'
                        : 'border-slate-800'
                    }`}
                  >
                    <div>
                      {/* Top Type Header */}
                      <div className="flex items-center justify-between text-[10px] mb-2">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold uppercase flex items-center space-x-1 ${
                            isPdf
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : isImage
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : isZip
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {isPdf && <FileText className="w-3 h-3 mr-1" />}
                          {isImage && <ImageIcon className="w-3 h-3 mr-1" />}
                          {isZip && <FolderArchive className="w-3 h-3 mr-1" />}
                          {isCad && <Boxes className="w-3 h-3 mr-1" />}
                          <span>{asset.fileType.toUpperCase()}</span>
                        </span>

                        <span className="text-slate-500 text-[10px]">{asset.fileSize}</span>
                      </div>

                      {/* File Visual Feature Box */}
                      {isImage ? (
                        <div className="h-32 bg-slate-900 rounded-xl overflow-hidden mb-2.5 border border-slate-800 relative group-hover:border-blue-500/50 transition-colors">
                          <img
                            src={asset.url}
                            alt={asset.fileName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ) : isPdf ? (
                        <div
                          onClick={() => setSelectedPdfPreview(asset)}
                          className="h-28 bg-rose-950/30 border border-rose-800/30 rounded-xl p-3 flex flex-col items-center justify-center text-center mb-2.5 cursor-pointer hover:bg-rose-950/60 transition-colors group/pdf"
                        >
                          <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-1.5 shadow-inner group-hover/pdf:scale-110 transition-transform">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] text-rose-300 font-bold">PDF Document / Lab Guide</span>
                          <span className="text-[9px] text-slate-500 mt-0.5 truncate max-w-full">Click preview to view</span>
                        </div>
                      ) : (
                        <div className="h-24 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-center text-center mb-2.5">
                          <FolderArchive className="w-8 h-8 text-amber-400 mb-1" />
                          <span className="text-[10px] text-slate-400">{asset.fileType.toUpperCase()} Archive File</span>
                        </div>
                      )}

                      {/* File Name */}
                      <h3
                        className="text-xs font-bold text-white truncate hover:text-amber-400 transition-colors cursor-pointer"
                        title={asset.fileName}
                        onClick={() => {
                          if (isPdf) setSelectedPdfPreview(asset);
                        }}
                      >
                        {asset.fileName}
                      </h3>
                      <p className="text-[10px] text-slate-500 mt-1">Uploaded: {asset.uploadedAt || '2026-07-27'}</p>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] gap-1">
                      {isPdf && (
                        <button
                          onClick={() => setSelectedPdfPreview(asset)}
                          className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg font-bold flex items-center space-x-1 border border-rose-500/30 text-[10px] transition-colors"
                          title="In-App PDF Viewer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Preview PDF</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleCopyMediaLink(asset.url, asset.id)}
                        className={`px-2 py-1 rounded-lg font-bold flex items-center space-x-1 text-[10px] transition-colors ${
                          copiedAssetId === asset.id
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                        }`}
                        title="Copy Asset URL"
                      >
                        {copiedAssetId === asset.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedAssetId === asset.id ? 'Copied!' : 'Copy Link'}</span>
                      </button>

                      <a
                        href={asset.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-slate-400 hover:text-amber-400 hover:bg-slate-900 rounded-lg transition-colors"
                        title="Open External URL"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        onClick={() => handleDeleteMedia(asset.id)}
                        className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors"
                        title="Delete File"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredMediaAssets.length === 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 space-y-2">
                <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                <div className="text-sm font-bold text-slate-300">No Media or PDF Files Found</div>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No assets matched your search query or selected type filter. Upload a new PDF datasheet or media file above.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 9: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h1 className="text-xl font-bold font-mono text-white">Platform Store & Payment Settings</h1>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  Configure store branding, business tax details, dynamic UPI payment VPAs, and shipping rules.
                </p>
              </div>
              <button
                onClick={handleSaveSettings}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold rounded-lg shadow-lg flex items-center space-x-2 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Save All Settings</span>
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6 font-mono text-xs">
              {/* 1. DYNAMIC BUSINESS UPI PAYMENT CONFIGURATION (Core Request) */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 p-5 border border-blue-500/30 rounded-2xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-400">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                        <span>Business UPI VPA & Instant Checkout</span>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-bold">
                          Active
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Used for GPay, PhonePe, Paytm, BHIM QR codes & WhatsApp payments.
                      </p>
                    </div>
                  </div>
                  <CreditCard className="w-6 h-6 text-slate-600" />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">
                      Business UPI ID / Virtual Payment Address (VPA)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={settingsForm.upiId || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                        placeholder="e.g. kapiomind@hdfcbank or store@icici"
                        className="w-full p-2.5 bg-slate-950 border border-blue-500/40 rounded-xl text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-blue-400 pl-8"
                      />
                      <Zap className="w-4 h-4 text-emerald-400 absolute left-2.5 top-3" />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                      💡 This UPI VPA is embedded into dynamic QR codes generated during checkout, invoice PDFs,
                      and automated WhatsApp payment links sent to buyers.
                    </p>
                  </div>

                  {/* UPI QR Live Test Preview Card */}
                  <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                        Live UPI Payload Format Test
                      </span>
                      <p className="text-[11px] text-slate-300 font-mono truncate max-w-md">
                        upi://pay?pa=<span className="text-emerald-400 font-bold">{settingsForm.upiId || 'kapiomind@hdfcbank'}</span>&pn={encodeURIComponent(settingsForm.companyName || 'KMC')}&cu=INR
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(settingsForm.upiId || 'kapiomind@hdfcbank');
                        alert(`Copied UPI VPA: ${settingsForm.upiId || 'kapiomind@hdfcbank'}`);
                      }}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold rounded-lg border border-slate-700 flex items-center space-x-1"
                    >
                      <Copy className="w-3 h-3 text-amber-400" />
                      <span>Copy VPA</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. STORE BRANDING & TAX IDENTITY */}
              <div className="bg-slate-950 p-5 border border-slate-800 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2 flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>Store Branding & Legal Tax Identity</span>
                </h3>

                <div>
                  <label className="block text-slate-400 mb-1">Company / Store Name</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.companyName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">GSTIN Number</label>
                    <input
                      type="text"
                      value={settingsForm.gstin}
                      onChange={(e) => setSettingsForm({ ...settingsForm, gstin: e.target.value })}
                      placeholder="e.g. 29KMCIO9823E1Z4"
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white uppercase focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">WhatsApp Order Number</label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                      placeholder="e.g. 919876543210"
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Registered Lab / Business Address</label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* 3. SHIPPING & CUSTOMER SUPPORT CONFIG */}
              <div className="bg-slate-950 p-5 border border-slate-800 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2 flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Dispatch Charges & Support Settings</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Default Standard Shipping (₹)</label>
                    <input
                      type="number"
                      value={settingsForm.defaultShippingCharge ?? 90}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          defaultShippingCharge: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Free Shipping Order Threshold (₹)</label>
                    <input
                      type="number"
                      value={settingsForm.freeShippingThreshold ?? 2000}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          freeShippingThreshold: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Support Email</label>
                    <input
                      type="email"
                      value={settingsForm.supportEmail || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })}
                      placeholder="orders@kapio.in"
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Support Helpline Phone</label>
                    <input
                      type="text"
                      value={settingsForm.supportPhone || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, supportPhone: e.target.value })}
                      placeholder="+91 80 4920 1800"
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Announcement Top Banner Message</label>
                  <input
                    type="text"
                    value={settingsForm.bannerMessage || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, bannerMessage: e.target.value })}
                    placeholder="e.g. ⚡ Express Dispatch across India..."
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-white"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="checkbox"
                    id="enableWhatsAppCheckout"
                    checked={settingsForm.enableWhatsAppCheckout ?? true}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, enableWhatsAppCheckout: e.target.checked })
                    }
                    className="w-4 h-4 accent-blue-600 rounded bg-slate-900 border-slate-800"
                  />
                  <label htmlFor="enableWhatsAppCheckout" className="text-slate-300 font-bold cursor-pointer">
                    Enable WhatsApp 1-Click Direct Order Checkout
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm shadow-lg flex items-center justify-center space-x-2 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Save & Update Platform Settings</span>
              </button>
            </form>

            {/* Admin Security & Encryption Section */}
            <div className="pt-6 border-t border-slate-800 font-mono text-xs space-y-4">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span>Admin Passcode & Encryption Security</span>
              </div>

              {passcodeNotice && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-lg text-xs font-bold">
                  {passcodeNotice}
                </div>
              )}

              <form onSubmit={handleUpdateAdminPasscode} className="space-y-3 bg-slate-950 p-4 border border-slate-800 rounded-xl">
                <div>
                  <label className="block text-slate-300 mb-1 font-bold">Admin Email</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="Enter admin email..."
                      className="w-full p-2.5 pr-10 bg-slate-900 border border-slate-800 rounded-lg text-white focus:border-amber-400 focus:outline-none"
                    />
                    <Mail className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-bold">Set New Admin Security Passcode / PIN</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={newAdminPasscode}
                      onChange={(e) => setNewAdminPasscode(e.target.value)}
                      placeholder="Enter new admin PIN..."
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1.5 block">
                    Credentials are protected with salted PBKDF2 and stored locally in the browser.
                  </span>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg flex items-center space-x-1.5 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Update Encrypted Admin Passcode</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* EDIT / CREATE COMPONENT MODAL */}
        {editingComponent && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 text-slate-100 space-y-4 my-auto font-mono text-xs max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-amber-400" />
                  <span>{editingComponent.id ? 'Edit STEM Component' : 'Add New STEM Component'}</span>
                </h2>
                <button
                  onClick={() => setEditingComponent(null)}
                  className="text-slate-400 hover:text-white font-bold text-base"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveComponent} className="space-y-3">
                <div>
                  <label className="block text-slate-400 mb-1">Component Name</label>
                  <input
                    type="text"
                    required
                    value={editingComponent.name || ''}
                    onChange={(e) => setEditingComponent({ ...editingComponent, name: e.target.value })}
                    placeholder="e.g. ESP32-WROOM-32D Development Board"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">SKU</label>
                    <input
                      type="text"
                      required
                      value={editingComponent.sku || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, sku: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select
                      value={editingComponent.category || 'Development Boards'}
                      onChange={(e) =>
                        setEditingComponent({ ...editingComponent, category: e.target.value as any })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Subcategory</label>
                    <input
                      type="text"
                      value={editingComponent.subcategory || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, subcategory: e.target.value })}
                      placeholder="e.g. Microcontroller, OLED, Sensor"
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={editingComponent.price || 0}
                      onChange={(e) =>
                        setEditingComponent({ ...editingComponent, price: parseFloat(e.target.value) })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Stock Level</label>
                    <input
                      type="number"
                      required
                      value={editingComponent.stock || 0}
                      onChange={(e) =>
                        setEditingComponent({ ...editingComponent, stock: parseInt(e.target.value, 10) })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">GST Percent (%)</label>
                    <input
                      type="number"
                      value={editingComponent.gstPercent || 18}
                      onChange={(e) =>
                        setEditingComponent({ ...editingComponent, gstPercent: parseFloat(e.target.value) })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Voltage Range</label>
                    <input
                      type="text"
                      value={editingComponent.voltageRange || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, voltageRange: e.target.value })}
                      placeholder="e.g. 3.3V - 5V"
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Current Draw</label>
                    <input
                      type="text"
                      value={editingComponent.currentDraw || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, currentDraw: e.target.value })}
                      placeholder="e.g. 120mA"
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Power Draw</label>
                    <input
                      type="text"
                      value={editingComponent.powerDraw || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, powerDraw: e.target.value })}
                      placeholder="e.g. 0.6W"
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Interfaces (Comma separated)</label>
                  <input
                    type="text"
                    value={editingComponent.interfaces ? editingComponent.interfaces.join(', ') : ''}
                    onChange={(e) =>
                      setEditingComponent({
                        ...editingComponent,
                        interfaces: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                    placeholder="e.g. I2C, SPI, UART, Analog, GPIO"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Compatible Boards (Comma separated)</label>
                  <input
                    type="text"
                    value={editingComponent.compatibleBoards ? editingComponent.compatibleBoards.join(', ') : ''}
                    onChange={(e) =>
                      setEditingComponent({
                        ...editingComponent,
                        compatibleBoards: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                    placeholder="e.g. ESP32, Arduino Uno, Raspberry Pi"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Image URL</label>
                    <input
                      type="text"
                      value={editingComponent.imageUrl || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, imageUrl: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Datasheet URL</label>
                    <input
                      type="text"
                      value={editingComponent.datasheetUrl || ''}
                      onChange={(e) => setEditingComponent({ ...editingComponent, datasheetUrl: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEditingComponent(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded text-white font-bold">
                    Save Component
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EDIT / CREATE CATEGORY MODAL */}
        {editingCategory && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 text-slate-100 space-y-4 my-auto font-mono text-xs">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-white flex items-center space-x-2">
                  <FolderTree className="w-4 h-4 text-amber-400" />
                  <span>{editingCategory.id ? 'Edit Category' : 'Add New Category'}</span>
                </h2>
                <button
                  onClick={() => setEditingCategory(null)}
                  className="text-slate-400 hover:text-white font-bold text-base"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveCategory} className="space-y-3">
                <div>
                  <label className="block text-slate-400 mb-1">Category Name</label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value as any })}
                    placeholder="e.g. Sensors, Development Boards, STEM Kits"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Icon Name</label>
                    <select
                      value={editingCategory.iconName || 'Cpu'}
                      onChange={(e) => setEditingCategory({ ...editingCategory, iconName: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    >
                      <option value="Cpu">Cpu</option>
                      <option value="Activity">Activity (Sensors)</option>
                      <option value="Radio">Radio (Wireless)</option>
                      <option value="Tv">Tv (Displays)</option>
                      <option value="Zap">Zap (Power)</option>
                      <option value="Wrench">Wrench (Tools)</option>
                      <option value="Box">Box (Mechanical)</option>
                      <option value="Package">Package (STEM Kits)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Subcategory Count</label>
                    <input
                      type="number"
                      value={editingCategory.subcategoryCount || 1}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, subcategoryCount: parseInt(e.target.value, 10) })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={editingCategory.description || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    placeholder="Brief overview of this product category..."
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Category Image URL</label>
                  <input
                    type="text"
                    value={editingCategory.imageUrl || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, imageUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded text-white font-bold">
                    Save Category
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EDIT / CREATE COMPATIBILITY RULE MODAL */}
        {editingRule && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 text-slate-100 space-y-4 my-auto font-mono text-xs">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Add Compatibility Rule</span>
                </h2>
                <button
                  onClick={() => setEditingRule(null)}
                  className="text-slate-400 hover:text-white font-bold text-base"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveRule} className="space-y-3">
                <div>
                  <label className="block text-slate-400 mb-1">Source Component</label>
                  <select
                    value={editingRule.sourceComponentId || ''}
                    onChange={(e) => setEditingRule({ ...editingRule, sourceComponentId: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  >
                    {components.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.sku})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Relation Type</label>
                  <select
                    value={editingRule.relationType || 'Compatible'}
                    onChange={(e) => setEditingRule({ ...editingRule, relationType: e.target.value as any })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  >
                    <option value="Compatible">Compatible</option>
                    <option value="Requires">Requires</option>
                    <option value="Incompatible">Incompatible</option>
                    <option value="Recommended">Recommended</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Target Component</label>
                  <select
                    value={editingRule.targetComponentId || ''}
                    onChange={(e) => setEditingRule({ ...editingRule, targetComponentId: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  >
                    {components.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.sku})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Notes / Rationale</label>
                  <input
                    type="text"
                    value={editingRule.notes || ''}
                    onChange={(e) => setEditingRule({ ...editingRule, notes: e.target.value })}
                    placeholder="e.g. Requires 3.3V logic level shifter"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEditingRule(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded">
                    Save Rule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* UPLOAD / EDIT MEDIA ASSET & PDF MODAL */}
        {editingMedia && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 text-slate-100 space-y-4 my-auto font-mono text-xs shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-white flex items-center space-x-2">
                  <UploadCloud className="w-4 h-4 text-amber-400" />
                  <span>Upload PDF Datasheet / Media Asset</span>
                </h2>
                <button
                  onClick={() => setEditingMedia(null)}
                  className="text-slate-400 hover:text-white font-bold text-base"
                >
                  ✕
                </button>
              </div>

              {/* Mode Toggle */}
              <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setUploadMode('file')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    uploadMode === 'file'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  📁 Select Local PDF / File
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('url')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    uploadMode === 'url'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🔗 Direct PDF / Media URL
                </button>
              </div>

              <form onSubmit={handleSaveMedia} className="space-y-3">
                {uploadMode === 'file' ? (
                  <div>
                    <label className="block text-slate-400 mb-1">Drag & Drop or Choose Local File (PDF, Image, CAD, ZIP)</label>
                    <div className="border-2 border-dashed border-slate-700 hover:border-amber-500 rounded-xl p-6 text-center bg-slate-950 cursor-pointer relative transition-colors group">
                      <input
                        type="file"
                        onChange={handleFileUploadChange}
                        accept=".pdf,.png,.jpg,.jpeg,.webp,.zip,.stl,.cad,.cpp,.ino"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <UploadCloud className="w-8 h-8 text-amber-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                      <div className="text-xs font-bold text-slate-200">
                        {editingMedia.fileName ? (
                          <span className="text-amber-400">{editingMedia.fileName} ({editingMedia.fileSize})</span>
                        ) : (
                          <span>Click or drag PDF file here to attach</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Supports PDF datasheets, lab manuals, PNG/JPG photos, Gerber ZIPs & STL 3D models</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-400 mb-1">Direct Asset URL</label>
                    <input
                      type="url"
                      required
                      value={editingMedia.url || ''}
                      onChange={(e) => setEditingMedia({ ...editingMedia, url: e.target.value })}
                      placeholder="https://example.com/datasheet.pdf or https://..."
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-slate-400 mb-1">File Name</label>
                  <input
                    type="text"
                    required
                    value={editingMedia.fileName || ''}
                    onChange={(e) => setEditingMedia({ ...editingMedia, fileName: e.target.value })}
                    placeholder="e.g. ESP32-WROOM-Datasheet-v2.pdf"
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">File Type</label>
                    <select
                      value={editingMedia.fileType || 'pdf'}
                      onChange={(e) =>
                        setEditingMedia({ ...editingMedia, fileType: e.target.value as any })
                      }
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="pdf">PDF Document / Lab Guide</option>
                      <option value="image">Image / Schematic Photo</option>
                      <option value="zip">ZIP / Gerber File</option>
                      <option value="cad">3D CAD / STL Model</option>
                      <option value="code">Firmware / Code Snippet</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">File Size Tag</label>
                    <input
                      type="text"
                      value={editingMedia.fileSize || '1.2 MB'}
                      onChange={(e) => setEditingMedia({ ...editingMedia, fileSize: e.target.value })}
                      placeholder="e.g. 2.4 MB"
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEditingMedia(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded transition-colors shadow-md">
                    Upload & Save Media Asset
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* IN-APP PDF VIEWER MODAL */}
        {selectedPdfPreview && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full h-[88vh] flex flex-col overflow-hidden font-mono shadow-2xl">
              {/* Modal Header */}
              <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{selectedPdfPreview.fileName}</h3>
                    <p className="text-[10px] text-slate-400">PDF Datasheet & Lab Document • {selectedPdfPreview.fileSize}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <a
                    href={selectedPdfPreview.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg flex items-center space-x-1 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download PDF</span>
                  </a>

                  <button
                    onClick={() => setSelectedPdfPreview(null)}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* PDF Frame / Embedded View */}
              <div className="flex-1 bg-slate-950 relative overflow-hidden flex flex-col justify-between">
                <iframe
                  src={selectedPdfPreview.url}
                  className="w-full h-full border-0"
                  title={selectedPdfPreview.fileName}
                />

                {/* Fallback bar at bottom if preview is blocked by cross-origin policy */}
                <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400 text-[11px]">
                    Note: Some external university/vendor PDF hosts prevent direct embedding. If the box above is empty, open directly:
                  </span>
                  <a
                    href={selectedPdfPreview.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 flex-shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open PDF in New Window</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
