import React from 'react';
import { Cpu, ShieldCheck, Award, Users, Building, CheckCircle2 } from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Section */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800">
        <div className="max-w-3xl">
          <div className="inline-block bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
            About KAPIO Mind Creations
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Empowering Engineering Excellence
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            KAPIO Mind Creations (KMC Commerce) is a technology pioneer delivering industrial-grade electronic components, multi-phase capstone engineering project frameworks, and custom STEM robotics kits to students, research labs, universities, and makers.
          </p>
        </div>
      </div>

      {/* Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <ShieldCheck className="w-8 h-8 text-blue-600 mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-2">100% Quality Assurance</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every sensor, IC, development board, and power module undergoes rigorous functional verification and pin testing before dispatch.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <Cpu className="w-8 h-8 text-amber-500 mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-2">Rule-Based Compatibility</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Our PCPartPicker-style STEM Builder engine prevents voltage brownouts, level mismatching, and missing driver errors before purchase.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <Building className="w-8 h-8 text-emerald-600 mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-2">Institutional B2B Support</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Official GSTIN tax invoicing, university quotation generation, and dedicated WhatsApp support desks for capstone advisors.
          </p>
        </div>
      </div>
    </div>
  );
};
