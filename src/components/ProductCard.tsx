import React from 'react';
import { ShoppingBag, MessageSquare, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onAddToCart,
}) => {
  const handleWhatsAppBuy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = encodeURIComponent(
      `Hello KMC Commerce, I want to inquire/purchase:\n\n*Product:* ${product.name}\n*SKU:* ${product.sku}\n*Price:* ₹${product.price} (+${product.gstPercent}% GST)\n\nPlease share payment details and availability.`
    );
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  return (
    <div
      onClick={() => onSelect(product)}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between"
    >
      <div>
        {/* Top Image Box */}
        <div className="relative aspect-4/3 bg-slate-100 overflow-hidden border-b border-slate-100">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            <span className="bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-mono px-2 py-0.5 rounded font-medium">
              {product.sku}
            </span>
          </div>
          <div className="absolute top-2 right-2">
            <span className="bg-blue-600/90 text-white text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              +{product.gstPercent}% GST
            </span>
          </div>
        </div>

        {/* Content Box */}
        <div className="p-4">
          <div className="text-[11px] font-mono font-semibold text-blue-600 tracking-wider uppercase mb-1">
            {product.category} {product.subcategory ? `• ${product.subcategory}` : ''}
          </div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2 leading-snug">
            {product.name}
          </h3>

          {/* Key Specs Pills */}
          <div className="flex flex-wrap gap-1 mb-3">
            {Object.entries(product.specifications).slice(0, 2).map(([key, value]) => (
              <span
                key={key}
                className="inline-block text-[11px] font-mono bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded"
              >
                {key}: {value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Price & Action Buttons */}
      <div className="p-4 pt-0 border-t border-slate-100 mt-2">
        <div className="flex items-baseline justify-between mb-3 pt-3">
          <div>
            <span className="text-lg font-bold font-mono text-slate-900">₹{product.price}</span>
            <span className="text-[10px] text-slate-400 font-mono ml-1">excl. GST</span>
          </div>
          <div className="text-[11px] font-medium text-emerald-600 flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>Stock: {product.stock}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            className="w-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center space-x-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add Cart</span>
          </button>
          <button
            onClick={handleWhatsAppBuy}
            className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold py-2 px-2 rounded-lg transition-colors flex items-center justify-center space-x-1"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
