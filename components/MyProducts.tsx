import React from 'react';
import { Product } from '../types';
import { Button } from './ui/Button';
import { Edit2, Trash2, PlusCircle, Store, Eye, Star } from 'lucide-react';

interface MyProductsProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  onAddNew: () => void;
}

export const MyProducts: React.FC<MyProductsProps> = ({ products, onEdit, onDelete, onAddNew }) => {
  return (
    <div className="pt-28 pb-20 px-4 max-w-7xl mx-auto animate-fade-in min-h-screen">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Store className="text-[#FF7F11]" />
            منتجاتي
          </h1>
          <p className="text-slate-400 mt-1">إدارة المنتجات المعروضة في السوق</p>
        </div>
        <Button onClick={onAddNew} icon={<PlusCircle size={18} />}>
          إضافة منتج جديد
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-[#1A1A2E]/50 rounded-2xl border border-dashed border-white/10">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
            <Store size={32} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">لا توجد منتجات</h3>
          <p className="text-slate-400 mb-6">لم تقم بإضافة أي منتجات للبيع بعد.</p>
          <Button onClick={onAddNew} variant="outline">
            أضف أول منتج لك
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-[#1A1A2E] border border-white/5 rounded-xl overflow-hidden group hover:border-[#FF7F11]/30 transition-all">
              <div className="relative aspect-video">
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-bold text-white flex items-center gap-1">
                  <Star size={12} className="text-yellow-500 fill-yellow-500" />
                  {product.rating}
                </div>
                {product.stockQuantity === 0 && (
                   <div className="absolute inset-0 bg-black/60 flex items-center justify-center font-bold text-white">
                     غير متوفر
                   </div>
                )}
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-white line-clamp-1">{product.name}</h3>
                </div>
                <div className="text-[#FF7F11] font-mono font-bold text-lg mb-4">
                  {product.price.toLocaleString()} <span className="text-xs">{product.currency}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-white/5">
                  <Button 
                    onClick={() => onEdit(product)} 
                    variant="secondary" 
                    className="!py-2 !text-xs !bg-blue-500/10 !text-blue-400 hover:!bg-blue-500/20"
                    icon={<Edit2 size={14} />}
                  >
                    تعديل
                  </Button>
                  <Button 
                    onClick={() => {
                      if(window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
                        onDelete(product.id);
                      }
                    }}
                    variant="secondary"
                    className="!py-2 !text-xs !bg-red-500/10 !text-red-400 hover:!bg-red-500/20" 
                    icon={<Trash2 size={14} />}
                  >
                    حذف
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};