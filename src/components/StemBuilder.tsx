import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  Download,
  MessageSquare,
  ShoppingBag,
  Info,
  Boxes,
  FileText,
  Sparkles,
} from 'lucide-react';
import { ElectronicComponent, Project } from '../types';
import { api } from '../lib/api';

import { QuotationItem } from './QuotationModal';

interface StemBuilderProps {
  components: ElectronicComponent[];
  onAddToCart: (item: any) => void;
  onSelectProject: (proj: Project) => void;
  onOpenQuotation?: (items: QuotationItem[], sourceName: string) => void;
}

export const StemBuilder: React.FC<StemBuilderProps> = ({
  components,
  onAddToCart,
  onSelectProject,
  onOpenQuotation,
}) => {
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>('comp-esp32-wroom');
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([
    'comp-oled-096',
    'comp-mpu6050',
  ]);

  const [compatibilityResult, setCompatibilityResult] = useState<{
    isFullyCompatible: boolean;
    warnings: string[];
    suggestions: string[];
    platform?: ElectronicComponent;
    selectedComponents: ElectronicComponent[];
    compatibleProjects: Project[];
  }>({
    isFullyCompatible: true,
    warnings: [],
    suggestions: [],
    selectedComponents: [],
    compatibleProjects: [],
  });

  const [loading, setLoading] = useState(false);

  // Re-run compatibility check when selection changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    api
      .checkStemCompatibility(selectedPlatformId, selectedComponentIds)
      .then((res) => {
        if (isMounted) {
          setCompatibilityResult(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedPlatformId, selectedComponentIds]);

  const platforms = components.filter((c) => c.category === 'Development Boards');
  const availableParts = components.filter((c) => c.category !== 'Development Boards');

  const toggleComponentSelection = (id: string) => {
    if (selectedComponentIds.includes(id)) {
      setSelectedComponentIds(selectedComponentIds.filter((item) => item !== id));
    } else {
      setSelectedComponentIds([...selectedComponentIds, id]);
    }
  };

  const selectedPlatform = components.find((c) => c.id === selectedPlatformId);
  const selectedPartObjs = components.filter((c) => selectedComponentIds.includes(c.id));

  const totalBasePrice =
    (selectedPlatform?.price || 0) +
    selectedPartObjs.reduce((sum, item) => sum + item.price, 0);

  const totalGst = Math.round(totalBasePrice * 0.18 * 100) / 100;
  const grandTotal = totalBasePrice + totalGst;

  const handleDownloadQuote = () => {
    const text = `
====================================================
KAPIO MIND CREATIONS COMMERCE (KMC COMMERCE)
CUSTOM STEM KIT BILL OF MATERIALS & QUOTATION
Date: ${new Date().toLocaleDateString()}
====================================================

MICROCONTROLLER PLATFORM:
- ${selectedPlatform?.name || 'N/A'} (SKU: ${selectedPlatform?.sku || 'N/A'}) - ₹${selectedPlatform?.price || 0}

SELECTED COMPONENTS & MODULES:
${selectedPartObjs.map((p, i) => `${i + 1}. ${p.name} (SKU: ${p.sku}) - ₹${p.price}`).join('\n')}

----------------------------------------------------
Subtotal (excl. GST): ₹${totalBasePrice}
Estimated GST (18%): ₹${totalGst}
Grand Total Estimated: ₹${grandTotal.toFixed(2)}
----------------------------------------------------

COMPATIBILITY EVALUATION REPORT:
Status: ${compatibilityResult.isFullyCompatible ? 'PASSED (100% Compatible)' : 'ATTENTION REQUIRED'}
${compatibilityResult.warnings.map((w) => `[WARNING] ${w}`).join('\n')}
${compatibilityResult.suggestions.map((s) => `[SUGGESTION] ${s}`).join('\n')}

For official purchase or bulk lab orders, visit https://kmc.io or WhatsApp +91 98765 43210.
====================================================
`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KMC_STEM_Kit_Quote_${Date.now()}.txt`;
    link.click();
  };

  const handleWhatsAppKitBuy = () => {
    const text = encodeURIComponent(
      `Hello KMC Commerce,\n\nI built a custom STEM kit on PCPartPicker:\n\n*Platform:* ${selectedPlatform?.name}\n*Components:* ${selectedPartObjs.map((p) => p.name).join(', ')}\n*Estimated Total:* ₹${grandTotal.toFixed(2)} (incl. 18% GST)\n\nPlease review compatibility and share payment details.`
    );
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  const handleAddKitToCart = () => {
    const kitItem = {
      id: `stem-kit-${Date.now()}`,
      type: 'stem_kit' as const,
      title: `Custom STEM Kit (${selectedPlatform?.name || 'Kit'})`,
      price: totalBasePrice,
      gstPercent: 18,
      quantity: 1,
      image: selectedPlatform?.imageUrl,
      metadata: {
        kitComponents: [selectedPlatformId, ...selectedComponentIds],
      },
    };
    onAddToCart(kitItem);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-2xl mb-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>KMC Custom STEM Builder (PCPartPicker Engine)</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">
            Configure Custom STEM & Robotics Kits
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed font-sans">
            Choose microcontrollers, sensors, communication modules, drivers, and power units. Our real-time compatibility engine automatically validates voltage levels, pin interface availability, current draw thresholds, and missing accessories.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Component Selection Steps */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: Select Microcontroller Platform */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-mono font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Select Microcontroller / Platform Board
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-400">Core Brain</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {platforms.map((plat) => (
                <div
                  key={plat.id}
                  onClick={() => setSelectedPlatformId(plat.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center space-x-3 ${
                    selectedPlatformId === plat.id
                      ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-100 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <img
                    src={plat.imageUrl}
                    alt={plat.name}
                    className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{plat.name}</div>
                    <div className="text-[11px] font-mono text-slate-500">
                      Logic: {plat.voltageRange}
                    </div>
                    <div className="text-xs font-mono font-bold text-blue-600 mt-0.5">
                      ₹{plat.price}
                    </div>
                  </div>
                  {selectedPlatformId === plat.id && (
                    <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* STEP 2: Select Components & Accessories */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-mono font-bold flex items-center justify-center">
                  2
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Select Sensors, Modules & Motors
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {selectedComponentIds.length} Parts Selected
              </span>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {availableParts.map((comp) => {
                const isSelected = selectedComponentIds.includes(comp.id);
                return (
                  <div
                    key={comp.id}
                    onClick={() => toggleComponentSelection(comp.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-200'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={comp.imageUrl}
                        alt={comp.name}
                        className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{comp.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {comp.category} | {comp.interfaces.join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-mono font-bold text-slate-900">₹{comp.price}</span>
                      <button
                        className={`p-1.5 rounded-lg text-xs font-mono transition-colors ${
                          isSelected
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? <Trash2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Compatibility Engine Summary & Live BOM */}
        <div className="space-y-6">
          {/* COMPATIBILITY ENGINE EVALUATION BOX */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">
                  Real-Time Compatibility Engine
                </h3>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                  compatibilityResult.isFullyCompatible
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {compatibilityResult.isFullyCompatible ? '100% Compatible' : 'Warning Alert'}
              </span>
            </div>

            {loading ? (
              <div className="text-center py-6 text-xs font-mono text-slate-400">
                Evaluating pin availability & voltage parameters...
              </div>
            ) : (
              <div className="space-y-3">
                {compatibilityResult.warnings.length === 0 && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">All Selected Parts Compatible!</strong>
                      Voltage levels, pin assignments, and driver power requirements are fully aligned.
                    </div>
                  </div>
                )}

                {compatibilityResult.warnings.map((warn, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start space-x-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>{warn}</div>
                  </div>
                ))}

                {compatibilityResult.suggestions.map((sug, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-center space-x-2"
                  >
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <div>{sug}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LIVE BILL OF MATERIALS (BOM) SUMMARY */}
          <div className="bg-slate-900 text-white rounded-xl p-6 shadow-md border border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-400 mb-3 tracking-wider">
              Live Bill of Materials (BOM)
            </h3>

            <div className="space-y-2 mb-4 text-xs font-mono divide-y divide-slate-800">
              <div className="flex justify-between pb-2">
                <span className="text-slate-300 font-semibold">{selectedPlatform?.name}</span>
                <span className="font-bold">₹{selectedPlatform?.price || 0}</span>
              </div>
              {selectedPartObjs.map((part) => (
                <div key={part.id} className="flex justify-between pt-2">
                  <span className="text-slate-400 truncate max-w-[180px]">{part.name}</span>
                  <span className="font-semibold text-slate-200">₹{part.price}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-700 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Base Subtotal:</span>
                <span>₹{totalBasePrice}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>GST (18%):</span>
                <span>₹{totalGst}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-amber-400 pt-1 border-t border-slate-800">
                <span>Grand Total:</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-2">
              {onOpenQuotation && (
                <button
                  onClick={() => {
                    const qItems: QuotationItem[] = [];
                    if (selectedPlatform) {
                      qItems.push({
                        id: selectedPlatform.id,
                        name: selectedPlatform.name,
                        sku: selectedPlatform.sku,
                        quantity: 1,
                        unitPrice: Math.round((selectedPlatform.price / 1.18) * 100) / 100,
                        gstPercent: 18,
                        category: selectedPlatform.category,
                      });
                    }
                    selectedPartObjs.forEach((part) => {
                      qItems.push({
                        id: part.id,
                        name: part.name,
                        sku: part.sku,
                        quantity: 1,
                        unitPrice: Math.round((part.price / 1.18) * 100) / 100,
                        gstPercent: 18,
                        category: part.category,
                      });
                    });
                    onOpenQuotation(qItems, `Custom STEM Kit (${selectedPlatform?.name || 'Config'})`);
                  }}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/10"
                >
                  <FileText className="w-4 h-4" />
                  <span>Generate B2B Proforma Quotation</span>
                </button>
              )}

              <button
                onClick={handleAddKitToCart}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Custom Kit to Cart</span>
              </button>

              <button
                onClick={handleWhatsAppKitBuy}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Checkout via WhatsApp</span>
              </button>

              <button
                onClick={handleDownloadQuote}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium py-2 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Quick Quote (TXT)</span>
              </button>
            </div>
          </div>

          {/* COMPATIBLE ENGINEERING PROJECTS RECOMMENDATIONS */}
          {compatibilityResult.compatibleProjects.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-3 flex items-center space-x-2">
                <Boxes className="w-4 h-4 text-blue-600" />
                <span>Projects You Can Build With This Kit</span>
              </div>

              <div className="space-y-2">
                {compatibilityResult.compatibleProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onSelectProject(p)}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-400 cursor-pointer flex items-center justify-between text-xs transition-colors group"
                  >
                    <span className="font-semibold text-slate-800 group-hover:text-blue-600 truncate max-w-[200px]">
                      {p.title}
                    </span>
                    <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">
                      View
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
