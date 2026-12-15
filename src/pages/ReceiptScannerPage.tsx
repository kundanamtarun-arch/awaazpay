import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, Check, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReceiptScanResult } from '../types';
import { createDemoReceiptExtraction } from '../services/receiptParser';
import { AmountInput, FormField } from '../components/ui/FormField';

export const ReceiptScannerPage: React.FC = () => {
  const { addTransaction, navigate } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [useSampleReceiptSvg, setUseSampleReceiptSvg] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [extracted, setExtracted] = useState<ReceiptScanResult | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const runDemoExtraction = (fileName?: string) => {
    setIsScanning(true);
    setTimeout(() => {
      setExtracted(createDemoReceiptExtraction(fileName));
      setIsScanning(false);
    }, 450);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setAttachedFileName(file.name);
    setUseSampleReceiptSvg(false);
    runDemoExtraction(file.name);
  };

  const handleLoadSampleReceipt = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setAttachedFileName('rythu-mandi-bill-sample.jpg');
    setUseSampleReceiptSvg(true);
    runDemoExtraction('rythu-mandi-bill-sample.jpg');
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
      receiptAttachment: attachedFileName || 'Sample receipt',
    });

    setExtracted(null);
    setPreviewUrl(null);
    setAttachedFileName(null);
    setUseSampleReceiptSvg(false);
    navigate('transactions');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">Receipt Scanner</h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Capture a bill and verify details before saving.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLoadSampleReceipt}
          className="text-xs font-bold text-forest hover:underline min-h-[36px] whitespace-nowrap shrink-0"
        >
          Sample Receipt →
        </button>
      </div>

      {/* Camera-first Viewfinder Frame */}
      <div className="bg-forest text-white rounded-xl p-5 space-y-4">
        <div className="border border-dashed border-white/25 rounded-lg min-h-[160px] flex items-center justify-center p-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Receipt preview"
              className="max-h-56 rounded object-contain"
            />
          ) : useSampleReceiptSvg ? (
            <div className="bg-white text-charcoal rounded-lg p-4 w-full max-w-xs font-mono text-xs space-y-1">
              <div className="font-bold border-b border-dashed border-borderline pb-1.5 text-center">
                RYTHU WHOLESALE MANDI
              </div>
              <div className="flex justify-between pt-1">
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
              <div className="border-t border-dashed border-borderline pt-1.5 flex justify-between font-bold">
                <span>TOTAL</span>
                <span>₹450</span>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-1 text-white/75">
              <Camera className="w-7 h-7 mx-auto text-lime" />
              <div className="text-xs font-semibold">Align receipt or upload from gallery</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="py-3 px-4 rounded-lg bg-lime hover:bg-lime-soft text-forest font-bold text-xs inline-flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Camera className="w-4 h-4" />
            Scan Receipt
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="py-3 px-4 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 min-h-[44px]"
          >
            <ImageIcon className="w-4 h-4" />
            Gallery Upload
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
      </div>

      <div className="border-l-2 border-semantic-warning pl-3 py-1 flex items-start gap-2 text-xs text-charcoal-muted">
        <AlertCircle className="w-4 h-4 text-semantic-warning shrink-0 mt-0.5" />
        <span>
          Demo Extraction Mode: OCR service is not connected. Editable sample bill fields are
          loaded for confirmation.
        </span>
      </div>

      {isScanning && (
        <div className="py-8 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-forest animate-spin mx-auto" />
          <p className="text-xs font-semibold text-charcoal">Preparing bill details...</p>
        </div>
      )}

      {!isScanning && extracted && (
        <form
          onSubmit={handleSaveExtracted}
          className="bg-white border border-borderline rounded-xl p-5 space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between pb-2 border-b border-borderline">
            <span className="text-[11px] font-bold uppercase tracking-wider text-semantic-warning">
              Detected Information (Editable)
            </span>
            <span className="text-[11px] font-semibold text-forest">Review &amp; Confirm</span>
          </div>

          <FormField label="Merchant" required>
            <input
              type="text"
              required
              value={extracted.merchantName}
              onChange={(e) => setExtracted({ ...extracted, merchantName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold min-h-[46px]"
            />
          </FormField>

          <FormField label="Amount" required>
            <AmountInput
              value={extracted.totalAmount}
              onChange={(v) => setExtracted({ ...extracted, totalAmount: Number(v) || 0 })}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Date">
              <input
                type="date"
                value={extracted.date}
                onChange={(e) => setExtracted({ ...extracted, date: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-borderline text-sm font-semibold min-h-[46px]"
              />
            </FormField>
            <FormField label="Category">
              <select
                value={extracted.category}
                onChange={(e) => setExtracted({ ...extracted, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-borderline text-sm font-semibold bg-white min-h-[46px]"
              >
                <option value="Stock Purchase">Stock Purchase</option>
                <option value="Packaging">Packaging</option>
                <option value="Transport">Transport</option>
                <option value="Rent & Utilities">Rent &amp; Utilities</option>
                <option value="General Expense">General Expense</option>
              </select>
            </FormField>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm inline-flex items-center justify-center gap-2 min-h-[48px]"
          >
            <Check className="w-4 h-4 text-lime" />
            Save Confirmed Expense
          </button>
        </form>
      )}
    </div>
  );
};
