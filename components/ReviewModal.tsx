import React, { useState } from 'react';
import { X, Star, MessageSquare, Send } from 'lucide-react';
import { Button } from './ui/Button';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
  sellerName: string;
  productTitle: string;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  sellerName, 
  productTitle 
}) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    onSubmit(rating, comment);
    setRating(0);
    setComment('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1A2E] w-full max-w-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-slide-up">
        
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Star className="text-yellow-500 fill-yellow-500" size={20} />
            تقييم البائع
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="text-center mb-6">
            <p className="text-slate-400 text-sm mb-1">كيف كانت تجربتك في شراء:</p>
            <h4 className="text-white font-bold text-lg mb-2">{productTitle}</h4>
            <p className="text-xs text-slate-500">من البائع: {sellerName}</p>
          </div>

          <div className="flex justify-center gap-2 mb-8">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="transition-transform hover:scale-110 focus:outline-none"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star 
                  size={32} 
                  className={`transition-colors ${
                    star <= (hoverRating || rating) 
                      ? "text-yellow-500 fill-yellow-500" 
                      : "text-slate-600"
                  }`} 
                />
              </button>
            ))}
          </div>

          <div className="mb-6">
            <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
              <MessageSquare size={16} />
              اترك تعليقاً (اختياري)
            </label>
            <textarea
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-24 resize-none"
              placeholder="اكتب رأيك في المنتج والتعامل..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            ></textarea>
          </div>

          <Button 
            type="submit" 
            fullWidth 
            disabled={rating === 0}
            icon={<Send size={18} />}
          >
            إرسال التقييم
          </Button>
        </form>
      </div>
    </div>
  );
};