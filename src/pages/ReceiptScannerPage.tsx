import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  FileImage,
  Receipt,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReceiptScanResult } from '../types';
import { createDemoReceiptExtraction } from '../services/receiptParser';

export const ReceiptScannerPage: React.FC = () => {
  const { addTransaction, navigate } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [useSampleReceiptSvg, setUseSampleReceiptSvg] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [extracted, setExtracted] = useState<ReceiptScanResult | null>(null);

  const runDemoExtraction = (fileName?: string) => {
    setIsScanning(true);
    setTimeout(() => {
      setExtracted(createDemoReceiptExtraction(fileName));
      setIsScanning(false);
    }, 550);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setUseSampleReceiptSvg(false);
    runDemoExtraction(file.name);
  };

  const handleLoadSampleReceipt = () => {
    setPreviewUrl(null);
    setUseSampleReceiptSvg(true);
    runDemoExtraction('sample-mandi-receipt.jpg');
  };

  const handleSaveExtracted = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extracted) return;

    await addTransaction({
      type: 'expense',
      amount: Math.round(Number(extracted.totalAmount) || 0),
      category: extracted.category,
      description: `${extracted.merchantName} (${extracted.items.length} items)`,
      date: extracted.date,
      paymentStatus: 'paid',
      source: 'scanner',
    });

    setExtracted(null);
    setPreviewUrl(null);
    setUseSampleReceiptSvg(false);
    navigate('transactions');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-soft flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6 text-forest" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal">Smart Receipt Scanner</h1>
            <p className="text-sm text-charcoal-muted mt-0.5">
              Snap or upload a mandi bill or supplier receipt to record expenses in seconds.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLoadSampleReceipt}
          className="px-4 py-2.5 rounded-2xl bg-turmeric hover:bg-turmeric-dark text-charcoal font-extrabold text-xs sm:text-sm shrink-0"
        >
          Load Sample Mandi Receipt (Demo)
        </button>
      </div>

      {/* Honest Demo Mode Notice */}
      <div className="rounded-2xl bg-turmeric-light border border-turmeric p-4 flex items-start gap-3 text-xs sm:text-sm text-charcoal">
        <AlertTriangle className="w-5 h-5 text-turmeric-dark shrink-0 mt-0.5" />
        <div>
          <strong>Demo Extraction Mode Active:</strong> Live cloud OCR is not configured in this
          offline prototype. Uploading a photo or loading the sample receipt shows clearly labelled
          editable demo data so you can test the full review-and-save workflow.
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload / Camera & Preview */}
        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="text-base font-extrabold text-charcoal">1. Capture or Upload Receipt</h2>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl bg-forest text-white hover:bg-forest-dark font-bold text-sm transition"
            >
              <Camera className="w-6 h-6 text-turmeric" />
              Open Phone Camera
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl bg-cream hover:bg-cream-muted border border-borderline text-charcoal font-bold text-sm transition"
            >
              <Upload className="w-6 h-6 text-forest" />
              Upload Receipt Image
            </button>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Preview Area */}
          <div className="rounded-2xl border-2 border-dashed border-borderline bg-cream min-h-[260px] flex items-center justify-center p-4 overflow-hidden">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded receipt preview"
                className="max-h-72 rounded-xl object-contain"
              />
            ) : useSampleReceiptSvg ? (
              <div className="bg-white border border-borderline rounded-2xl p-5 w-full max-w-xs shadow-sm font-mono text-xs space-y-2 text-charcoal">
                <div className="text-center border-b border-dashed border-borderline pb-2">
                  <div className="font-bold text-sm">RYTHU WHOLESALE MANDI</div>
                  <div className="text-[11px] text-charcoal-muted">Stall #14 · Guntur Market</div>
                </div>
                <div className="flex justify-between">
                  <span>Tomatoes (10 kg)</span>
                  <span>₹220</span>
                </div>
                <div className="flex justify-between">
                  <span>Red Onions (5 kg)</span>
                  <span>₹140</span>
                </div>
                <div className="flex justify-between">
                  <span>Chillies &amp; Coriander</span>
                  <span>₹90</span>
                </div>
                <div className="border-t border-dashed border-borderline pt-2 flex justify-between font-bold text-sm">
                  <span>TOTAL PAID</span>
                  <span>₹450</span>
                </div>
                <div className="text-center text-[10px] text-charcoal-muted pt-1">
                  Sample Demo Receipt Image
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2 text-charcoal-muted">
                <FileImage className="w-10 h-10 mx-auto opacity-50" />
                <p className="text-sm font-semibold">No receipt selected yet</p>
                <p className="text-xs">
                  Use Camera, Upload Image, or click &ldquo;Load Sample Mandi Receipt&rdquo;.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Review & Confirm Form */}
        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-charcoal">
              2. Review Extracted Details
            </h2>
            {extracted && (
              <span className="px-2.5 py-1 rounded-full bg-turmeric-light text-charcoal text-[11px] font-extrabold">
                Demo Sample Data
              </span>
            )}
          </div>

          {isScanning ? (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-forest animate-spin mx-auto" />
              <p className="text-sm font-bold text-charcoal">Preparing editable receipt fields...</p>
            </div>
          ) : !extracted ? (
            <div className="py-16 text-center space-y-3 text-charcoal-muted">
              <Receipt className="w-10 h-10 mx-auto opacity-40" />
              <p className="text-sm font-semibold">
                Upload a receipt or load the sample bill to review fields here.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSaveExtracted} className="space-y-4">
              <div className="rounded-xl bg-cream p-3 text-xs text-charcoal-muted border border-borderline">
                {extracted.notes}
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Merchant / Supplier Name
                </label>
                <input
                  type="text"
                  required
                  value={extracted.merchantName}
                  onChange={(e) => setExtracted({ ...extracted, merchantName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-muted mb-1">
                    Total Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={extracted.totalAmount}
                    onChange={(e) =>
                      setExtracted({ ...extracted, totalAmount: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-base font-extrabold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-muted mb-1">Date</label>
                  <input
                    type="date"
                    value={extracted.date}
                    onChange={(e) => setExtracted({ ...extracted, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Expense Category
                </label>
                <select
                  value={extracted.category}
                  onChange={(e) => setExtracted({ ...extracted, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold bg-white"
                >
                  <option value="Stock Purchase">Stock Purchase</option>
                  <option value="Packaging">Packaging</option>
                  <option value="Transport">Transport</option>
                  <option value="Rent & Utilities">Rent &amp; Utilities</option>
                  <option value="General Expense">General Expense</option>
                </select>
              </div>

              <div>
                <div className="text-xs font-bold text-charcoal-muted mb-1.5">
                  Line Items (Editable Preview)
                </div>
                <div className="rounded-2xl border border-borderline divide-y divide-borderline bg-cream">
                  {extracted.items.map((item, idx) => (
                    <div key={idx} className="px-3.5 py-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-charcoal">
                        {item.name} ({item.qty})
                      </span>
                      <span className="font-extrabold text-charcoal">₹{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-forest hover:bg-forest-dark text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 text-turmeric" />
                Confirm and Save Expense
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
