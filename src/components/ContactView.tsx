import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { PlatformSettings } from '../types';

interface ContactViewProps {
  settings: PlatformSettings;
}

export const ContactView: React.FC<ContactViewProps> = ({ settings }) => {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    institution: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Get in Touch</h1>
        <p className="text-sm text-slate-300 font-mono">
          KAPIO Mind Creations Engineering Desk | University Quotes & Technical Assistance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Contact Info */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 font-mono uppercase border-b border-slate-100 pb-3">
            Official Contact Details
          </h2>

          <div className="space-y-4 text-xs font-mono text-slate-700">
            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <strong className="block text-slate-900 font-bold">Innovation Lab Address:</strong>
                <span>{settings?.address || 'KAPIO Mind Creations Innovation Lab, Bengaluru'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <strong className="block text-slate-900 font-bold">Support Phone:</strong>
                <span>{settings?.supportPhone || '+91 98765 43210'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <strong className="block text-slate-900 font-bold">Support Email:</strong>
                <span>{settings?.supportEmail || 'support@kapiomind.com'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <MessageSquare className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <strong className="block text-slate-900 font-bold">WhatsApp Direct:</strong>
                <a
                  href={`https://wa.me/${settings?.whatsappNumber || '919876543210'}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-600 underline font-bold"
                >
                  +{settings?.whatsappNumber || '919876543210'}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 font-mono uppercase border-b border-slate-100 pb-3 mb-6">
            Institutional Inquiry / Quotation Request
          </h2>

          {submitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-bold text-emerald-900">Inquiry Received!</h3>
              <p className="text-xs text-emerald-700">
                Our engineering desk will respond within 24 hours via email or WhatsApp.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Prof. Ramesh Reddy"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="r.reddy@college.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Message / Requirements *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Need 50x ESP32 boards & 20x LiDAR sensors for university lab."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
