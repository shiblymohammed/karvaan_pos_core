import React, { useState, useEffect } from 'react';
import { Printer, Check, Loader2, ChevronDown, Bluetooth, RefreshCw, Sparkles } from 'lucide-react';
import { isTauri } from '../../services/tauriCommands';
import { getPrinterProfile, savePrinterProfile } from '../../services/printerProfile';
import {
  isCapacitor,
  listPairedBluetoothPrinters,
  getSavedBtPrinter,
  setSavedBtPrinter,
  clearSavedBtPrinter,
  testBluetoothNativePrint,
  BluetoothDevice,
} from '../../services/bluetoothPrinter';
import { useSettingsStore } from '../../store/useSettingsStore';
import { toast } from '../../store/useToastStore';
import { ReceiptBrandingCard } from './ReceiptBrandingCard';
import { DesktopSerialPrinterSection } from './DesktopSerialPrinterSection';
import { RawBtPrinterSection } from './RawBtPrinterSection';

interface PrinterSettingsProps {
  restaurantName: string;
  showBranding?: boolean;
}

export const PrinterSettings: React.FC<PrinterSettingsProps> = ({ restaurantName, showBranding = true }) => {
  const { receiptName = '', receiptAddress = '', receiptGstin = '', receiptLogo = '' } = useSettingsStore();
  const displayName = receiptName.trim() || restaurantName || 'Karvaan POS';

  const isDesktop = isTauri();
  const isCap = isCapacitor();

  const [paperWidth, setPaperWidth] = useState<58 | 80>(() => getPrinterProfile().browserPaperWidth || 80);
  const [useRawBT, setUseRawBT] = useState<boolean>(() => !!getPrinterProfile().useRawBT);

  const [btDevices, setBtDevices] = useState<BluetoothDevice[]>([]);
  const [selectedBtAddress, setSelectedBtAddress] = useState<string>('');
  const [savedBt, setSavedBt] = useState<{ address: string; name: string } | null>(null);
  const [scanningBt, setScanningBt] = useState(false);
  const [testingBt, setTestingBt] = useState(false);

  const loadBluetoothDevices = async () => {
    if (!isCap) return;
    setScanningBt(true);
    try {
      const devices = await listPairedBluetoothPrinters();
      setBtDevices(devices);
      if (devices.length > 0 && !selectedBtAddress) {
        const saved = getSavedBtPrinter();
        setSelectedBtAddress(saved?.address || devices[0].address);
      }
    } catch (err: any) {
      console.warn('Could not scan Bluetooth printers:', err);
    } finally {
      setScanningBt(false);
    }
  };

  useEffect(() => {
    if (isCap) {
      const saved = getSavedBtPrinter();
      setSavedBt(saved);
      if (saved?.address) setSelectedBtAddress(saved.address);
      void loadBluetoothDevices();
    }
  }, [isCap]);

  const handleSaveBluetoothPrinter = () => {
    if (!selectedBtAddress) {
      toast.error('Please select a paired Bluetooth printer');
      return;
    }
    const match = btDevices.find((d) => d.address === selectedBtAddress);
    const devName = match?.name || 'Bluetooth Thermal Printer';
    setSavedBtPrinter(selectedBtAddress, devName);
    setSavedBt({ address: selectedBtAddress, name: devName });
    toast.success(`Bluetooth printer saved: ${devName}! All receipts will now print directly.`);
  };

  const handleClearBluetoothPrinter = () => {
    clearSavedBtPrinter();
    setSavedBt(null);
    setSelectedBtAddress('');
    toast.info('Bluetooth printer disconnected');
  };

  const handleTestBluetoothPrint = async () => {
    if (!selectedBtAddress) {
      toast.error('Please select a Bluetooth printer first');
      return;
    }
    setTestingBt(true);
    try {
      await testBluetoothNativePrint(selectedBtAddress, displayName, paperWidth, receiptLogo || undefined);
      toast.success('Test receipt printed successfully via Bluetooth!');
    } catch (err: any) {
      toast.error('Bluetooth test failed: ' + (err.message || String(err)));
    } finally {
      setTestingBt(false);
    }
  };

  const handleRawBTToggle = (enabled: boolean) => {
    setUseRawBT(enabled);
    savePrinterProfile({ ...getPrinterProfile(), useRawBT: enabled, browserPaperWidth: paperWidth });
    toast.info(enabled ? 'RawBT Bluetooth printing enabled' : 'RawBT printing disabled; using browser print dialog');
  };

  const handlePaperWidthChange = (width: 58 | 80) => {
    setPaperWidth(width);
    savePrinterProfile({ ...getPrinterProfile(), browserPaperWidth: width, useRawBT });
    toast.info(`Receipt width set to ${width}mm`);
  };

  return (
    <div className="space-y-4">
      {showBranding && <ReceiptBrandingCard restaurantName={restaurantName} />}

      {isCap && (
        <div className="bg-pos-card rounded-2xl border-2 border-emerald-500/30 p-5 space-y-4 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl tracking-wider flex items-center gap-1 shadow-sm">
            <Sparkles className="h-3 w-3" /> Capacitor APK Native
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
              <Bluetooth className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-pos-text">Native Bluetooth Thermal Printer</h3>
              <p className="text-xs font-bold text-pos-text-muted">
                Direct in-app ESC/POS printing with zero external apps and no popups
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-pos-bg border border-pos-border space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-pos-border">
              <div>
                <p className="text-xs font-black text-pos-text">Configured Printer</p>
                <p className="text-[11px] font-bold text-pos-text-muted">
                  {savedBt ? (
                    <span className="text-emerald-600 font-extrabold flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 inline" /> {savedBt.name} ({savedBt.address})
                    </span>
                  ) : (
                    <span className="text-amber-600 font-bold">No Bluetooth printer selected</span>
                  )}
                </p>
              </div>
              {savedBt && (
                <button
                  type="button"
                  onClick={handleClearBluetoothPrinter}
                  className="text-xs font-bold text-rose-500 hover:text-rose-600 underline cursor-pointer"
                >
                  Disconnect
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black text-pos-text-muted uppercase tracking-wider">
                  Select Paired Bluetooth Device
                </label>
                <button
                  type="button"
                  onClick={loadBluetoothDevices}
                  disabled={scanningBt}
                  className="flex items-center gap-1.5 text-xs font-black text-pos-accent hover:text-emerald-600 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${scanningBt ? 'animate-spin' : ''}`} />
                  {scanningBt ? 'Scanning...' : 'Refresh Devices'}
                </button>
              </div>

              <div className="relative">
                <select
                  value={selectedBtAddress}
                  onChange={(e) => setSelectedBtAddress(e.target.value)}
                  className="w-full appearance-none pl-3.5 pr-10 py-2.5 bg-pos-card border border-pos-border rounded-xl text-pos-text text-sm font-bold focus:outline-none focus:ring-2 focus:ring-pos-accent cursor-pointer"
                >
                  <option value="">— Select a paired printer —</option>
                  {btDevices.map((d) => (
                    <option key={d.address} value={d.address}>
                      {d.name} ({d.address})
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-pos-text-muted pointer-events-none" />
              </div>

              {btDevices.length === 0 && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs font-bold text-amber-700">
                  No paired Bluetooth devices detected. Make sure your printer is powered on and paired inside your tablet's <strong>Android Settings → Bluetooth</strong>, then tap <strong>Refresh Devices</strong> above.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-pos-border">
              <div>
                <p className="text-xs font-black text-pos-text">Thermal Paper Roll Width</p>
                <p className="text-[11px] font-bold text-pos-text-muted">Standard mobile printers use 58mm (2-inch)</p>
              </div>
              <div className="flex gap-2">
                {([58, 80] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handlePaperWidthChange(w)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors ${
                      paperWidth === w
                        ? 'bg-pos-accent text-white shadow-sm'
                        : 'bg-pos-card border border-pos-border text-pos-text-muted hover:text-pos-text cursor-pointer'
                    }`}
                  >
                    {w === 58 ? '58mm (2-inch)' : '80mm (3-inch)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleSaveBluetoothPrinter}
                disabled={!selectedBtAddress}
                className="px-4 py-2.5 bg-gradient-to-r from-pos-accent to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Check className="h-4 w-4" /> Save as POS Printer
              </button>
              <button
                type="button"
                onClick={handleTestBluetoothPrint}
                disabled={!selectedBtAddress || testingBt}
                className="px-4 py-2.5 bg-pos-card border border-pos-border hover:bg-pos-bg text-pos-text font-black text-xs rounded-xl shadow-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {testingBt ? <Loader2 className="h-4 w-4 animate-spin text-pos-accent" /> : <Printer className="h-4 w-4 text-pos-accent" />}
                {testingBt ? 'Printing…' : 'Test Direct Print'}
              </button>
            </div>
          </div>
        </div>
      )}

      {!isCap && !isDesktop && (
        <RawBtPrinterSection
          restaurantName={displayName}
          restaurantAddress={receiptAddress.trim()}
          gstin={receiptGstin.trim()}
          receiptLogo={receiptLogo || undefined}
          paperWidth={paperWidth}
          useRawBT={useRawBT}
          onToggleRawBT={handleRawBTToggle}
          onPaperWidthChange={handlePaperWidthChange}
        />
      )}

      {isDesktop && (
        <DesktopSerialPrinterSection
          restaurantName={displayName}
          receiptLogo={receiptLogo || undefined}
          paperWidth={paperWidth}
          useRawBT={useRawBT}
        />
      )}
    </div>
  );
};
