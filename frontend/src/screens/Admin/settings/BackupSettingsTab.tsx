import React, { useEffect, useState } from 'react';
import { authorizedFetch } from '../../../services/authFetch';
import { Button, Input, SettingsHeader, SettingsRow, SettingsSection, Switch } from './SettingsPrimitives';

export const BackupSettingsTab: React.FC = () => {
  const [backupEnabled, setBackupEnabled] = useState(true);
  const [backupTime, setBackupTime] = useState('03:00');
  const [backupLocation, setBackupLocation] = useState('../../backups');
  const [isBackupSaving, setIsBackupSaving] = useState(false);
  const [backupSaveMsg, setBackupSaveMsg] = useState('');

  useEffect(() => {
    authorizedFetch('/backup/settings')
      .then(res => res.json())
      .then(data => {
        if (data) {
          setBackupEnabled(data.enabled ?? true);
          setBackupTime(data.time ?? '03:00');
          setBackupLocation(data.location ?? '../../backups');
        }
      })
      .catch(console.error);
  }, []);

  const applyBackupSettings = async () => {
    setIsBackupSaving(true);
    try {
      const response = await authorizedFetch('/backup/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: backupEnabled, time: backupTime, location: backupLocation })
      });
      setBackupSaveMsg(response.ok ? 'Backup settings saved successfully!' : 'Failed to save settings.');
    } catch {
      setBackupSaveMsg('Error saving settings.');
    }
    setIsBackupSaving(false);
    setTimeout(() => setBackupSaveMsg(''), 5000);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="Automated Backup" description="Configure scheduled database backups." />
      <SettingsSection>
        <SettingsRow
          label="Enable Automated Backup"
          description="Runs a daily backup of your data."
          control={<Switch checked={backupEnabled} onChange={() => setBackupEnabled(!backupEnabled)} />}
        />
        {backupEnabled && (
          <>
            <SettingsRow
              label="Backup Time"
              stackOnMobile
              description="Time of day when the automated backup runs."
              control={<Input type="time" value={backupTime} onChange={e => setBackupTime(e.target.value)} className="w-full sm:max-w-[150px]" />}
            />
            <SettingsRow
              label="Backup Location"
              stackOnMobile
              description="Path to store backup files (relative to backend folder or absolute path)."
              control={<Input type="text" value={backupLocation} onChange={e => setBackupLocation(e.target.value)} placeholder="../../backups" className="w-full sm:max-w-sm" />}
            />
          </>
        )}
      </SettingsSection>
      <div className="flex justify-end mt-6 items-center gap-3">
        {backupSaveMsg && <span className="text-sm font-bold text-emerald-600">{backupSaveMsg}</span>}
        <Button onClick={applyBackupSettings} disabled={isBackupSaving}>
          {isBackupSaving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
};
