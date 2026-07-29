import React, { useState } from 'react';
import {
  X,
  Search,
  Truck,
  CheckCircle2,
  Clock,
  PackageCheck,
  FileText,
  Printer,
  MessageSquare,
  QrCode,
} from 'lucide-react';
import { Order } from '../types';
import { api } from '../lib/api';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  recentOrders: Order[];
  customerUser?: { id: string; name: string; email: string } | null;
  customerProfile?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    gstin?: string;
    isEmailVerified?: boolean;
  } | null;
  customerOrders?: Order[];
  onOpenPaymentModal?: (order: Order) => void;
}

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  recentOrders,
  customerUser,
  customerProfile,
  customerOrders,
  onOpenPaymentModal,
}) => {
  if (!isOpen) return null;

  const [orderIdInput, setOrderIdInput] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(
    (customerOrders && customerOrders[0]) || recentOrders[0] || null
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleSearchOrder = async () => {
    if (!orderIdInput.trim()) return;
    setErrorMsg('');

    try {
      const found = await api.getOrderById(orderIdInput.trim(), customerUser?.id);
      setSelectedOrder(found);
    } catch {
      setErrorMsg(`No order found matching ID "${orderIdInput}". Please check your Order ID.`);
    }
  };

  const visibleOrders = customerUser ? (customerOrders?.length ? customerOrders : recentOrders) : recentOrders;
  const productStages = ['Pending', 'Payment Verified', 'Packing', 'Completed'];
  const projectStages = [
    'Starter Pack Purchased',
    'Planning Documents Available',
    'Hardware Ordered',
    'Packing',
    'Completed',
  ];

  const currentStatusIndex = selectedOrder
    ? productStages.indexOf(selectedOrder.status)
    : -1;

  const handlePrintInvoice = () => {
    if (!selectedOrder) return;

    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>TAX INVOICE - ${selectedOrder.id}</title>
          <style>
            body { font-family: monospace; padding: 20px; color: #111; }
            .header { border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
            table { w-full; width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #f4f4f4; }
            .right { text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>KAPIO MIND CREATIONS COMMERCE (KMC COMMERCE)</h2>
            <p>Official Engineering Tax Invoice | GSTIN: 29KMCIO9823E1Z4</p>
            <p>Order ID: ${selectedOrder.id} | Date: ${new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
          </div>
          <div>
            <strong>Billed To:</strong><br/>
            ${(selectedOrder.customer.fullName || 'Customer')}<br/>
            ${selectedOrder.customer.address}, ${selectedOrder.customer.city}, ${selectedOrder.customer.state} - ${selectedOrder.customer.pincode}<br/>
            Phone: ${selectedOrder.customer.phone} ${selectedOrder.customer.gstin ? `| GSTIN: ${selectedOrder.customer.gstin}` : ''}
          </div>
          <table>
            <thead>
              <tr>
                <th>Item Description</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th class="right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${selectedOrder.items
                .map(
                  (item) => `
                <tr>
                  <td>${item.title}</td>
                  <td>${item.quantity}</td>
                  <td>₹${item.price}</td>
                  <td class="right">₹${item.price * item.quantity}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <div style="margin-top:20px; text-align:right;">
            <p>Subtotal: ₹${selectedOrder.subtotal}</p>
            <p>GST (18%): ₹${selectedOrder.gstTotal}</p>
            <p>Shipping: ₹${selectedOrder.shippingCharge}</p>
            <h3>Grand Total: ₹${selectedOrder.grandTotal}</h3>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold font-mono">Order Progress & Tracking</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
          {/* Search Bar */}
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Enter Order ID (e.g. KMC-2026-8942)"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-blue-600"
              />
            </div>
            <button
              onClick={handleSearchOrder}
              className="bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs px-4 py-2 rounded-xl transition-colors"
            >
              Search
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono rounded-lg">
              {errorMsg}
            </div>
          )}

          {customerUser && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500">
                Customer Profile
              </div>
              <div className="mt-2 flex flex-col gap-1 text-sm text-slate-700">
                <div className="font-semibold text-slate-900">{customerProfile?.name || customerUser.name}</div>
                <div>{customerProfile?.email || customerUser.email}</div>
                {customerProfile?.phone && <div>Phone: {customerProfile.phone}</div>}
                {(customerProfile?.address || customerProfile?.city) && (
                  <div>
                    {customerProfile.address}{customerProfile.address && customerProfile.city ? ', ' : ''}
                    {customerProfile.city}{customerProfile.state ? `, ${customerProfile.state}` : ''}
                  </div>
                )}
                <div className="text-xs text-slate-500">
                  {customerProfile?.isEmailVerified ? 'Email verified' : 'Email verification pending'}
                </div>
              </div>
            </div>
          )}

          {/* Quick Recent Order Chips */}
          {visibleOrders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-slate-400">{customerUser ? 'Your Orders:' : 'Recent Orders:'}</span>
              {visibleOrders.slice(0, 3).map((o) => (
                <button
                  key={o.id}
                  onClick={() => setSelectedOrder(o)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${
                    selectedOrder?.id === o.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {o.id}
                </button>
              ))}
            </div>
          )}

          {selectedOrder ? (
            <div className="space-y-6">
              {/* ORDER DETAILS SUMMARY */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <div className="text-xs font-mono font-bold text-blue-600">
                    ORDER #{selectedOrder.id}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedOrder.customer.fullName || 'Customer'}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    Placed on: {new Date(selectedOrder.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold font-mono text-slate-900">
                    ₹{selectedOrder.grandTotal}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-mono font-bold">
                    {selectedOrder.status}
                  </div>
                  <div className="mt-2 flex flex-col items-end space-y-1">
                    {onOpenPaymentModal && (
                      <button
                        onClick={() => onOpenPaymentModal(selectedOrder)}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs rounded-lg flex items-center space-x-1 shadow-sm transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Pay via Dynamic UPI QR</span>
                      </button>
                    )}
                    <button
                      onClick={handlePrintInvoice}
                      className="text-xs font-mono text-blue-600 hover:underline flex items-center space-x-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Tax Invoice</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* HORIZONTAL TIMELINE PROGRESS */}
              <div>
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-4">
                  Order Execution Timeline
                </div>

                <div className="grid grid-cols-4 gap-2 relative">
                  {productStages.map((stg, idx) => {
                    const isCompleted = idx <= currentStatusIndex;
                    const isCurrent = idx === currentStatusIndex;

                    return (
                      <div key={stg} className="text-center relative">
                        <div
                          className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-mono font-bold text-xs mb-2 transition-colors ${
                            isCompleted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-400 border border-slate-200'
                          }`}
                        >
                          {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                        </div>
                        <div
                          className={`text-[11px] font-mono leading-tight ${
                            isCurrent ? 'font-bold text-blue-600' : 'text-slate-500'
                          }`}
                        >
                          {stg}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ORDER ITEMS LIST */}
              <div>
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-2">
                  Purchased Items & Kits
                </div>
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between">
                      <div className="font-semibold text-slate-900">
                        {item.title} x{item.quantity}
                      </div>
                      <div className="font-mono font-bold text-slate-900">
                        ₹{item.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* TIMELINE LOGS */}
              <div>
                <div className="text-xs font-mono font-bold uppercase text-slate-400 mb-2">
                  System Dispatch Activity Logs
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs font-mono text-slate-600">
                  {selectedOrder.timelineLogs.map((log, i) => (
                    <div key={i} className="flex items-start space-x-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-bold text-slate-800">{log.status}</span>
                        <span className="text-[10px] text-slate-400 ml-2">
                          ({new Date(log.timestamp).toLocaleTimeString()})
                        </span>
                        {log.note && <div className="text-[11px] text-slate-500">{log.note}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 font-mono text-xs">
              Enter your Order ID above to view live packing & dispatch status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
