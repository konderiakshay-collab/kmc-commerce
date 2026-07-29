import React, { useState } from 'react';
import { X, CheckCircle2, MessageSquare, ShieldCheck, Truck, FileText } from 'lucide-react';
import { CartItem, Order, OrderCustomerDetails } from '../types';
import { api } from '../lib/api';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  customerSession?: { id: string; name: string; email: string } | null;
  onOrderCompleted: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  customerSession,
  onOrderCompleted,
}) => {
  if (!isOpen) return null;

  const [customer, setCustomer] = useState<OrderCustomerDetails>({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    gstin: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gstTotal = Math.round(subtotal * 0.18 * 100) / 100;
  const shippingCharge = subtotal > 2000 || subtotal === 0 ? 0 : 90;
  const grandTotal = subtotal + gstTotal + shippingCharge;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.fullName || !customer.phone || !customer.address || !customer.pincode) {
      alert('Please fill out all required address fields.');
      return;
    }

    setLoading(true);

    try {
      const orderPayload: Partial<Order> & { customerId?: string; customerEmail?: string } = {
        customer,
        items: cartItems,
        subtotal,
        gstTotal,
        shippingCharge,
        discount: 0,
        grandTotal,
        status: 'Pending Payment',
        paymentStatus: 'Pending Payment',
        paymentMethod: 'Dynamic UPI QR',
        customerId: customerSession?.id,
        customerEmail: customerSession?.email || customer.email,
      };

      const createdOrder = await api.createOrder(orderPayload);

      onOrderCompleted(createdOrder);
      setLoading(false);
      onClose();
    } catch (err: any) {
      alert(`Order placement error: ${err.message}`);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold font-mono">Checkout & Shipping Details</h2>
            <p className="text-xs text-slate-400 font-mono">No credit card required. Payment via WhatsApp UPI QR Code.</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmitOrder} className="p-6 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dr. Anish Kumar"
                value={customer.fullName}
                onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Phone / WhatsApp Number *
              </label>
              <input
                type="text"
                required
                placeholder="+91 98765 43210"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Email Address (Optional for e-Invoice)
              </label>
              <input
                type="email"
                placeholder="anish.k@university.edu"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Delivery Street Address *
              </label>
              <input
                type="text"
                required
                placeholder="Department / Lab Name, Building, Street, Area"
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="Bengaluru"
                value={customer.city}
                onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                State *
              </label>
              <input
                type="text"
                required
                placeholder="Karnataka"
                value={customer.state}
                onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Pincode *
              </label>
              <input
                type="text"
                required
                placeholder="560012"
                value={customer.pincode}
                onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Landmark (Optional)
              </label>
              <input
                type="text"
                placeholder="Near Main Library Gate"
                value={customer.landmark}
                onChange={(e) => setCustomer({ ...customer, landmark: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                GSTIN Number (Optional for College / B2B Tax Credit)
              </label>
              <input
                type="text"
                placeholder="e.g. 29AABCU9603R1ZM"
                value={customer.gstin}
                onChange={(e) => setCustomer({ ...customer, gstin: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-blue-600 uppercase"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                Special Delivery / Dispatch Instructions
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Please ESD bubble-wrap sensors."
                value={customer.notes}
                onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Order Total & Submit */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                Total Payable Amount ({cartItems.length} items):
              </div>
              <div className="text-xl font-bold font-mono text-slate-900">
                ₹{grandTotal.toFixed(2)}{' '}
                <span className="text-xs font-normal text-slate-500">(incl. 18% GST)</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              <span>{loading ? 'Generating Order...' : 'Proceed to Dynamic UPI Payment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
