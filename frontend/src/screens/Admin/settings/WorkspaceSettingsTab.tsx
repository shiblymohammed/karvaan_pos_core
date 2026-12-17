import React, { useState } from 'react';
import { AndroidAppDownload } from '../../../components/system/AndroidAppDownload';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { canEditConfig } from '../../../services/configSnapshot';
import { Button, Input, Select, SettingsHeader, SettingsRow, SettingsSection } from './SettingsPrimitives';

export const WorkspaceSettingsTab: React.FC = () => {
  const store = useSettingsStore();

  const [localOrderPrefix, setLocalOrderPrefix] = useState(store.orderPrefix);
  const [localPosMenuLayout, setLocalPosMenuLayout] = useState(store.posMenuLayout);
  const [localParcelCharge, setLocalParcelCharge] = useState(store.parcelChargeAmount || 0);
  const [localTimeFormat, setLocalTimeFormat] = useState<'12h' | '24h'>(store.timeFormat || '12h');
  const [localDateFormat, setLocalDateFormat] = useState<'AUTO' | 'MANUAL'>(store.dateFormat || 'AUTO');
  const [localOperatingMode, setLocalOperatingMode] = useState<'FINE_DINING' | 'QSR' | 'CLOUD_KITCHEN'>(
    store.operatingMode || 'FINE_DINING',
  );

  const handleSave = () => {
    if (!canEditConfig(useSettingsStore.getState().serverRevision)) return;
    store.setPosMenuLayout(localPosMenuLayout);
    store.setOrderPrefix(localOrderPrefix);
    store.setParcelChargeAmount(localParcelCharge);
    store.setTimeFormat(localTimeFormat);
    store.setDateFormat(localDateFormat);
    store.setOperatingMode(localOperatingMode);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="Workspace" description="General configuration for the point of sale." />
      <div className="mb-5 max-w-lg">
        <AndroidAppDownload />
      </div>
      <SettingsSection>
        <SettingsRow
          label="POS menu layout"
          stackOnMobile
          description="Show category tiles first, then list the items when a category is selected."
          control={
            <Select
              aria-label="POS menu layout"
              value={localPosMenuLayout}
              onChange={(event) => setLocalPosMenuLayout(event.target.value as 'GRID' | 'CATEGORY_LIST')}
              className="w-full sm:max-w-[260px]"
            >
              <option value="GRID">Item grid</option>
              <option value="CATEGORY_LIST">Category tiles → Item list</option>
            </Select>
          }
        />
        <SettingsRow
          label="Operating Model (Pipeline)"
          stackOnMobile
          description="Changes POS workflows. Fine Dining (Tables), QSR (Counter/Tokens), Cloud Kitchen (Delivery/Dispatch)."
          control={
            <Select
              value={localOperatingMode}
              onChange={(e) => setLocalOperatingMode(e.target.value as 'FINE_DINING' | 'QSR' | 'CLOUD_KITCHEN')}
              className="w-full sm:max-w-[200px]"
            >
              <option value="FINE_DINING">Full Service (Tables)</option>
              <option value="QSR">QSR / Fast Food</option>
              <option value="CLOUD_KITCHEN">Cloud Kitchen (Delivery)</option>
            </Select>
          }
        />
        <SettingsRow
          label="Order Number Prefix"
          stackOnMobile
          description="A short prefix prepended to every new order (e.g. KOT-1234)."
          control={
            <Input
              type="text"
              value={localOrderPrefix}
              onChange={(e) => setLocalOrderPrefix(e.target.value.toUpperCase())}
              placeholder="KOT"
              className="w-full sm:max-w-[150px]"
            />
          }
        />
        <SettingsRow
          label="Parcel/Packaging Charge (₹)"
          stackOnMobile
          description="Auto-applied fixed charge for takeaway/parcel orders."
          control={
            <Input
              type="number"
              min="0"
              value={localParcelCharge}
              onChange={(e) => setLocalParcelCharge(Number(e.target.value))}
              className="w-full sm:max-w-[150px]"
            />
          }
        />
        <SettingsRow
          label="Time Format"
          stackOnMobile
          description="Display time in 12-hour (AM/PM) or 24-hour military format."
          control={
            <Select
              value={localTimeFormat}
              onChange={(e) => setLocalTimeFormat(e.target.value as '12h' | '24h')}
              className="w-full sm:max-w-[150px]"
            >
              <option value="12h">12-Hour (AM/PM)</option>
              <option value="24h">24-Hour</option>
            </Select>
          }
        />
        <SettingsRow
          label="Date Format Settings"
          stackOnMobile
          description="Auto shows relative dates (e.g. 'Today'). Manual shows exact dates."
          control={
            <Select
              value={localDateFormat}
              onChange={(e) => setLocalDateFormat(e.target.value as 'AUTO' | 'MANUAL')}
              className="w-full sm:max-w-[150px]"
            >
              <option value="AUTO">Auto (Relative)</option>
              <option value="MANUAL">Manual (Exact)</option>
            </Select>
          }
        />
      </SettingsSection>
      <div className="flex justify-end mt-6">
        <Button onClick={handleSave}>Save changes</Button>
      </div>
    </div>
  );
};
