import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, FileVideo, Image as ImageIcon, Tag, DollarSign, AlignLeft, CheckCircle, Edit, Scale } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { ProductCategory, Product } from '../types';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productData: any) => Promise<void>;
  productToEdit?: Product | null;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onSubmit, productToEdit }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('DZD');
  const [category, setCategory] = useState<ProductCategory>('electronics');
  const [description, setDescription] = useState('');
  const [media, setMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [stockQuantity, setStockQuantity] = useState(1);
  const [weight, setWeight] = useState(''); // New State for Weight
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pre-fill form if editing
  useEffect(() => {
    if (isOpen && productToEdit) {
      setName(productToEdit.name);
      setPrice(productToEdit.price.toString());
      setCurrency(productToEdit.currency);
      setCategory(productToEdit.category);
      setDescription(productToEdit.description);
      setStockQuantity(productToEdit.stockQuantity || 1);
      setWeight(productToEdit.weight ? productToEdit.weight.toString() : '');
      setMedia({
        url: productToEdit.imageUrl,
        type: productToEdit.mediaType || 'image'
      });
    } else if (isOpen && !productToEdit) {
      // Reset if adding new
      setName('');
      setPrice('');
      setCurrency('DZD');
      setCategory('electronics');
      setDescription('');
      setStockQuantity(1);
      setWeight('');
      setMedia(null);
    }
  }, [isOpen, productToEdit]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      setMedia({
        url: reader.result as string,
        type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !description || !media) return;
    
    setIsLoading(true);
    try {
      await onSubmit({
        name,
        price: Number(price),
        currency,
        category,
        description,
        stockQuantity: Number(stockQuantity),
        weight: Number(weight), // Include weight
        imageUrl: media.url,
        mediaType: media.type
      });
      onClose();
    } catch (error) {
      console.error("Error creating/updating product", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1A2E] w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-slide-up max-h-[90vh] overflow-y-auto">
        
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            {productToEdit ? <Edit className="text-[#FF7F11]" size={20} /> : <Tag className="text-[#FF7F11]" size={20} />}
            {productToEdit ? 'تعديل المنتج' : 'إضافة منتج جديد للبيع'}
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Media Upload */}
          <div>
             <label className="block mb-2 text-slate-400 font-semibold text-sm">صورة أو فيديو المنتج</label>
             <div 
               onClick={() => fileInputRef.current?.click()}
               className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative ${
                 media ? 'border-[#FF7F11] bg-black/20' : 'border-white/10 hover:bg-white/5 hover:border-[#FF7F11]/50'
               }`}
             >
                {media ? (
                  media.type === 'video' ? (
                     <video src={media.url} controls className="h-full w-full object-contain" />
                  ) : (
                     <img src={media.url} alt="Preview" className="h-full w-full object-contain" />
                  )
                ) : (
                  <>
                    <Upload size={32} className="mb-2 text-slate-500" />
                    <span className="text-sm text-slate-400">اضغط لرفع صورة أو فيديو</span>
                    <span className="text-xs text-slate-500 mt-1">PNG, JPG, MP4</span>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*,video/*" 
                  onChange={handleFileChange}
                />
             </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
             <Input 
               label="اسم المنتج" 
               placeholder="مثال: هاتف آيفون 14 برو..." 
               value={name}
               onChange={(e) => setName(e.target.value)}
               required
             />
             <div>
               <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
                 <DollarSign size={16} /> الفئة
               </label>
               <div className="relative">
                 <select 
                   value={category}
                   onChange={(e) => setCategory(e.target.value as ProductCategory)}
                   className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF7F11] appearance-none"
                 >
                   <option value="electronics" className="bg-[#1A1A2E]">إلكترونيات</option>
                   <option value="fashion" className="bg-[#1A1A2E]">موضة وملابس</option>
                   <option value="digital" className="bg-[#1A1A2E]">منتجات رقمية</option>
                   <option value="automotive" className="bg-[#1A1A2E]">سيارات وقطع غيار</option>
                   <option value="home" className="bg-[#1A1A2E]">المنزل والديكور</option>
                 </select>
               </div>
             </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-1">
               <Input 
                label="الكمية" 
                type="number"
                min="1"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                required
              />
            </div>
             <div className="md:col-span-1">
               <Input 
                label="الوزن (كغ)" 
                type="number"
                step="0.1"
                placeholder="0.0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div className="md:col-span-1">
              <Input 
                label="السعر" 
                type="number"
                placeholder="0.00" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
             <div className="md:col-span-1">
               <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
                 العملة
               </label>
               <select 
                 value={currency}
                 onChange={(e) => setCurrency(e.target.value)}
                 className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF7F11] appearance-none"
               >
                 <option value="DZD" className="bg-[#1A1A2E]">د.ج (DZD)</option>
                 <option value="USD" className="bg-[#1A1A2E]">دولار (USD)</option>
                 <option value="EUR" className="bg-[#1A1A2E]">يورو (EUR)</option>
               </select>
             </div>
          </div>

          <div>
            <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
              <AlignLeft size={16} /> وصف دقيق للمنتج
            </label>
            <textarea
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-32 resize-none"
              placeholder="اذكر حالة المنتج، المميزات، والعيوب إن وجدت..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          <div className="pt-4 flex gap-3">
            <Button type="submit" fullWidth isLoading={isLoading} icon={<CheckCircle size={18} />}>
              {productToEdit ? 'حفظ التغييرات' : 'نشر المنتج في السوق'}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
              إلغاء
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};