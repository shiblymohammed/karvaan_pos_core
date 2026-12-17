import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { authorizedFetch } from '../../../services/authFetch';
import { getServerUrl, probeServer, setServerUrl } from '../../../services/serverConfig';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { Button, Input, SettingsHeader, SettingsRow, SettingsSection, Switch } from './SettingsPrimitives';

export const NetworkSyncTab: React.FC = () => {
  const store = useSettingsStore();
  const [networkUrl, setNetworkUrl] = useState(getServerUrl());
  const [networkStatus, setNetworkStatus] = useState<'idle' | 'probing' | 'ok' | 'fail'>('idle');
  const [networkLatency, setNetworkLatency] = useState(0);
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const handleNetworkTest = async () => {
    setNetworkStatus('probing');
    const result = await probeServer(networkUrl);
    setNetworkLatency(result.latencyMs);
    setNetworkStatus(result.ok ? 'ok' : 'fail');
  };

  const handleNetworkSave = () => {
    setServerUrl(networkUrl);
    setNetworkStatus('idle');
    alert('Server URL saved. Reload the page to reconnect the WebSocket.');
  };

  const handleManualSync = async () => {
    setIsManualSyncing(true);
    setSyncMessage('Syncing with Cloud...');
    try {
      const response = await authorizedFetch('/sync/trigger', { method: 'POST' });
      const data = await response.json();
      if (data.status === 'success') {
        setSyncMessage('Sync Successful');
      } else if (data.status === 'already_running') {
        setSyncMessage('Sync already in progress');
      } else {
        setSyncMessage(`Error: ${data.message}`);
      }
    } catch {
      setSyncMessage('Connection failed');
    } finally {
      setIsManualSyncing(false);
      setTimeout(() => setSyncMessage(''), 5000);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="Network & Sync" description="Configure server connections and cloud synchronization." />
      <SettingsSection>
        <SettingsRow label="Receipt business name" control={<Input value={store.receiptName || ''} onChange={event => useSettingsStore.setState({ receiptName: event.target.value })} />} />
        <SettingsRow label="Receipt address" control={<Input value={store.receiptAddress || ''} onChange={event => useSettingsStore.setState({ receiptAddress: event.target.value })} />} />
        <SettingsRow label="GST registration number" description="Printed only when configured." control={<Input value={store.receiptGstin || ''} onChange={event => useSettingsStore.setState({ receiptGstin: event.target.value })} />} />
      </SettingsSection>

      <SettingsSection>
        <SettingsRow
          label="Server Connection"
          stackOnMobile
          description="The local network address of the master server."
          control={
            <div className="flex gap-2 w-full max-w-sm">
              <Input type="url" value={networkUrl} onChange={e => { setNetworkUrl(e.target.value); setNetworkStatus('idle'); }} placeholder="http://192.168.1.100:3001" className="flex-1" />
              <Button variant="secondary" onClick={handleNetworkTest}>Test</Button>
            </div>
          }
        />
        {(networkStatus === 'ok' || networkStatus === 'fail') && (
          <SettingsRow
            label="Connection Status"
            stackOnMobile
            control={
              <div className="flex items-center gap-3 w-full justify-end">
                {networkStatus === 'ok' && <span className="text-[13px] font-medium text-emerald-600">Connected ({networkLatency}ms)</span>}
                {networkStatus === 'fail' && <span className="text-[13px] font-medium text-rose-600">Cannot reach server</span>}
                <Button onClick={handleNetworkSave} disabled={networkStatus !== 'ok' && !networkUrl.includes('localhost')}>Save Network</Button>
              </div>
            }
          />
        )}
        <SettingsRow
          label="Connect New Devices"
          stackOnMobile
          description="Scan this QR code with a tablet or phone to instantly connect it to the network."
          control={
            <div className="flex justify-end w-full">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(networkUrl)}`} alt="Network QR" className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl border border-slate-200 shadow-sm" />
            </div>
          }
        />
      </SettingsSection>

      <SettingsSection>
        <SettingsRow
          label="Enable Cloud Sync"
          description="Automatically push sales and sync menus with the central Master Cloud Node."
          control={
            <Switch
              checked={store.cloudSyncEnabled}
              onChange={() => store.setCloudSyncEnabled(!store.cloudSyncEnabled)}
            />
          }
        />
        <SettingsRow
          label="Manual Cloud Sync"
          stackOnMobile
          description="Force a manual sync with the cloud database immediately."
          control={
            <div className="flex items-center gap-4 w-full justify-end">
              {syncMessage && <span className="text-[13px] text-slate-500">{syncMessage}</span>}
              <Button variant="secondary" onClick={handleManualSync} disabled={isManualSyncing}>
                <RefreshCw className={`w-4 h-4 ${isManualSyncing ? 'animate-spin' : ''}`} /> Sync Now
              </Button>
            </div>
          }
        />
      </SettingsSection>
    </div>
  );
};
