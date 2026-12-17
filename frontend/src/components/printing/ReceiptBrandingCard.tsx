import React, { useEffect, useState } from 'react';
import { Store, Save } from 'lucide-react';
import { canEditConfig } from '../../services/configSnapshot';
import { useSettingsStore } from '../../store/useSettingsStore';
import { toast } from '../../store/useToastStore';
import { ReceiptLogoUploader } from './ReceiptLogoUploader';

interface ReceiptBrandingCardProps {
  restaurantName: string;
  variant?: 'default' | 'capacitor';
}

export const ReceiptBrandingCard: React.FC<ReceiptBrandingCardProps> = ({
  restaurantName,
  variant = 'default',
}) => {
  const {
    receiptName = '',
    receiptAddress = '',
    receiptGstin = '',
    receiptLogo = '',
    receiptFooterNote = '',
  } = useSettingsStore();

  const [name, setName] = useState(receiptName || restaurantName || '');
  const [address, setAddress] = useState(receiptAddress || '');
  const [gstin, setGstin] = useState(receiptGstin || '');
  const [logo, setLogo] = useState<string | undefined>(receiptLogo);
  const [footerNote, setFooterNote] = useState(receiptFooterNote || 'Thank you! Visit again.');

  useEffect(() => {
    if (receiptName) setName(receiptName);
    if (receiptAddress) setAddress(receiptAddress);
    if (receiptGstin) setGstin(receiptGstin);
  }, [receiptName, receiptAddress, receiptGstin]);

  useEffect(() => {
    setLogo(receiptLogo);
  }, [receiptLogo]);

  useEffect(() => {
    setFooterNote(receiptFooterNote);
  }, [receiptFooterNote]);

  const saveBranding = () => {
    if (!canEditConfig(useSettingsStore.getState().serverRevision)) return;
    useSettingsStore.setState({
      receiptName: name.trim(),
      receiptAddress: address.trim(),
      receiptGstin: gstin.trim(),
      receiptLogo: logo || '',
      receiptFooterNote: footerNote,
    });
    toast.success(
      'Receipt header saved! Receipts will now print with "' + (name.trim() || 'your restaurant name') + '"',
    );
  };

  const isCap = variant === 'capacitor';
  const inputClass = isCap
    ? 'w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500'
    : 'w-full bg-pos-bg border border-pos-border rounded-xl px-3.5 py-2.5 text-sm font-bold text-pos-text focus:outline-none focus:ring-2 focus:ring-pos-accent';

  return (
    <div
      className={
        isCap
          ? 'bg-white rounded-3xl border-2 border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-4'
          : 'bg-pos-card rounded-2xl border border-pos-border p-5 space-y-4 shadow-sm'
      }
    >
      <div className={`flex items-center gap-3 ${isCap ? 'pb-3 border-b border-slate-100' : ''}`}>
        <div
          className={
            isCap
              ? 'w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200'
              : 'w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/20'
          }
        >
          <Store className="h-5 w-5" />
        </div>
        <div>
          <h3 className={isCap ? 'text-base sm:text-lg font-black text-slate-900' : 'text-base font-black text-pos-text'}>
            Receipt Header & Business Info
          </h3>
          <p className={isCap ? 'text-xs font-bold text-slate-400' : 'text-xs font-bold text-pos-text-muted'}>
            Printed at the very top of thermal customer receipts
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <ReceiptLogoUploader logo={logo} onChange={(newLogo) => setLogo(newLogo || undefined)} />
        <div>
          <label className="block text-xs font-black text-pos-text-muted uppercase mb-1">
            Restaurant / Business Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. My Restaurant & Cafe"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black text-pos-text-muted uppercase mb-1">
              Address / Tagline
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 123 Main Street, City"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-black text-pos-text-muted uppercase mb-1">
              GSTIN / Phone / Tax ID
            </label>
            <input
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              placeholder="e.g. GSTIN: 32AAAAA0000A1Z5 | Ph: 9876543210"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-pos-text-muted uppercase mb-1">
            Receipt Footer Note / Tagline
          </label>
          <input
            type="text"
            value={footerNote}
            onChange={(e) => setFooterNote(e.target.value)}
            placeholder="e.g. Thank you for dining with us! Follow us @karvaan"
            className={inputClass}
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={saveBranding}
            className={
              isCap
                ? 'px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer'
                : 'px-4 py-2 bg-gradient-to-r from-pos-accent to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer'
            }
          >
            <Save className="h-4 w-4" /> Save Receipt Header
          </button>
        </div>
      </div>
    </div>
  );
};
