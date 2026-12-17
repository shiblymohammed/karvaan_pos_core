import React, { useRef, useState } from 'react';
import { Trash, UploadCloud } from 'lucide-react';
import { authorizedFetch } from '../../../services/authFetch';
import { resolveMediaUrl } from '../../../services/mediaUrl';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { canEditConfig } from '../../../services/configSnapshot';
import { Button, Input, SettingsHeader, SettingsRow, SettingsSection } from './SettingsPrimitives';

export const TvMediaTab: React.FC = () => {
  const store = useSettingsStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [localTvPromoInterval, setLocalTvPromoInterval] = useState(store.orderTvPromoInterval);
  const [localTvPromoText, setLocalTvPromoText] = useState(store.orderTvPromoText);
  const [localTvPromoQrUrl, setLocalTvPromoQrUrl] = useState(store.orderTvPromoQrUrl);
  const [localTvPromoBgColor, setLocalTvPromoBgColor] = useState(store.orderTvPromoBgColor);
  const localTvPromoMedia = store.orderTvPromoMedia;

  const handleSave = () => {
    if (!canEditConfig(useSettingsStore.getState().serverRevision)) return;
    store.setOrderTvPromoInterval(localTvPromoInterval);
    store.setOrderTvPromoText(localTvPromoText);
    store.setOrderTvPromoQrUrl(localTvPromoQrUrl);
    store.setOrderTvPromoBgColor(localTvPromoBgColor);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        const response = await authorizedFetch('/upload', { method: 'POST', body: formData });
        if (!response.ok) throw new Error(await response.text());
        const data = await response.json();
        store.addOrderTvPromoMedia({
          id: `media-${Date.now()}-${i}`,
          type: file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE',
          url: resolveMediaUrl(data.url)!,
        });
      }
    } catch (error: any) {
      alert('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <SettingsHeader title="Promo Media" description="Manage text, QR codes, and media playlists for the Split Promo layout." />
      <SettingsSection>
        <SettingsRow
          label="Overlay Message"
          stackOnMobile
          description="Promotional text shown over the media."
          control={
            <Input
              type="text"
              value={localTvPromoText}
              onChange={(e) => setLocalTvPromoText(e.target.value)}
              placeholder="e.g. Happy Hour Starts at 5 PM!"
              className="w-full sm:max-w-sm"
            />
          }
        />
        <SettingsRow
          label="QR Code URL"
          stackOnMobile
          description="URL embedded in the on-screen QR code."
          control={
            <Input
              type="url"
              value={localTvPromoQrUrl}
              onChange={(e) => setLocalTvPromoQrUrl(e.target.value)}
              placeholder="https://karvaan.app/menu"
              className="w-full sm:max-w-sm"
            />
          }
        />
        <SettingsRow
          label="Background Fallback"
          control={
            <input
              type="color"
              value={localTvPromoBgColor || '#000000'}
              onChange={(e) => setLocalTvPromoBgColor(e.target.value)}
              className="w-10 h-10 rounded-xl cursor-pointer border border-white/40 p-1 bg-white/50 shadow-sm"
            />
          }
        />
        <SettingsRow
          label="Playlist Delay (Seconds)"
          stackOnMobile
          description="How long each media item shows before rotating."
          control={
            <Input
              type="number"
              min="2"
              max="60"
              value={localTvPromoInterval === 0 ? '' : localTvPromoInterval}
              onChange={(e) => setLocalTvPromoInterval(e.target.value === '' ? 0 : parseInt(e.target.value))}
              className="w-full sm:w-24 sm:text-center"
            />
          }
        />
        <SettingsRow
          label="Media Playlist"
          stackOnMobile
          description="Images and videos shown in the promo section."
          control={
            <div className="w-full flex flex-col gap-4">
              <input type="file" multiple ref={fileInputRef} onChange={handleFileUpload} accept="image/*,video/*" className="hidden" />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                {isUploading ? 'Uploading...' : <><UploadCloud className="w-4 h-4" /> Upload Files</>}
              </Button>
            </div>
          }
          border={localTvPromoMedia.length > 0}
        />
        {localTvPromoMedia.length > 0 && (
          <div className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {localTvPromoMedia.map((media) => (
                <div key={media.id} className="relative group aspect-video bg-slate-100 rounded-[8px] border border-slate-200 overflow-hidden shadow-sm">
                  {media.type === 'IMAGE' ? (
                    <img src={media.url} alt="Promo" className="w-full h-full object-cover" />
                  ) : (
                    <video src={media.url} className="w-full h-full object-cover" muted />
                  )}
                  <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="danger" onClick={() => store.removeOrderTvPromoMedia(media.id)} className="!px-3 !py-2">
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SettingsSection>
      <div className="flex justify-end mt-6">
        <Button onClick={handleSave}>Save changes</Button>
      </div>
    </div>
  );
};
