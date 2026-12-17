import React, { useRef, useState } from 'react';
import { Utensils } from 'lucide-react';
import { getMenuIcon } from '../../../components/shared/menuIcons';
import { ImagePlus, Plus, Save, Tag, Trash, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { IconPicker } from '../../../components/shared/IconPicker';
import CustomSelect from '../../../components/shared/CustomSelect';
import { resolveMediaUrl } from '../../../services/mediaUrl';
import { uploadMenuImage } from '../../../services/menuImageUpload';
import { Category, Product, ProductVariant } from '../../../store/useMenuStore';
import { inputCls, labelCls } from './menuPresets';

export interface ProductFormProps {
  initial?: Partial<Product>;
  categories: Category[];
  products: Product[];
  onSave: (data: Omit<Product, 'id' | 'isAvailable'>) => void;
  onClose: () => void;
  title: string;
}

export const ProductForm: React.FC<ProductFormProps> = ({ initial, categories, onSave, onClose, title }) => {
  const [form, setForm] = useState<Partial<Product>>({
    name: '', price: 0, category: categories[0]?.name || '', isAvailable: true,
    prepTime: 5, gstRate: 5, imageEmoji: '', iconName: 'UtensilsCrossed', description: '', imageUrl: '', isCombo: false, comboItems: [], variants: [], ...initial
  });

  const [showIconPicker, setShowIconPicker] = useState(false);
  const nonAll = categories.filter(c => c.name !== 'All').sort((a, b) => a.sortOrder - b.sortOrder);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleAddVariant = () => {
    const newVariant: ProductVariant = {
      id: `var-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: '',
      price: form.price || 0,
    };
    setForm(current => ({
      ...current,
      variants: [...(current.variants || []), newVariant],
    }));
  };

  const handleUpdateVariant = (index: number, field: 'name' | 'price', value: any) => {
    setForm(current => {
      const updated = [...(current.variants || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...current, variants: updated };
    });
  };

  const handleRemoveVariant = (index: number) => {
    setForm(current => ({
      ...current,
      variants: (current.variants || []).filter((_, i) => i !== index),
    }));
  };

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
    if (!form.name) return;
    const cleanVariants = (form.variants || []).filter(v => v.name.trim() !== '');
    let finalPrice = form.price || 0;
    if (cleanVariants.length > 0 && (!finalPrice || finalPrice <= 0)) {
      finalPrice = cleanVariants[0].price;
    }
    if (finalPrice <= 0 && cleanVariants.length === 0) {
      alert('Please enter a valid price or add at least one variant with a price.');
      return;
    }
    onSave({
      ...form,
      price: finalPrice,
      variants: cleanVariants.length > 0 ? cleanVariants : undefined,
    } as Omit<Product, 'id' | 'isAvailable'>);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white/90 backdrop-blur-2xl w-full max-w-lg rounded-[32px] border border-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-200/60 sticky top-0 bg-white/80 backdrop-blur-xl z-10">
          <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
            <div className="p-2 bg-emerald-100 rounded-xl"><UtensilsCrossed className="h-5 w-5 text-emerald-600" /></div> {title}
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
                {form.iconName ? React.createElement(getMenuIcon(form.iconName, Utensils), { className: 'w-6 h-6 text-slate-600' }) : (form.imageEmoji || '🍽️')}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-black text-base text-slate-800 leading-tight">{form.name || 'Product Preview'}</span>
              <span className="text-sm font-bold text-emerald-600">
                {form.variants && form.variants.length > 0
                  ? `From ₹${Math.min(...form.variants.map(v => v.price || 0))} (${form.variants.length} variant${form.variants.length > 1 ? 's' : ''})`
                  : `₹${form.price || 0}`}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-24">
              <label className={labelCls}>Icon</label>
              <button
                type="button"
                onClick={() => setShowIconPicker(true)}
                className="w-full h-[46px] flex items-center justify-center bg-white/60 border border-slate-200/80 rounded-2xl hover:bg-white shadow-sm transition-colors text-slate-600"
              >
                {form.iconName ? React.createElement(getMenuIcon(form.iconName, Utensils), { className: 'w-6 h-6' }) : (form.imageEmoji || '🍽️')}
              </button>
            </div>
            <div className="flex-1">
              <label className={labelCls}>Product Name *</label>
              <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className={inputCls} placeholder="e.g. Garlic Bread" />
            </div>
          </div>

          <div>
            <label className={labelCls}>Product Photo (optional)</label>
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
                className="w-full py-6 border-2 border-dashed border-slate-300 rounded-[20px] flex flex-col items-center gap-2 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all cursor-pointer group bg-white/40">
                {uploading ? (
                  <span className="text-sm font-bold text-slate-400 animate-pulse">Compressing...</span>
                ) : (
                  <>
                    <ImagePlus className="h-8 w-8 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                    <span className="text-sm font-bold text-slate-500 group-hover:text-emerald-600">Click to upload photo</span>
                    <span className="text-[11px] font-medium text-slate-400">JPG, PNG — auto-resized to 200×200</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div>
            <label className={labelCls}>Description (optional)</label>
            <input type="text" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })}
              className={inputCls} placeholder="Short description for menu display" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Price (₹) {form.variants && form.variants.length > 0 ? '(Default)' : '*'}</label>
              <input type="number" required={!form.variants || form.variants.length === 0} min="0" value={form.price === 0 ? '' : form.price}
                onChange={e => setForm({ ...form, price: e.target.value === '' ? 0 : Number(e.target.value) })}
                className={`${inputCls} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`} placeholder="150" />
            </div>
            <div>
              <label className={labelCls}>GST %</label>
              <input type="number" min="0" max="28" value={form.gstRate === 0 ? '' : (form.gstRate ?? 5)}
                onChange={e => setForm({ ...form, gstRate: e.target.value === '' ? 0 : Number(e.target.value) })}
                className={`${inputCls} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`} placeholder="5" />
            </div>
            <div>
              <label className={labelCls}>Prep (min)</label>
              <input type="number" min="0" value={form.prepTime === 0 ? '' : form.prepTime}
                onChange={e => setForm({ ...form, prepTime: e.target.value === '' ? 0 : Number(e.target.value) })}
                className={`${inputCls} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`} placeholder="5" />
            </div>
          </div>

          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-emerald-600" />
                  Product Variants & Pricing (Optional)
                </h4>
                <p className="text-[11px] font-semibold text-slate-400">
                  Add sizes or portion options with individual prices (e.g. Half / Full, Small / Large).
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Variant
              </button>
            </div>

            {form.variants && form.variants.length > 0 ? (
              <div className="space-y-2 pt-1">
                {form.variants.map((v, index) => (
                  <div key={v.id || index} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-sm animate-in fade-in duration-200">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Variant Name (e.g. Full, Half, 500ml)"
                        value={v.name}
                        onChange={(e) => handleUpdateVariant(index, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                    <div className="w-32 flex items-center gap-1">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="Price"
                        value={v.price === 0 ? '' : v.price}
                        onChange={(e) => handleUpdateVariant(index, 'price', e.target.value === '' ? 0 : Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-black text-emerald-600 focus:outline-none focus:border-emerald-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Remove Variant"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-2 text-slate-400 text-xs font-medium">
                No variants added. This item will use the single base price above.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category *</label>
              <CustomSelect
                value={form.category || (nonAll[0]?.name ?? '')}
                onChange={val => setForm({ ...form, category: val as string })}
                options={nonAll.map(cat => ({ value: cat.name, label: `${cat.emoji} ${cat.name}` }))}
              />
            </div>
          </div>
          <div className="pt-6 mt-2 flex gap-3 border-t border-slate-200/60">
            <button type="button" onClick={onClose}
              className="flex-1 py-3.5 bg-white hover:bg-slate-50 text-slate-600 font-black text-sm rounded-2xl border border-slate-200 transition-colors cursor-pointer shadow-sm">
              Cancel
            </button>
            <button type="submit" disabled={uploading}
              className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-900 text-[#b5ef85] font-black text-sm rounded-2xl shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2">
              <Save className="h-4 w-4" /> Save Item
            </button>
          </div>
        </form>

        {showIconPicker && (
          <IconPicker
            onClose={() => setShowIconPicker(false)}
            onSelect={(iconName) => {
              setForm({ ...form, iconName, imageEmoji: '' });
              setShowIconPicker(false);
            }}
          />
        )}
      </div>
    </div>
  );
};
