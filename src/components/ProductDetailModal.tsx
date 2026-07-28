import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  MessageSquare,
  FileText,
  BookOpen,
  Check,
  ShieldCheck,
  Truck,
  Layers,
} from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  allProducts: Product[];
  onSelectRelated: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  allProducts,
  onSelectRelated,
}) => {
  if (!product) return null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const gstAmount = Math.round((product.price * (product.gstPercent / 100)) * 100) / 100;
  const priceWithGst = product.price + gstAmount;

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWhatsAppBuy = () => {
    const text = encodeURIComponent(
      `Hello KMC Commerce Team,\n\nI want to order:\n*Product:* ${product.name}\n*SKU:* ${product.sku}\n*Quantity:* ${quantity}\n*Unit Price:* ₹${product.price} (+${product.gstPercent}% GST)\n*Total Estimated:* ₹${(priceWithGst * quantity).toFixed(2)}\n\nPlease assist with the invoice and UPI QR code.`
    );
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="bg-blue-600 text-white font-mono text-xs px-2.5 py-1 rounded font-bold">
              {product.sku}
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {product.category} {product.subcategory ? `> ${product.subcategory}` : ''}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[80vh] overflow-y-auto">
          {/* Left Column: Image Gallery & Documents */}
          <div>
            <div className="aspect-4/3 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 mb-3">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnail selector */}
            {product.images.length > 1 && (
              <div className="flex space-x-2 mb-6">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-12 rounded-md overflow-hidden border-2 transition-all ${
                      activeImageIndex === idx ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Downloads & Technical Manuals */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-1">
                Engineering Documents
              </div>
              {product.datasheetUrl && (
                <a
                  href={product.datasheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-medium text-slate-700 hover:text-blue-600 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>Technical Datasheet (PDF)</span>
                  </div>
                  <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Download</span>
                </a>
              )}
              {product.manualUrl && (
                <a
                  href={product.manualUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200 text-xs font-medium text-slate-700 hover:text-amber-800 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-amber-600" />
                    <span>Developer Manual & Pinout</span>
                  </div>
                  <span className="text-[10px] font-mono bg-amber-100 text-amber-800 px-2 py-0.5 rounded">View Online</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Pricing, Specs & Purchase */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 mb-2 leading-tight">
                {product.name}
              </h1>

              {/* Price & Tax Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4">
                <div className="flex items-baseline justify-between mb-1">
                  <div>
                    <span className="text-2xl font-bold font-mono text-slate-900">
                      ₹{product.price}
                    </span>
                    <span className="text-xs text-slate-500 font-mono ml-2">
                      (₹{priceWithGst.toFixed(2)} incl. {product.gstPercent}% GST)
                    </span>
                  </div>
                  <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Stock: {product.stock} units
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  GST Tax Breakdown: Base ₹{product.price} + GST ₹{gstAmount} ({product.gstPercent}%)
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {product.description}
              </p>

              {/* Specifications Table */}
              <div className="mb-6">
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-2">
                  Technical Specifications
                </div>
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100 text-xs">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="grid grid-cols-3 p-2.5 font-mono">
                      <span className="text-slate-500 font-medium">{key}</span>
                      <span className="col-span-2 text-slate-900 font-semibold">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Purchase Bar */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-mono font-semibold text-slate-600">Quantity:</span>
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-sm font-mono font-bold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className="w-full bg-slate-900 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center space-x-2"
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart (₹{(priceWithGst * quantity).toFixed(0)})</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleWhatsAppBuy}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Buy via WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Footer */}
        {related.length > 0 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
            <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-3">
              Frequently Bought Together
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {related.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectRelated(rel)}
                  className="bg-white p-2.5 rounded-lg border border-slate-200 hover:border-blue-400 cursor-pointer flex items-center space-x-3 transition-all"
                >
                  <img
                    src={rel.images[0]}
                    alt={rel.name}
                    className="w-10 h-10 object-cover rounded"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 truncate">{rel.name}</div>
                    <div className="text-xs font-mono font-bold text-blue-600">₹{rel.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
