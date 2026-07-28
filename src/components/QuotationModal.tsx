import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Copy,
  Check,
  X,
  Building2,
  Calendar,
  DollarSign,
  ShieldCheck,
  QrCode,
  Sparkles,
  Send,
  MapPin,
  Phone,
  Mail,
  FileCheck,
} from 'lucide-react';
import { CartItem, Product, ElectronicComponent } from '../types';

export interface QuotationItem {
  id: string;
  name: string;
  sku?: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number; // Excl. GST or Base price
  gstPercent: number;
  category?: string;
}

interface QuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: QuotationItem[];
  title?: string;
  sourceName?: string; // e.g. "Cart", "STEM Builder Kit", "Order #KMC-1098"
  orderId?: string;
  companyDetails?: {
    companyName?: string;
    gstin?: string;
    address?: string;
    supportEmail?: string;
    supportPhone?: string;
  };
}

// Convert amount to Words helper (Indian Rupee format)
function numberToWords(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded === 0) return 'Zero Rupees';

  const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const double = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convertTwoDigits = (num: number): string => {
    if (num < 10) return single[num];
    if (num < 20) return double[num - 10];
    return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + single[num % 10] : '');
  };

  const convertThreeDigits = (num: number): string => {
    let str = '';
    if (Math.floor(num / 100) > 0) {
      str += single[Math.floor(num / 100)] + ' Hundred ';
    }
    if (num % 100 > 0) {
      str += convertTwoDigits(num % 100);
    }
    return str.trim();
  };

  let numStr = rounded.toString();
  let rupees = parseInt(numStr, 10);
  if (isNaN(rupees)) return '';

  let crore = Math.floor(rupees / 10000000);
  rupees %= 10000000;
  let lakh = Math.floor(rupees / 100000);
  rupees %= 100000;
  let thousand = Math.floor(rupees / 1000);
  rupees %= 1000;
  let hundred = rupees;

  let res = '';
  if (crore > 0) res += convertThreeDigits(crore) + ' Crore ';
  if (lakh > 0) res += convertTwoDigits(lakh) + ' Lakh ';
  if (thousand > 0) res += convertTwoDigits(thousand) + ' Thousand ';
  if (hundred > 0) res += convertThreeDigits(hundred);

  return res.trim() + ' Rupees Only';
}

