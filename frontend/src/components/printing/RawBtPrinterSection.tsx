import React from 'react';
import { Bluetooth, ExternalLink, Printer, Smartphone } from 'lucide-react';
import { buildBillReceipt, isAndroid, printViaRawBT } from '../../services/tauriCommands';
import { receiptLogoBytes } from '../../services/receiptLogo';
import { toast } from '../../store/useToastStore';

interface RawBtPrinterSectionProps {
  restaurantName: string;
  restaurantAddress: string;
  gstin: string;
  receiptLogo?: string;
  paperWidth: 58 | 80;
  useRawBT: boolean;
  onToggleRawBT: (enabled: boolean) => void;
  onPaperWidthChange: (width: 58 | 80) => void;
}

export const RawBtPrinterSection: React.FC<RawBtPrinterSectionProps> = ({
  restaurantName,
  restaurantAddress,
  gstin,
  receiptLogo,
  paperWidth,
  useRawBT,
  onToggleRawBT,
  onPaperWidthChange,
}) => {
  const testRawBTPrint = async () => {
    try {
      const bytes = buildBillReceipt({
        logoBytes: await receiptLogoBytes(receiptLogo),
        restaurantName: restaurantName || 'Karvaan POS',
        restaurantAddress,
        gstin,
        billNumber: 'TEST-BT01',
        orderType: 'RAWBT TEST',
        tableName: 'Test Table',
        items: [
          { name: 'Bluetooth Test Item', qty: 1, price: 100 },
          { name: 'Thermal Roll Check', qty: 2, price: 50 },
        ],
        subtotal: 200,
        discount: 0,
        gst: 10,
        grandTotal: 210,
        paymentMethod: 'CASH',
        cashier: 'Admin',
        time: new Date().toLocaleTimeString(),
        paperWidth,
      });
      printViaRawBT(bytes);
      toast.success('Test receipt sent to RawBT!');
    } catch (err: any) {
      toast.error('Failed to trigger RawBT: ' + (err.message || String(err)));
    }
  };

  return (
    <div className="bg-pos-card rounded-2xl border border-pos-border p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
            <Bluetooth className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-pos-text">Bluetooth & USB Printing (Web Browser / PWA)</h3>
              {isAndroid() && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  Android Detected
                </span>
              )}
            </div>
            <p className="text-xs font-bold text-pos-text-muted">
              Web browsers require the RawBT print service. In the Karvaan APK, printing is 100% native.
            </p>
          </div>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-pos-bg/80 border border-pos-border space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-pos-text">Use RawBT Printing Service</p>
            <p className="text-[11px] font-bold text-pos-text-muted">Sends ESC/POS data directly to your paired printer</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={useRawBT}
              onChange={(e) => onToggleRawBT(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-pos-border">
          <p className="text-xs font-black text-pos-text">Paper Roll Width</p>
          <div className="flex gap-2">
            {([58, 80] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onPaperWidthChange(w)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors ${
                  paperWidth === w
                    ? 'bg-pos-accent text-white shadow-sm'
                    : 'bg-pos-card border border-pos-border text-pos-text-muted hover:text-pos-text'
                }`}
              >
                {w === 58 ? '58mm (2-inch)' : '80mm (3-inch)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-xs space-y-2 text-pos-text-muted bg-blue-500/5 p-3.5 rounded-xl border border-blue-500/10">
        <p className="font-extrabold text-blue-700 flex items-center gap-1.5">
          <Smartphone className="h-4 w-4" /> Tablet Browser Setup:
        </p>
        <ol className="list-decimal list-inside space-y-1 font-semibold text-[11px] text-slate-600 pl-1">
          <li>Turn on your Bluetooth printer and pair it in Android Bluetooth settings.</li>
          <li>Install <strong>RawBT Print Service</strong> from Google Play Store.</li>
          <li>Open RawBT &gt; Settings &gt; Connection: <strong>Bluetooth</strong> &gt; Select your printer.</li>
        </ol>
        <div className="pt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={testRawBTPrint}
            className="px-3.5 py-2 bg-gradient-to-r from-pos-accent to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Test Print via RawBT
          </button>
          <a
            href="https://play.google.com/store/apps/details?id=ru.a402d.rawbtprinter"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-pos-card border border-pos-border hover:bg-pos-bg text-pos-text font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Get RawBT on Play Store
          </a>
        </div>
      </div>
    </div>
  );
};
