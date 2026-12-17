import React, { useState, useEffect } from 'react';
import {
  Bluetooth,
  Printer,
  UtensilsCrossed,
  Check,
  RefreshCw,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  listPairedBluetoothPrinters,
  getSavedBtPrinter,
  setSavedBtPrinter,
  clearSavedBtPrinter,
  getSavedBtKotPrinter,
  setSavedBtKotPrinter,
  clearSavedBtKotPrinter,
  setBtKotPrinterEnabled,
  testBluetoothNativePrint,
  testBluetoothKotPrint,
  BluetoothDevice,
} from '../../services/bluetoothPrinter';
import { useSettingsStore } from '../../store/useSettingsStore';
import { toast } from '../../store/useToastStore';
import { ReceiptBrandingCard } from './ReceiptBrandingCard';
import { BluetoothPrinterControls } from './BluetoothPrinterControls';

interface CapacitorBluetoothPrinterSettingsProps {
  restaurantName: string;
  showBranding?: boolean;
}

export const CapacitorBluetoothPrinterSettings: React.FC<CapacitorBluetoothPrinterSettingsProps> = ({
  restaurantName,
  showBranding = true,
}) => {
  const { receiptName = '', receiptLogo = '' } = useSettingsStore();

  const [btDevices, setBtDevices] = useState<BluetoothDevice[]>([]);
  const [scanningBt, setScanningBt] = useState(false);

  const [mainAddress, setMainAddress] = useState<string>('');
  const [mainPaperWidth, setMainPaperWidth] = useState<58 | 80>(58);
  const [savedMain, setSavedMain] = useState<{ address: string; name: string; paperWidth: 58 | 80 } | null>(null);
  const [testingMain, setTestingMain] = useState(false);

  const [kotEnabled, setKotEnabled] = useState(false);
  const [kotAddress, setKotAddress] = useState<string>('');
  const [kotPaperWidth, setKotPaperWidth] = useState<58 | 80>(58);
  const [savedKot, setSavedKot] = useState<{ address: string; name: string; enabled: boolean; paperWidth: 58 | 80 } | null>(null);
  const [testingKot, setTestingKot] = useState(false);

  const loadDevices = async () => {
    setScanningBt(true);
    try {
      const devices = await listPairedBluetoothPrinters();
      setBtDevices(devices);
      if (devices.length > 0) {
        if (!mainAddress) {
          const main = getSavedBtPrinter();
          setMainAddress(main?.address || devices[0].address);
        }
        if (!kotAddress) {
          const kot = getSavedBtKotPrinter();
          setKotAddress(kot?.address || devices[0].address);
        }
      }
    } catch (err: any) {
      console.warn('Could not list Bluetooth devices:', err);
    } finally {
      setScanningBt(false);
    }
  };

  useEffect(() => {
    const main = getSavedBtPrinter();
    if (main) {
      setSavedMain(main);
      setMainAddress(main.address);
      setMainPaperWidth(main.paperWidth || 58);
    }
    const kot = getSavedBtKotPrinter();
    if (kot) {
      setSavedKot(kot);
      setKotEnabled(kot.enabled);
      setKotAddress(kot.address);
      setKotPaperWidth(kot.paperWidth || 58);
    }
    void loadDevices();
  }, []);

  const handleSaveMainPrinter = () => {
    if (!mainAddress) {
      toast.error('Please select a paired Bluetooth device for Main Printer');
      return;
    }
    const match = btDevices.find((d) => d.address === mainAddress);
    const devName = match?.name || 'Bluetooth Thermal Printer';
    setSavedBtPrinter(mainAddress, devName, mainPaperWidth);
    setSavedMain({ address: mainAddress, name: devName, paperWidth: mainPaperWidth });
    toast.success(`Main Receipt Printer saved: ${devName} (${mainPaperWidth}mm)`);
  };

  const handleClearMainPrinter = () => {
    clearSavedBtPrinter();
    setSavedMain(null);
    setMainAddress('');
    toast.info('Main Bluetooth printer disconnected');
  };

  const handleTestMainPrint = async () => {
    const target = mainAddress || savedMain?.address;
    if (!target) {
      toast.error('Please select a printer to test');
      return;
    }
    setTestingMain(true);
    try {
      await testBluetoothNativePrint(
        target,
        receiptName.trim() || restaurantName || 'Karvaan POS',
        mainPaperWidth,
        receiptLogo || undefined,
      );
      toast.success('Test receipt printed successfully via Bluetooth!');
    } catch (err: any) {
      toast.error('Bluetooth test failed: ' + (err.message || String(err)));
    } finally {
      setTestingMain(false);
    }
  };

  const handleToggleKotEnabled = (enabled: boolean) => {
    setKotEnabled(enabled);
    setBtKotPrinterEnabled(enabled);
    if (savedKot) setSavedKot({ ...savedKot, enabled });
    toast.info(
      enabled
        ? 'Separate KOT printer enabled. Select your kitchen Bluetooth printer.'
        : 'Separate KOT printer disabled. Kitchen orders will print on Main printer.',
    );
  };

  const handleSaveKotPrinter = () => {
    if (!kotAddress) {
      toast.error('Please select a paired Bluetooth device for Kitchen KOT');
      return;
    }
    const match = btDevices.find((d) => d.address === kotAddress);
    const devName = match?.name || 'Kitchen Bluetooth Printer';
    setSavedBtKotPrinter(kotAddress, devName, true, kotPaperWidth);
    setSavedKot({ address: kotAddress, name: devName, enabled: true, paperWidth: kotPaperWidth });
    setKotEnabled(true);
    toast.success(`Kitchen (KOT) Printer saved: ${devName} (${kotPaperWidth}mm)`);
  };

  const handleClearKotPrinter = () => {
    clearSavedBtKotPrinter();
    setSavedKot(null);
    setKotAddress('');
    setKotEnabled(false);
    toast.info('Kitchen KOT printer disconnected');
  };

  const handleTestKotPrint = async () => {
    const target = kotAddress || savedKot?.address;
    if (!target) {
      toast.error('Please select a kitchen printer to test');
      return;
    }
    setTestingKot(true);
    try {
      await testBluetoothKotPrint(target, kotPaperWidth);
      toast.success('Test KOT printed successfully via Bluetooth!');
    } catch (err: any) {
      toast.error('Kitchen test print failed: ' + (err.message || String(err)));
    } finally {
      setTestingKot(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-inner">
              <Bluetooth className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">Bluetooth Printers Setup</h1>
                <span className="bg-white/20 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-white/30 tracking-wider">
                  APK Native
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-emerald-100 mt-0.5">
                Wireless ESC/POS thermal printing directly from your Android tablet
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadDevices}
            disabled={scanningBt}
            className="self-start sm:self-auto px-4 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl font-black text-xs flex items-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 text-emerald-700 ${scanningBt ? 'animate-spin' : ''}`} />
            <span>{scanningBt ? 'Scanning...' : 'Refresh Paired Devices'}</span>
          </button>
        </div>
      </div>

      {btDevices.length === 0 && !scanningBt && (
        <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 text-amber-900">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs font-bold space-y-1">
            <p className="font-black text-sm text-amber-800">No Paired Bluetooth Devices Found</p>
            <p className="text-amber-700">
              1. Turn on your Bluetooth thermal printer.<br />
              2. Open your tablet's <strong>Android Settings → Bluetooth</strong> and pair your printer (PIN is usually <code>0000</code> or <code>1234</code>).<br />
              3. Come back here and tap <strong>Refresh Paired Devices</strong>.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <Printer className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">Main Receipt Printer</h2>
              <p className="text-xs font-bold text-slate-400">Customer invoices, pre-bills, and settled receipts</p>
            </div>
          </div>

          <div>
            {savedMain ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{savedMain.name}</span>
                  <span className="text-[10px] text-emerald-600 font-bold">({savedMain.paperWidth || 58}mm)</span>
                </span>
                <button
                  type="button"
                  onClick={handleClearMainPrinter}
                  className="text-xs font-bold text-rose-500 hover:text-rose-700 underline cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Not configured
              </span>
            )}
          </div>
        </div>

        <BluetoothPrinterControls
          devices={btDevices}
          selectedAddress={mainAddress}
          onSelectAddress={setMainAddress}
          paperWidth={mainPaperWidth}
          onChangePaperWidth={setMainPaperWidth}
          onSave={handleSaveMainPrinter}
          onTest={handleTestMainPrint}
          testing={testingMain}
          accent="emerald"
          deviceLabel="Select Paired Device"
          placeholder="— Select Paired Printer —"
          saveLabel="Save as Main Printer"
          testLabel="Test Bill Print"
          testingLabel="Printing Test..."
        />
      </div>

      <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">Kitchen (KOT) Printer</h2>
              <p className="text-xs font-bold text-slate-400">Prints kitchen order tickets when firing or sending items</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-black text-slate-600">Use Separate KOT Printer</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={kotEnabled}
                onChange={(e) => handleToggleKotEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
            </label>
          </div>
        </div>

        {!kotEnabled ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-500 flex items-center gap-2.5">
            <HelpCircle className="h-4 w-4 text-slate-400 shrink-0" />
            <span>
              Separate KOT printer is currently disabled. Kitchen orders will automatically print on your <strong>Main Receipt Printer</strong>, or can be managed digitally on the Kitchen Display System (KDS).
            </span>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-slate-500 uppercase tracking-wider">Kitchen Printer Status</p>
              {savedKot?.address ? (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 border border-amber-200">
                    <Check className="h-3.5 w-3.5 text-amber-600" />
                    <span>{savedKot.name}</span>
                    <span className="text-[10px] text-amber-600 font-bold">({savedKot.paperWidth || 58}mm)</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleClearKotPrinter}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700 underline cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  No KOT printer configured
                </span>
              )}
            </div>

            <BluetoothPrinterControls
              devices={btDevices}
              selectedAddress={kotAddress}
              onSelectAddress={setKotAddress}
              paperWidth={kotPaperWidth}
              onChangePaperWidth={setKotPaperWidth}
              onSave={handleSaveKotPrinter}
              onTest={handleTestKotPrint}
              testing={testingKot}
              accent="amber"
              deviceLabel="Select Kitchen Bluetooth Device"
              placeholder="— Select Kitchen Printer —"
              saveLabel="Save KOT Printer"
              testLabel="Test KOT Print"
              testingLabel="Printing KOT..."
            />
          </div>
        )}
      </div>

      {showBranding && <ReceiptBrandingCard restaurantName={restaurantName} variant="capacitor" />}
    </div>
  );
};