export const QuotationModal: React.FC<QuotationModalProps> = ({
  isOpen,
  onClose,
  items,
  title = 'Formal Proforma Quotation',
  sourceName = 'Current Selection',
  orderId,
  companyDetails,
}) => {
  if (!isOpen) return null;

  const [documentType, setDocumentType] = useState<'quotation' | 'invoice'>('quotation');
  const [institutionName, setInstitutionName] = useState('Indian Institute of Technology (Lab Supply)');
  const [department, setDepartment] = useState('Department of Electronics & Automation');
  const [customerGstin, setCustomerGstin] = useState('27AAATI1234F1Z8');
  const [contactPerson, setContactPerson] = useState('Dr. A. Sharma (Head of Department)');
  const [address, setAddress] = useState('Campus Innovation Hub, Main Block, Powai, Mumbai - 400076');
  const [poRefNo, setPoRefNo] = useState(`REQ-KMC-${Math.floor(100000 + Math.random() * 900000)}`);
  const [customDiscount, setCustomDiscount] = useState(0); // percentage
  const [freightCharges, setFreightCharges] = useState(90);
  const [validityDays, setValidityDays] = useState(30);

  const [copied, setCopied] = useState(false);

  const issueDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const validUntilDate = new Date(Date.now() + validityDays * 86400000).toLocaleDateString(
    'en-IN',
    { day: 'numeric', month: 'short', year: 'numeric' }
  );

  const quoteNumber = orderId
    ? `INV-${orderId.toUpperCase()}`
    : `QTN-KMC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Calculations
  const lineItemsWithTax = items.map((item) => {
    const baseUnitPrice = item.unitPrice;
    const gstRate = item.gstPercent || 18;
    const subtotalBase = baseUnitPrice * item.quantity;
    const gstAmount = Math.round(subtotalBase * (gstRate / 100) * 100) / 100;
    const totalWithTax = subtotalBase + gstAmount;

    // HSN code auto assign if missing
    let hsn = item.hsnCode || '85423100';
    if (item.category === 'Motors') hsn = '85011010';
    if (item.category === 'Sensors & Modules') hsn = '90318000';
    if (item.category === 'Development Boards') hsn = '85437099';

    return {
      ...item,
      hsnCode: hsn,
      subtotalBase,
      gstRate,
      gstAmount,
      totalWithTax,
    };
  });

  const totalBaseAmount = lineItemsWithTax.reduce((sum, i) => sum + i.subtotalBase, 0);
  const totalGstAmount = lineItemsWithTax.reduce((sum, i) => sum + i.gstAmount, 0);
  const discountAmount = Math.round(totalBaseAmount * (customDiscount / 100) * 100) / 100;
  const finalGrandTotal = Math.max(0, totalBaseAmount + totalGstAmount + freightCharges - discountAmount);

  const amountInWords = numberToWords(finalGrandTotal);

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const summary = `
====================================================
KAPIO MIND CREATIONS COMMERCE
${documentType === 'quotation' ? 'PROFORMA QUOTATION' : 'OFFICIAL TAX INVOICE'}: ${quoteNumber}
Date: ${issueDate} | Valid Until: ${validUntilDate}
GSTIN: ${companyDetails?.gstin || '29KMCIO9823E1Z4'}
====================================================

INSTITUTION DETAILS:
${institutionName}
${department}
GSTIN: ${customerGstin || 'N/A'}
Contact: ${contactPerson}
Ref/PO No: ${poRefNo}

LINE ITEMS BREAKDOWN:
${lineItemsWithTax
  .map(
    (item, index) =>
      `${index + 1}. ${item.name} [SKU: ${item.sku || 'N/A'}] (HSN: ${item.hsnCode})
   Qty: ${item.quantity} x ₹${item.unitPrice} | Taxable: ₹${item.subtotalBase} | GST (${item.gstRate}%): ₹${item.gstAmount}`
  )
  .join('\n\n')}

----------------------------------------------------
Subtotal (Excl. Tax): ₹${totalBaseAmount.toFixed(2)}
Total GST Tax: ₹${totalGstAmount.toFixed(2)}
Freight & Handling: ₹${freightCharges.toFixed(2)}
Discount (${customDiscount}%): -₹${discountAmount.toFixed(2)}
GRAND TOTAL: ₹${finalGrandTotal.toFixed(2)} (${amountInWords})
----------------------------------------------------

For official PO processing or Bank Transfer:
Bank: HDFC Bank Ltd | A/C: 50200088921098 | IFSC: HDFC0001234
Contact: support@kapiomind.com | +91 98765 43210
====================================================
    `;

    navigator.clipboard.writeText(summary.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #quotation-print-area, #quotation-print-area * {
            visibility: visible;
          }
          #quotation-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 20px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        {/* Top Control Bar (Hidden on Print) */}
        <div className="no-print bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-slate-950 font-bold font-mono">
              Q
            </div>
            <div>
              <h3 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
                <span>{documentType === 'quotation' ? 'Formal B2B Proforma Quotation' : 'Tax Invoice Viewer'}</span>
                <span className="text-[10px] bg-amber-400 text-slate-950 px-2 py-0.5 rounded font-mono font-bold">
                  {sourceName}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Institutional lab pricing, GST breakdown & bank requisition voucher
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Toggle Doc Type */}
            <div className="bg-slate-800 p-0.5 rounded-lg flex items-center text-xs font-mono">
              <button
                onClick={() => setDocumentType('quotation')}
                className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                  documentType === 'quotation'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Quotation
              </button>
              <button
                onClick={() => setDocumentType('invoice')}
                className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                  documentType === 'invoice'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Tax Invoice
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 bg-slate-50">
          {/* Institutional Form Inputs (Hidden on Print) */}
          <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-mono font-bold text-slate-800 flex items-center space-x-1.5">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Institutional & Billing Customizer</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Updates document headers in real-time
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-mono text-slate-500 mb-1">University / College / Company</label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-500 mb-1">Department / Lab Section</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-500 mb-1">Customer GSTIN / PAN</label>
                <input
                  type="text"
                  value={customerGstin}
                  onChange={(e) => setCustomerGstin(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-500 mb-1">Contact Person / HOD Name</label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-500 mb-1">Purchase Requisition Ref No.</label>
                <input
                  type="text"
                  value={poRefNo}
                  onChange={(e) => setPoRefNo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-500 mb-1">Academic Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={customDiscount}
                  onChange={(e) => setCustomDiscount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>

          {/* PRINTABLE QUOTATION / INVOICE DOCUMENT AREA */}
          <div
            id="quotation-print-area"
            className="bg-white p-6 sm:p-10 rounded-2xl border border-slate-300 shadow-lg text-slate-900 relative font-sans space-y-6"
          >
            {/* Header / Watermark Badge */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b-2 border-slate-900 pb-6 gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg text-white font-bold text-xl flex items-center justify-center font-mono shadow-md">
                    K
                  </div>
                  <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-900 font-mono leading-none">
                      KAPIO MIND CREATIONS
                    </h1>
                    <span className="text-[10px] font-bold text-blue-600 font-mono tracking-wider uppercase">
                      Engineering Commerce & STEM Lab Supplier
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-600 font-mono space-y-0.5">
                  <p className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {companyDetails?.address ||
                        'Innovation Lab, Electronic City Phase 1, Bengaluru, KA - 560100'}
                    </span>
                  </p>
                  <p className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800">GSTIN:</span>
                    <span className="text-amber-700 font-bold">
                      {companyDetails?.gstin || '29KMCIO9823E1Z4'}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="font-bold text-slate-800">PAN:</span>
                    <span>ABCKM9823E</span>
                  </p>
                  <p className="flex items-center space-x-3 text-[11px] text-slate-500">
                    <span>Email: {companyDetails?.supportEmail || 'support@kapiomind.com'}</span>
                    <span>Phone: {companyDetails?.supportPhone || '+91 98765 43210'}</span>
                  </p>
                </div>
              </div>

              {/* Document Type Badge */}
              <div className="text-right flex flex-col items-start sm:items-end">
                <div
                  className={`inline-block text-xs font-mono font-extrabold px-3 py-1 rounded-md uppercase tracking-wider mb-2 ${
                    documentType === 'quotation'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-blue-100 text-blue-900 border border-blue-300'
                  }`}
                >
                  {documentType === 'quotation' ? 'Proforma Quotation' : 'Official Tax Invoice'}
                </div>
                <div className="text-sm font-mono font-bold text-slate-900">{quoteNumber}</div>
                <div className="text-xs text-slate-500 font-mono mt-1 space-y-0.5">
                  <div>
                    <span className="text-slate-400">Date:</span> {issueDate}
                  </div>
                  {documentType === 'quotation' && (
                    <div>
                      <span className="text-slate-400">Valid Until:</span> {validUntilDate} ({validityDays} Days)
                    </div>
                  )}
                  <div>
                    <span className="text-slate-400">Ref PO:</span> {poRefNo}
                  </div>
                </div>
              </div>
            </div>

            {/* Customer & Institution Info Block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-mono">
              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Billed To / Institution:
                </div>
                <div className="font-bold text-slate-900 text-sm">{institutionName}</div>
                <div className="text-slate-700">{department}</div>
                <div className="text-slate-600">{address}</div>
                {contactPerson && (
                  <div className="text-slate-600 pt-1">
                    <span className="text-slate-400">Attn:</span> {contactPerson}
                  </div>
                )}
              </div>

              <div className="space-y-1 sm:border-l sm:border-slate-200 sm:pl-4">
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Taxation & Requisition:
                </div>
                <div>
                  <span className="text-slate-500">Customer GSTIN:</span>{' '}
                  <span className="font-bold text-slate-900">{customerGstin || 'URP (Unregistered)'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Place of Supply:</span> Karnataka (State Code: 29)
                </div>
                <div>
                  <span className="text-slate-500">Supply Source:</span> {sourceName}
                </div>
                <div>
                  <span className="text-slate-500">Payment Terms:</span> Direct Bank RTGS / PO Credit
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-200 text-[11px] uppercase tracking-wider">
                    <th className="p-3 font-bold border-b border-slate-800">#</th>
                    <th className="p-3 font-bold border-b border-slate-800">Item Description & SKU</th>
                    <th className="p-3 font-bold border-b border-slate-800 text-center">HSN/SAC</th>
                    <th className="p-3 font-bold border-b border-slate-800 text-center">Qty</th>
                    <th className="p-3 font-bold border-b border-slate-800 text-right">Unit Price</th>
                    <th className="p-3 font-bold border-b border-slate-800 text-center">GST %</th>
                    <th className="p-3 font-bold border-b border-slate-800 text-right">Tax Amt</th>
                    <th className="p-3 font-bold border-b border-slate-800 text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {lineItemsWithTax.map((item, index) => (
                    <tr key={item.id || index} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-bold text-slate-400">{index + 1}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{item.name}</div>
                        {item.sku && <div className="text-[10px] text-slate-500">SKU: {item.sku}</div>}
                      </td>
                      <td className="p-3 text-center text-slate-600 font-mono text-[11px]">
                        {item.hsnCode}
                      </td>
                      <td className="p-3 text-center font-bold text-slate-900">{item.quantity}</td>
                      <td className="p-3 text-right">₹{item.unitPrice.toFixed(2)}</td>
                      <td className="p-3 text-center">{item.gstRate}%</td>
                      <td className="p-3 text-right text-slate-600">₹{item.gstAmount.toFixed(2)}</td>
                      <td className="p-3 text-right font-bold text-slate-900">
                        ₹{item.totalWithTax.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary & Bank Payment Block */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Bank Transfer Details & Terms */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-mono space-y-2">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center space-x-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>NEFT / RTGS Bank Transfer Account</span>
                </div>
                <div className="space-y-0.5 text-slate-700 text-[11px]">
                  <div>
                    <span className="text-slate-400">Account Name:</span>{' '}
                    <span className="font-bold">KAPIO Mind Creations Pvt Ltd</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Bank Name:</span> HDFC Bank Ltd (Electronic City Branch)
                  </div>
                  <div>
                    <span className="text-slate-400">Account No:</span> 50200088921098
                  </div>
                  <div>
                    <span className="text-slate-400">IFSC Code:</span> HDFC0001234
                  </div>
                  <div>
                    <span className="text-slate-400">Account Type:</span> Current Account
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-slate-500 border-t border-slate-200 leading-normal">
                  <strong>Terms & Conditions:</strong>
                  <ul className="list-disc list-inside space-y-0.5 mt-0.5">
                    <li>Prices are inclusive/calculated with statutory GST tax rates.</li>
                    <li>Delivery within 2-5 business days post Purchase Order confirmation.</li>
                    <li>Standard 12-month replacement warranty on non-physical damages.</li>
                  </ul>
                </div>
              </div>

              {/* Math Totals Breakdown */}
              <div className="bg-white p-4 rounded-xl border border-slate-300 font-mono text-xs space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal (Base Value):</span>
                  <span>₹{totalBaseAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>CGST (9%):</span>
                  <span>₹{(totalGstAmount / 2).toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>SGST (9%):</span>
                  <span>₹{(totalGstAmount / 2).toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Freight & Express Shipping:</span>
                  <span>₹{freightCharges.toFixed(2)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Academic Discount ({customDiscount}%):</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t-2 border-slate-900">
                  <span>Grand Total:</span>
                  <span>₹{finalGrandTotal.toFixed(2)}</span>
                </div>

                <div className="text-[11px] font-semibold text-slate-600 pt-1 italic text-right">
                  Amount in words: {amountInWords}
                </div>
              </div>
            </div>

            {/* Authorised Signatory Footer & Stamp */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
              <div className="flex items-center space-x-3">
                <QrCode className="w-12 h-12 text-slate-800 p-1 border border-slate-300 rounded-lg" />
                <div className="text-[10px] leading-tight">
                  <span className="font-bold text-slate-800 block">Digital Verification QR</span>
                  Scan to verify GSTIN authenticity and order state on KMC Commerce portal.
                </div>
              </div>

              <div className="text-center sm:text-right space-y-1">
                <div className="text-xs font-bold text-slate-900">For KAPIO MIND CREATIONS</div>
                <div className="h-10 flex items-center justify-center sm:justify-end">
                  <span className="font-mono text-[11px] bg-slate-100 text-blue-800 px-3 py-1 rounded border border-blue-200 font-bold tracking-widest uppercase">
                    [ ELECTRONICALLY SIGNED STAMP ]
                  </span>
                </div>
                <div className="text-[10px] text-slate-500">Authorized Purchasing & Supply Officer</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Action Controls (Hidden on Print) */}
        <div className="no-print bg-slate-900 text-white p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-slate-400">
            Total Value: <span className="font-bold text-amber-400">₹{finalGrandTotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleCopySummary}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold px-4 py-2.5 rounded-xl transition-colors flex items-center space-x-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-mono font-bold px-5 py-2.5 rounded-xl transition-colors flex items-center space-x-2 shadow-lg shadow-amber-500/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
