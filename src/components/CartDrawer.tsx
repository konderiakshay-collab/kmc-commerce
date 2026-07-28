import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  MessageSquare,
  Tag,
  Check,
  FileText,
} from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: () => void;
  onOpenQuotation?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onOpenQuotation,
}) => {
  if (!isOpen) return null;

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gstTotal = Math.round(subtotal * 0.18 * 100) / 100;
  const shipping = subtotal > 2000 || subtotal === 0 ? 0 : 90;

  const discountAmount = Math.round((subtotal * (discountPercent / 100)) * 100) / 100;
  const grandTotal = Math.max(0, subtotal + gstTotal + shipping - discountAmount);

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'KMC10') {
      setDiscountPercent(10);
      setCouponApplied(true);
    } else if (code === 'STUDENT50') {
      setDiscountPercent(15);
      setCouponApplied(true);
    } else {
      alert('Invalid coupon code. Try "KMC10" or "STUDENT50"');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between border-l border-slate-200">
        {/* Cart Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold font-mono">Shopping Cart</h2>
            <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full font-mono">
              {cartItems.length} items
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="p-5 flex-1 overflow-y-auto divide-y divide-slate-100 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-500" />
              <p className="text-sm font-medium">Your cart is currently empty</p>
              <p className="text-xs text-slate-400 mt-1">Browse products, projects or build custom STEM kits</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="pt-4 first:pt-0 flex space-x-3 items-start">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-14 h-14 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center font-bold text-slate-400 font-mono text-xs">
                    KMC
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 leading-tight line-clamp-2">
                    {item.title}
                  </h4>
                  {item.sku && (
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">SKU: {item.sku}</div>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-slate-200 rounded overflow-hidden bg-slate-50">
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-slate-600 hover:bg-slate-200 text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="px-2.5 py-0.5 text-xs font-mono font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-slate-600 hover:bg-slate-200 text-xs font-bold"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold font-mono text-slate-900">
                        ₹{item.price * item.quantity}
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-[10px] text-rose-500 hover:underline flex items-center space-x-0.5 ml-auto mt-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Summary & Checkout Bar */}
        {cartItems.length > 0 && (
          <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-3">
            {/* Coupon Code Input */}
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Coupon (e.g. KMC10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={couponApplied}
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-blue-600"
                />
              </div>
              <button
                onClick={handleApplyCoupon}
                disabled={couponApplied || !couponCode.trim()}
                className="bg-slate-900 text-white text-xs font-mono px-3 py-1.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {couponApplied ? <Check className="w-4 h-4 text-emerald-400" /> : 'Apply'}
              </button>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-1 text-xs font-mono text-slate-600 pt-2 border-t border-slate-200">
              <div className="flex justify-between">
                <span>Subtotal (excl. GST):</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax (18%):</span>
                <span>₹{gstTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Express Shipping:</span>
                <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount Applied ({discountPercent}%):</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Grand Total:</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {onOpenQuotation && (
                <button
                  onClick={onOpenQuotation}
                  className="bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-700 font-bold py-2.5 px-3 rounded-xl text-xs font-mono transition-colors flex items-center justify-center space-x-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Get Quotation</span>
                </button>
              )}
              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-sm ${
                  onOpenQuotation ? '' : 'col-span-2 py-3'
                }`}
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
