import React from 'react';
import {
  Cpu,
  Boxes,
  Zap,
  ArrowRight,
  ShieldCheck,
  Award,
  Truck,
  MessageSquare,
  Sparkles,
  Layers,
  ChevronRight,
  Building,
} from 'lucide-react';
import { Product, Project, CategoryInfo } from '../types';
import { ProductCard } from './ProductCard';
import { ProjectCard } from './ProjectCard';

interface HomeViewProps {
  products: Product[];
  projects: Project[];
  categories: CategoryInfo[];
  onSelectProduct: (p: Product) => void;
  onSelectProject: (proj: Project) => void;
  onAddToCart: (p: Product) => void;
  setActiveTab: (tab: string) => void;
  setSelectedCategory: (cat: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  projects,
  categories,
  onSelectProduct,
  onSelectProject,
  onAddToCart,
  setActiveTab,
  setSelectedCategory,
}) => {
  const featuredProducts = products.filter((p) => p.isFeatured || p.stock > 0).slice(0, 4);
  const featuredProjects = projects.slice(0, 3);

  return (
    <div className="space-y-16 py-8">
        {/* FEATURED CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Featured Engineering Categories
            </h2>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              Microcontrollers, sensors, communication, displays, and STEM kits
            </p>
          </div>
          <button
            onClick={() => setActiveTab('categories')}
            className="text-xs font-mono font-bold text-blue-600 hover:underline flex items-center space-x-1"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.name);
                setActiveTab('products');
              }}
              className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-blue-600 mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>{cat.itemCount} items</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          ))}
        </div>
      </section>

       {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 lg:p-16 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider mb-6">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Enterprise Engineering Commerce Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              KAPIO Mind Creations <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-amber-400">
                Engineering Commerce Platform
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 mb-8 leading-relaxed font-sans max-w-2xl">
              Precision electronics components, multi-stage capstone engineering projects, STEM robotics starter kits, and a real-time PCPartPicker compatibility builder for students, institutions, and makers.
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setActiveTab('stem-builder')}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg hover:shadow-amber-500/25"
              >
                <Cpu className="w-4 h-4" />
                <span>Launch STEM Builder (PCPartPicker)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('products')}
                className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-6 py-3.5 rounded-xl text-sm border border-slate-700 transition-all flex items-center space-x-2"
              >
                <span>Browse Products</span>
              </button>

              <button
                onClick={() => setActiveTab('projects')}
                className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 font-semibold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2"
              >
                <Boxes className="w-4 h-4 text-blue-400" />
                <span>Project Marketplace</span>
              </button>
            </div>
          </div>

          {/* Value Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-800/80 text-xs font-mono text-slate-300">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>100% Tested Hardware</span>
            </div>
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Pan-India Dispatch</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>GST Tax Invoicing</span>
            </div>
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-sky-400 flex-shrink-0" />
              <span>WhatsApp Direct Checkout</span>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Popular Electronics & Components
            </h2>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              Tested microcontrollers, LiDAR sensors, LoRa transceivers, and drivers
            </p>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-mono font-bold text-blue-600 hover:underline flex items-center space-x-1"
          >
            <span>Explore All Products</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>
      
           {/* STEM BUILDER PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
          <div className="max-w-xl">
            <span className="px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-mono font-bold rounded-full uppercase tracking-wider mb-3 inline-block">
              PCPartPicker for Engineering
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
              Build Your Own Custom STEM & Robotics Kit
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Select your brain platform (ESP32, Arduino, Raspberry Pi) and stack compatible sensors, motor drivers, and displays. Our real-time rule engine automatically flags voltage mismatches and missing drivers.
            </p>
          </div>

          <div className="flex-shrink-0">
            <button
              onClick={() => setActiveTab('stem-builder')}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg"
            >
              <Cpu className="w-4 h-4" />
              <span>Launch STEM Kit Builder</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS MARKETPLACE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Multi-Stage Engineering Capstone Projects
            </h2>
            <p className="text-xs font-mono text-slate-500 mt-1">
              Turnkey academic and industrial project packs with synopsis, code, PCB GERBER & hardware kits
            </p>
          </div>
          <button
            onClick={() => setActiveTab('projects')}
            className="text-xs font-mono font-bold text-blue-600 hover:underline flex items-center space-x-1 whitespace-nowrap ml-4"
          >
            <span>Explore All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {featuredProjects.map((proj) => (
            <div key={proj.id} className="transform transition-all hover:scale-105">
              <ProjectCard project={proj} onSelect={onSelectProject} />
            </div>
          ))}
        </div>
      </section>

      {/* INSTITUTIONAL & LAB SOLUTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200">
          <div className="max-w-2xl mb-6 sm:mb-8">
            <div className="flex items-center space-x-2 text-blue-600 font-mono text-xs font-bold uppercase tracking-wider mb-2">
              <Building className="w-4 h-4" />
              <span>For Universities, Engineering Colleges & R&D Labs</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Institutional Solutions & Bulk Component Supply
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              KAPIO Mind Creations provides official GST tax invoices, institutional quotation generation, bulk ESD protective packaging, and dedicated WhatsApp support for lab setups.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-1">B2B GST Tax Credit Invoicing</h3>
              <p className="text-xs text-slate-500">Full compliance with 18% GST tax credit invoices for official college procurement.</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-1">Custom STEM Lab Setup Kits</h3>
              <p className="text-xs text-slate-500">Tailored component bundles for IoT, Robotics, Embedded Systems, and AI Vision labs.</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-1">Direct Engineering Support</h3>
              <p className="text-xs text-slate-500">1-on-1 technical troubleshooting for hardware setup and capstone project submissions.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
