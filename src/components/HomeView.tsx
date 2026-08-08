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
  const featuredProducts = products
    .filter((p) => p.isFeatured || p.stock > 0)
    .slice(0, 4);

  const featuredProjects = projects.slice(0, 3);

  return (
    <div className="bg-slate-50/60">

      {/* =========================================================
          FEATURED CATEGORIES
      ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-3">

        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-blue-600">
                Explore
              </span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
              Featured Engineering Categories
            </h2>

            <p className="text-xs sm:text-sm font-mono text-slate-500 mt-1">
              Microcontrollers, sensors, communication, displays, and STEM kits
            </p>
          </div>

          <button
            onClick={() => setActiveTab('categories')}
            className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.name);
                setActiveTab('products');
              }}
              className="
                group relative
                min-h-[205px]
                bg-white
                p-5 sm:p-6
                rounded-2xl
                border border-slate-200
                cursor-pointer
                overflow-hidden
                transition-all duration-300
                hover:-translate-y-1
                hover:border-blue-300
                hover:shadow-lg hover:shadow-blue-100/50
              "
            >
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="relative h-full flex flex-col">
                <div
                  className="
                    w-11 h-11
                    bg-blue-50
                    rounded-xl
                    flex items-center justify-center
                    text-blue-600
                    mb-4
                    transition-all duration-300
                    group-hover:bg-blue-600
                    group-hover:text-white
                    group-hover:scale-105
                  "
                >
                  <Cpu className="w-5 h-5" />
                </div>

                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 mb-1.5 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>

                <p className="text-xs sm:text-[13px] text-slate-500 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wide">
                    {cat.itemCount} Items
                  </span>

                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-slate-50 group-hover:bg-blue-50 transition-colors">
                    <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => setActiveTab('categories')}
          className="sm:hidden mt-4 flex items-center gap-1 text-xs font-mono font-bold text-blue-600"
        >
          <span>View All Categories</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </section>


      {/* =========================================================
          HERO SECTION
      ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">

        <div
          className="
            relative overflow-hidden
            bg-slate-950
            text-white
            rounded-[28px]
            border border-slate-800
            shadow-2xl
          "
        >
          {/* Background glow */}
          <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl" />
          <div className="absolute -left-32 -bottom-32 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />

          {/* Grid decoration */}
          <div
            className="
              absolute inset-0 opacity-[0.035]
              bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)]
              bg-[size:40px_40px]
            "
          />

          <div className="relative z-10 px-7 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-11">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-[0.12em] mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Enterprise Engineering Commerce Platform</span>
            </div>

            {/* Heading */}
            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.05] max-w-4xl">
              KAPIO Mind Creations

              <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-amber-400">
                Engineering Commerce Platform
              </span>
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base lg:text-[17px] text-slate-300 mt-5 leading-relaxed max-w-2xl">
              Precision electronics components, multi-stage capstone engineering
              projects, STEM robotics starter kits, and a real-time PCPartPicker
              compatibility builder for students, institutions, and makers.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3 mt-6">

              <button
                onClick={() => setActiveTab('stem-builder')}
                className="
                  bg-amber-500
                  hover:bg-amber-400
                  text-slate-950
                  font-bold
                  px-5 py-3
                  rounded-xl
                  text-sm
                  transition-all
                  flex items-center gap-2
                  shadow-lg
                  hover:shadow-amber-500/20
                  hover:-translate-y-0.5
                "
              >
                <Cpu className="w-4 h-4" />
                <span>Launch STEM Builder</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('products')}
                className="
                  bg-white/5
                  hover:bg-white/10
                  text-white
                  font-semibold
                  px-5 py-3
                  rounded-xl
                  text-sm
                  border border-white/10
                  transition-all
                  hover:-translate-y-0.5
                "
              >
                Browse Products
              </button>

              <button
                onClick={() => setActiveTab('projects')}
                className="
                  bg-blue-500/10
                  hover:bg-blue-500/20
                  text-blue-300
                  border border-blue-500/30
                  font-semibold
                  px-5 py-3
                  rounded-xl
                  text-sm
                  transition-all
                  flex items-center gap-2
                  hover:-translate-y-0.5
                "
              >
                <Boxes className="w-4 h-4" />
                <span>Project Marketplace</span>
              </button>

            </div>

            {/* Value badges */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 mt-8 pt-6 border-t border-slate-800/80">

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>100% Tested Hardware</span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Truck className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Pan-India Dispatch</span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Award className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>GST Tax Invoicing</span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <MessageSquare className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <span>WhatsApp Direct Checkout</span>
              </div>

            </div>
          </div>
        </div>
      </section>


      {/* =========================================================
          POPULAR PRODUCTS
      ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">

        <div className="flex items-end justify-between mb-6">

          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-600">
                Featured Products
              </span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
              Popular Electronics & Components
            </h2>

            <p className="text-xs sm:text-sm font-mono text-slate-500 mt-1">
              Tested microcontrollers, LiDAR sensors, LoRa transceivers, and drivers
            </p>
          </div>

          <button
            onClick={() => setActiveTab('products')}
            className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>Explore All Products</span>
            <ChevronRight className="w-4 h-4" />
          </button>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((prod) => (
            <div
              key={prod.id}
              className="h-full transition-transform duration-300 hover:-translate-y-1"
            >
              <ProductCard
                product={prod}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
              />
            </div>
          ))}
        </div>

      </section>


      {/* =========================================================
          STEM BUILDER PROMO
      ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">

        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 text-white shadow-2xl">

          {/* Background glow */}
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative grid lg:grid-cols-[1.25fr_0.75fr] gap-8 lg:gap-10 p-7 sm:p-10 lg:p-11">

            {/* LEFT */}
            <div className="flex flex-col justify-center">

              <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-amber-300">
                <Cpu className="h-3.5 w-3.5" />
                PCPartPicker for Engineering
              </div>

              <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[43px] leading-[1.1]">
                Build Your Own

                <span className="block bg-gradient-to-r from-blue-400 via-sky-300 to-amber-400 bg-clip-text text-transparent">
                  STEM & Robotics Kit
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Select your platform and stack compatible sensors, motor drivers,
                displays, and communication modules. Our compatibility engine helps
                you identify mismatched components before you build.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">

                <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300">
                  ESP32
                </span>

                <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300">
                  Arduino
                </span>

                <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300">
                  Raspberry Pi
                </span>

                <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300">
                  Sensors
                </span>

                <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300">
                  Motor Drivers
                </span>

              </div>

              <div className="mt-7">
                <button
                  onClick={() => setActiveTab('stem-builder')}
                  className="group inline-flex items-center gap-3 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition-all hover:-translate-y-0.5 hover:bg-amber-400 hover:shadow-amber-500/25"
                >
                  <Cpu className="h-4 w-4" />
                  <span>Launch STEM Kit Builder</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>

            </div>


            {/* RIGHT PREVIEW */}
            <div className="relative flex items-center justify-center">

              <div className="w-full max-w-[410px] rounded-2xl border border-slate-700 bg-slate-900/90 p-5 shadow-2xl backdrop-blur">

                <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">

                  <div>
                    <p className="text-sm font-bold text-white">
                      Your STEM Build
                    </p>

                    <p className="mt-0.5 text-[10px] font-mono text-slate-500">
                      LIVE COMPATIBILITY CHECK
                    </p>
                  </div>

                  <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Compatible
                  </span>

                </div>


                <div className="space-y-2.5">

                  {/* ESP32 */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                        <Cpu className="h-4 w-4" />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-white">
                          ESP32 DevKit
                        </p>

                        <p className="text-[10px] text-slate-500">
                          Main Controller
                        </p>
                      </div>

                    </div>

                    <span className="text-[10px] font-mono text-emerald-400">
                      READY
                    </span>

                  </div>


                  {/* Ultrasonic */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                        <Zap className="h-4 w-4" />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-white">
                          Ultrasonic Sensor
                        </p>

                        <p className="text-[10px] text-slate-500">
                          Distance Module
                        </p>
                      </div>

                    </div>

                    <span className="text-[10px] font-mono text-emerald-400">
                      READY
                    </span>

                  </div>


                  {/* Motor Driver */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                        <Boxes className="h-4 w-4" />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-white">
                          Motor Driver
                        </p>

                        <p className="text-[10px] text-slate-500">
                          Motor Control
                        </p>
                      </div>

                    </div>

                    <span className="text-[10px] font-mono text-emerald-400">
                      READY
                    </span>

                  </div>

                </div>


                {/* Compatibility */}
                <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">

                  <div className="flex items-center justify-between">

                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      Compatibility
                    </span>

                    <span className="text-xs font-bold text-emerald-400">
                      100% Compatible
                    </span>

                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full w-full rounded-full bg-emerald-400" />
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================
          PROJECT MARKETPLACE
      ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">

        <div className="flex items-end justify-between mb-7">

          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />

              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-amber-600">
                Project Marketplace
              </span>
            </div>

            <h2 className="text-2xl sm:text-[27px] font-bold text-slate-900 tracking-tight">
              Multi-Stage Engineering Capstone Projects
            </h2>

            <p className="text-xs sm:text-sm font-mono text-slate-500 mt-1">
              Turnkey academic and industrial project packs with synopsis,
              code, PCB GERBER & hardware kits
            </p>
          </div>

          <button
            onClick={() => setActiveTab('projects')}
            className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-blue-600 hover:text-blue-800 whitespace-nowrap"
          >
            <span>Explore All</span>
            <ChevronRight className="w-4 h-4" />
          </button>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">

          {featuredProjects.map((proj) => (
            <div
              key={proj.id}
              className="h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg rounded-2xl"
            >
              <ProjectCard
                project={proj}
                onSelect={onSelectProject}
              />
            </div>
          ))}

        </div>

      </section>


      {/* =========================================================
          INSTITUTIONAL SOLUTIONS
      ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">

        <div className="bg-white rounded-2xl p-6 sm:p-8 lg:p-9 border border-slate-200 shadow-sm">

          <div className="max-w-2xl mb-7">

            <div className="flex items-center gap-2 text-blue-600 font-mono text-[10px] font-bold uppercase tracking-[0.15em] mb-2">
              <Building className="w-4 h-4" />
              <span>
                For Universities, Engineering Colleges & R&D Labs
              </span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
              Institutional Solutions & Bulk Component Supply
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              KAPIO Mind Creations provides official GST tax invoices,
              institutional quotation generation, bulk ESD protective
              packaging, and dedicated WhatsApp support for lab setups.
            </p>

          </div>


          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">

            <div className="group min-h-[145px] bg-slate-50 p-5 sm:p-6 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 transition-all">

              <h3 className="text-sm font-bold text-slate-900 mb-2 group-hover:text-blue-700">
                B2B GST Tax Credit Invoicing
              </h3>

              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                Full compliance with 18% GST tax credit invoices for official
                college procurement.
              </p>

            </div>


            <div className="group min-h-[145px] bg-slate-50 p-5 sm:p-6 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 transition-all">

              <h3 className="text-sm font-bold text-slate-900 mb-2 group-hover:text-blue-700">
                Custom STEM Lab Setup Kits
              </h3>

              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                Tailored component bundles for IoT, Robotics, Embedded
                Systems, and AI Vision labs.
              </p>

            </div>


            <div className="group min-h-[145px] bg-slate-50 p-5 sm:p-6 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 transition-all">

              <h3 className="text-sm font-bold text-slate-900 mb-2 group-hover:text-blue-700">
                Direct Engineering Support
              </h3>

              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                1-on-1 technical troubleshooting for hardware setup and
                capstone project submissions.
              </p>

            </div>

          </div>
        </div>

      </section>

    </div>
  );
};