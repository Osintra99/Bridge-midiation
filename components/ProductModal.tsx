import React from 'react';
import { Product } from '../types';
import { X, Star, ShieldCheck, User, Truck, CreditCard } from 'lucide-react';
import { Button } from './ui/Button';

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onBuy: (product: Product) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose, onBuy }) => {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-[#1A1A2E] w-full max-w-4xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-slide-up my-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 left-4 p-2 bg-black/50 text-white rounded-full hover:bg-white hover:text-black transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="grid md:grid-cols-2">
          {/* Image/Video Section */}
          <div className="h-64 md:h-full bg-black relative flex items-center justify-center">
            {product.mediaType === 'video' ? (
              <video 
                src={product.imageUrl} 
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            ) : (
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-contain"
              />
            )}
          </div>

          {/* Details Section */}
          <div className="p-6 md:p-8 flex flex-col h-full max-h-[80vh] overflow-y-auto">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-[#FF7F11]/10 text-[#FF7F11] text-xs font-bold px-2 py-1 rounded">جديد</span>
                <div className="flex items-center gap-1 text-yellow-500 text-xs">
                  <Star size={12} className="fill-yellow-500" />
                  <span>{product.rating} ({product.reviewsCount} تقييم)</span>
                </div>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">{product.name}</h2>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-bold text-white font-mono">{product.price.toLocaleString()}</span>
                <span className="text-xl text-slate-400">{product.currency}</span>
              </div>
            </div>

            <div className="space-y-6 flex-1">
              <div>
                <h3 className="text-sm font-bold text-slate-300 mb-2">الوصف</h3>
                <p className="text-slate-400 leading-relaxed text-sm">
                  {product.description}
                </p>
              </div>

              <div className="bg-white/5 p-4 rounded-xl space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <User className="text-[#1B998B]" size={18} />
                  <span>البائع: <span className="text-white font-bold">{product.sellerName}</span></span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <ShieldCheck className="text-[#1B998B]" size={18} />
                  <span>ضمان Bridge: <span className="text-green-400">أموالك محمية حتى الاستلام</span></span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Truck className="text-[#1B998B]" size={18} />
                  <span>توصيل متاح لـ 58 ولاية</span>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <Button onClick={() => onBuy(product)} fullWidth size="lg" icon={<CreditCard size={20} />}>
                شراء آمن الآن
              </Button>
              <p className="text-center text-xs text-slate-500 mt-3">
                بالضغط على شراء، سيتم إنشاء عملية وساطة آمنة تلقائياً لضمان حقك.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};