import React from 'react';
import { Cpu, MessageSquare, Mail, Phone, MapPin, Github, Linkedin, Youtube, Instagram } from 'lucide-react';
import { PlatformSettings } from '../types';

interface FooterProps {
  settings: PlatformSettings;
  setActiveTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, setActiveTab }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold font-mono">
                K
              </div>
              <span className="font-bold text-white font-mono text-base">KMC COMMERCE</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              KAPIO Mind Creations Commerce — Enterprise Engineering Commerce Platform for Electronics, STEM Kits, Robotics & Projects.
            </p>
            <div className="text-[11px] font-mono text-amber-400">
              GSTIN: {settings?.gstin || '29KMCIO9823E1Z4'}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs font-mono text-slate-400">
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-blue-400 transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('products')} className="hover:text-blue-400 transition-colors">
                  Products Catalogue
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('projects')} className="hover:text-blue-400 transition-colors">
                  Project Marketplace
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('stem-builder')} className="hover:text-amber-400 transition-colors">
                  STEM Builder (PCPartPicker)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('categories')} className="hover:text-blue-400 transition-colors">
                  Categories
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3">
              Official Desk
            </h4>
            <ul className="space-y-2 text-xs font-mono text-slate-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                <span>{settings?.address || 'KAPIO Mind Creations Innovation Lab, Bengaluru'}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>{settings?.supportPhone || '+91 98765 43210'}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>{settings?.supportEmail || 'support@kapiomind.com'}</span>
              </li>
            </ul>
          </div>

          {/* WhatsApp Direct & Newsletter */}
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3">
              Direct Assistance
            </h4>
            <a
              href={`https://wa.me/${settings?.whatsappNumber || '919876543210'}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold px-4 py-2.5 rounded-xl transition-colors mb-4 w-full justify-center"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Order via WhatsApp Desk</span>
            </a>

            <div className="flex space-x-3 text-slate-400 pt-2">
              <a href={settings?.socialLinks?.github || '#'} target="_blank" rel="noreferrer" className="hover:text-white">
                <Github className="w-4 h-4" />
              </a>
              <a href={settings?.socialLinks?.linkedin || '#'} target="_blank" rel="noreferrer" className="hover:text-white">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href={settings?.socialLinks?.youtube || '#'} target="_blank" rel="noreferrer" className="hover:text-white">
                <Youtube className="w-4 h-4" />
              </a>
              <a href={settings?.socialLinks?.instagram || '#'} target="_blank" rel="noreferrer" className="hover:text-white">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500">
          <div>© {new Date().getFullYear()} KAPIO Mind Creations (KMC Commerce). All Rights Reserved.</div>
          <div className="mt-2 sm:mt-0 space-x-4">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>GST Tax Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
