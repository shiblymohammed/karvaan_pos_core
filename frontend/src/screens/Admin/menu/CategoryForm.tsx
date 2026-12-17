import React, { useRef, useState } from 'react';
import { getMenuIcon } from '../../../components/shared/menuIcons';
import { ImagePlus, Save, Tag, Trash, X } from 'lucide-react';
import { resolveMediaUrl } from '../../../services/mediaUrl';
import { uploadMenuImage } from '../../../services/menuImageUpload';
import { Category } from '../../../store/useMenuStore';
import { inputCls, labelCls } from './menuPresets';

export interface CategoryFormProps {
  initial?: Partial<Category>;
  onSave: (data: Omit<Category, 'id' | 'sortOrder'>) => void;
  onClose: () => void;
  title: string;
}

export const CategoryForm: React.FC<CategoryFormProps> = ({ initial, onSave, onClose, title }) => {
  const [form, setForm] = useState<Partial<Category>>({ name: '', emoji: '', iconName: 'Tag', imageUrl: '', ...initial });
  const [, setShowIconPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const imageUrl = await uploadMenuImage(file);
      setForm(current => ({ ...current, imageUrl }));
    } catch (err) {
      console.error('Image upload failed', err);
      alert(err instanceof Error ? err.message : 'Failed to upload image. Please try again.');
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.name.trim()) return;
    onSave({ name: form.name.trim(), emoji: form.emoji, iconName: form.iconName, imageUrl: form.imageUrl });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white/90 backdrop-blur-2xl w-full max-w-md rounded-[32px] border border-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-200/60 sticky top-0 bg-white/80 backdrop-blur-xl z-10">
          <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
            <div className="p-2 bg-purple-100 rounded-xl"><Tag className="h-5 w-5 text-purple-600" /></div> {title}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer p-2 rounded-xl hover:bg-slate-100 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center gap-4 px-5 py-4 rounded-[20px] border border-slate-200/60 bg-white/50 shadow-sm">
            {form.imageUrl ? (
              <img src={resolveMediaUrl(form.imageUrl)} alt="Preview" className="w-12 h-12 rounded-[14px] object-cover shadow-md" />
            ) : (
              <div className="w-12 h-12 flex items-center justify-center text-2xl bg-white rounded-[14px] shadow-sm border border-slate-100">
                {form.iconName ? React.createElement(getMenuIcon(form.iconName, Tag), { className: 'w-6 h-6 text-slate-600' }) : (form.emoji || '🍽️')}
              </div>
            )}
            <span className="font-black text-base text-slate-800">{form.name || 'Category Preview'}</span>
          </div>

          <div className="flex gap-4">
            <div className="w-24">
              <label className={labelCls}>Icon</label>
              <button
                type="button"
                onClick={() => setShowIconPicker(true)}
                className="w-full h-[46px] flex items-center justify-center bg-white/60 border border-slate-200/80 rounded-2xl hover:bg-white shadow-sm transition-colors text-slate-600"
              >
                {form.iconName ? React.createElement(getMenuIcon(form.iconName, Tag), { className: 'w-6 h-6' }) : (form.emoji || '🍽️')}
              </button>
            </div>
            <div className="flex-1">
              <label className={labelCls}>Category Name *</label>
              <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className={inputCls} placeholder="e.g. Soups & Starters" />
            </div>
          </div>

          <div>
            <label className={labelCls}>Category Photo (optional)</label>
            <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} className="hidden" />
            {form.imageUrl ? (
              <div className="flex items-center gap-4 bg-white/40 p-4 rounded-2xl border border-slate-200/60">
                <img src={resolveMediaUrl(form.imageUrl)} alt="Preview" className="w-16 h-16 rounded-[14px] object-cover shadow-sm" />
                <div className="flex flex-col gap-2">
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-black uppercase tracking-wider text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer w-fit">Change Image</button>
                  <button type="button" onClick={() => setForm({ ...form, imageUrl: '' })}
                    className="text-[11px] font-black uppercase tracking-wider text-rose-500 hover:text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer w-fit">
                    <Trash className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 border-2 border-dashed border-slate-300 rounded-[20px] flex flex-col items-center gap-2 hover:border-purple-400 hover:bg-purple-50/50 transition-all cursor-pointer group bg-white/40">
                {uploading ? (
                  <span className="text-sm font-bold text-slate-400 animate-pulse">Compressing...</span>
                ) : (
                  <>
                    <ImagePlus className="h-8 w-8 text-slate-300 group-hover:text-purple-500 transition-colors" />
                    <span className="text-sm font-bold text-slate-500 group-hover:text-purple-600">Click to upload photo</span>
                    <span className="text-[11px] font-medium text-slate-400">JPG, PNG — auto-resized to 200×200</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="pt-6 mt-2 flex gap-3 border-t border-slate-200/60">
            <button type="button" onClick={onClose}
              className="flex-1 py-3.5 bg-white hover:bg-slate-50 text-slate-600 font-black text-sm rounded-2xl border border-slate-200 transition-colors cursor-pointer shadow-sm">
              Cancel
            </button>
            <button type="submit" disabled={uploading}
              className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-900 text-[#b5ef85] font-black text-sm rounded-2xl shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2">
              <Save className="h-4 w-4" /> Save Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
