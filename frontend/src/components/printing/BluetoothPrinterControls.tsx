import React from 'react';
import { Check, ChevronDown, Loader2, Printer } from 'lucide-react';
import { BluetoothDevice } from '../../services/bluetoothPrinter';

interface BluetoothPrinterControlsProps {
  devices: BluetoothDevice[];
  selectedAddress: string;
  onSelectAddress: (address: string) => void;
  paperWidth: 58 | 80;
  onChangePaperWidth: (width: 58 | 80) => void;
  onSave: () => void;
  onTest: () => void;
  testing: boolean;
  accent?: 'emerald' | 'amber';
  deviceLabel: string;
  placeholder: string;
  saveLabel: string;
  testLabel: string;
  testingLabel: string;
}

export const BluetoothPrinterControls: React.FC<BluetoothPrinterControlsProps> = ({
  devices,
  selectedAddress,
  onSelectAddress,
  paperWidth,
  onChangePaperWidth,
  onSave,
  onTest,
  testing,
  accent = 'emerald',
  deviceLabel,
  placeholder,
  saveLabel,
  testLabel,
  testingLabel,
}) => {
  const isAmber = accent === 'amber';
  const focusRing = isAmber ? 'focus:ring-amber-500' : 'focus:ring-emerald-500';
  const activeWidthClass = isAmber ? 'bg-amber-500 text-white shadow-md' : 'bg-emerald-600 text-white shadow-md';
  const saveBtnClass = isAmber
    ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700'
    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700';
  const iconColor = isAmber ? 'text-amber-600' : 'text-emerald-600';

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">
            {deviceLabel}
          </label>
          <div className="relative">
            <select
              value={selectedAddress}
              onChange={(e) => onSelectAddress(e.target.value)}
              className={`w-full appearance-none pl-3.5 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 text-sm font-bold focus:outline-none focus:ring-2 ${focusRing} cursor-pointer shadow-sm`}
            >
              <option value="">{placeholder}</option>
              {devices.map((d) => (
                <option key={d.address} value={d.address}>
                  {d.name} ({d.address})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">
            Thermal Paper Width
          </label>
          <div className="flex gap-2 h-[46px] items-center">
            {([58, 80] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChangePaperWidth(w)}
                className={`flex-1 h-full rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  paperWidth === w
                    ? activeWidthClass
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {w === 58 ? '58mm (2-inch roll)' : '80mm (3-inch roll)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-2 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={!selectedAddress}
          className={`px-5 py-2.5 ${saveBtnClass} text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40`}
        >
          <Check className="h-4 w-4" /> {saveLabel}
        </button>
        <button
          type="button"
          onClick={onTest}
          disabled={!selectedAddress || testing}
          className="px-5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 font-black text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40"
        >
          {testing ? (
            <Loader2 className={`h-4 w-4 animate-spin ${iconColor}`} />
          ) : (
            <Printer className={`h-4 w-4 ${iconColor}`} />
          )}
          <span>{testing ? testingLabel : testLabel}</span>
        </button>
      </div>
    </>
  );
};
