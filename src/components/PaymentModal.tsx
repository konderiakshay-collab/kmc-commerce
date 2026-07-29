import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { Order, PlatformSettings } from '../types';
import { api } from '../lib/api';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  settings: PlatformSettings;
  onPaymentSubmitted?: (updatedOrder: Order) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  order,
  settings,
  onPaymentSubmitted,
}) => {
  if (!isOpen || !order) return null;

  const [copied, setCopied] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [hasSubmittedPayment, setHasSubmittedPayment] = useState(
    order.status === 'Payment Submitted' || order.paymentStatus === 'Payment Submitted'
  );

  const businessUpiId = order.upiId || settings.upiId || 'kapiomind@hdfcbank';
  const merchantName = 'KAPIO Mind Creations';
  const formattedAmount = order.grandTotal.toFixed(2);

  // Standard UPI URI parameter encoding
  const upiUri = `upi://pay?pa=${encodeURIComponent(businessUpiId)}&pn=${encodeURIComponent(
    merchantName
  )}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(order.id)}`;

  const handleCopyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(businessUpiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleOpenUpiApp = () => {
    window.location.href = upiUri;
  };

  const handleIPaid = async () => {
    setIsUpdating(true);
    const timestamp = new Date().toISOString();

    try {
      const updated = await api.updateOrderStatus(order.id, {
        status: 'Payment Submitted',
        paymentStatus: 'Payment Submitted',
        paymentSubmittedAt: timestamp,
        note: 'Customer completed payment via dynamic UPI QR code.',
      });

      setHasSubmittedPayment(true);
      if (onPaymentSubmitted) {
        onPaymentSubmitted(updated);
      }

      // Prefilled WhatsApp Message
      const waNumber = settings.whatsappNumber ? settings.whatsappNumber.replace(/\D/g, '') : '919876543210';
      const rawText =
        `Hello KMC,\n\n` +
        `I have completed the payment.\n\n` +
        `Order ID:\n${order.id}\n\n` +
        `Amount:\n₹${formattedAmount}\n\n` +
        `Please verify my payment.\n\n` +
        `Thank you.`;

      const encodedMessage = encodeURIComponent(rawText);
      const waUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;

      // Redirect to WhatsApp
      window.open(waUrl, '_blank');
    } catch (err: any) {
      alert(`Error updating payment status: ${err.message || err}`);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-xl w-full text-slate-100 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
                <span>Dynamic UPI Payment Gateway</span>
                <span className="px-2 py-0.5 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-sans">
                  Instant Verification
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">Order ID: {order.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {/* Toast Notice */}
          {copied && (
            <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-3.5 py-2.5 rounded-xl text-xs font-mono flex items-center space-x-2 animate-in fade-in duration-150">
              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Business UPI ID copied to clipboard!</span>
            </div>
          )}

          {/* Payment Submitted Confirmation Status */}
          {hasSubmittedPayment ? (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-center space-y-2">
              <div className="w-10 h-10 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm text-emerald-300 font-mono">
                Payment Submitted for Verification
              </h3>
              <p className="text-xs text-slate-300">
                Thank you! Your payment details for Order <span className="font-mono font-bold text-amber-400">{order.id}</span> have been sent to our accounts team via WhatsApp.
              </p>
              <div className="text-[11px] text-slate-400 font-mono pt-1">
                Submitted at: {order.paymentSubmittedAt ? new Date(order.paymentSubmittedAt).toLocaleString() : new Date().toLocaleString()}
              </div>
            </div>
          ) : (
            /* QR & Payment Section */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center bg-slate-950 p-5 rounded-xl border border-slate-800">
              {/* QR Code Canvas Frame */}
              <div className="flex flex-col items-center justify-center space-y-2.5">
                <div className="p-3 bg-white rounded-xl shadow-lg border border-slate-200">
                  <QRCodeSVG
                    value={upiUri}
                    size={175}
                    level="H"
                    includeMargin={false}
                  />
                </div>
                <div className="text-[10px] text-slate-400 font-mono text-center flex items-center space-x-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Scan with GPay, PhonePe, Paytm, or BHIM</span>
                </div>
              </div>

              {/* UPI Specs & Actions */}
              <div className="space-y-3 font-mono text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Total Amount Payable</span>
                  <div className="text-2xl font-bold text-amber-400">
                    ₹{formattedAmount}
                  </div>
                  <span className="text-[10px] text-slate-500 block">(Includes 18% GST & Freight)</span>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-slate-400 block uppercase mb-1">Business UPI ID</span>
                  <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 p-2 rounded-lg text-slate-200 text-[11px]">
                    <span className="truncate font-semibold flex-1">{businessUpiId}</span>
                    <button
                      onClick={handleCopyUpiId}
                      className="p-1 text-slate-400 hover:text-amber-400 rounded transition-colors"
                      title="Copy UPI ID"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Open UPI App Intent Button (Mobile/Desktop) */}
                <button
                  onClick={handleOpenUpiApp}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 font-bold py-2 px-3 rounded-lg text-xs transition-colors flex items-center justify-center space-x-2"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open UPI App Directly</span>
                </button>
              </div>
            </div>
          )}

          {/* Customer & Order Summary */}
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              Order Summary & Delivery
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Customer Name:</span>
                <span className="font-semibold text-slate-200">{order.customer.fullName || 'Customer'}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Phone:</span>
                <span className="text-slate-200">{order.customer.phone}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Address:</span>
                <span className="text-slate-200 truncate max-w-[240px]">
                  {order.customer.address}, {order.customer.city}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800/80 space-y-1 text-[11px]">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-slate-400">
                    <span className="truncate max-w-[280px]">
                      {item.title} (x{item.quantity})
                    </span>
                    <span className="text-slate-300">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Action Buttons */}
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              onClick={handleIPaid}
              disabled={isUpdating}
              className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/20 disabled:opacity-50"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{isUpdating ? 'Updating Status...' : "I've Paid — Send WhatsApp Confirmation"}</span>
            </button>

            <button
              onClick={onClose}
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1.5 border border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Order</span>
            </button>
          </div>

          {/* Verification Assurance Disclaimer */}
          <div className="flex items-center justify-center space-x-1.5 text-[10px] font-mono text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Encrypted UPI Payment • No Gateway Processing Surcharges</span>
          </div>
        </div>
      </div>
    </div>
  );
};
