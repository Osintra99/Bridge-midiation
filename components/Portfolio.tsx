import React from 'react';
import { User } from '../types';
import { MapPin, Briefcase, Star, Calendar, ExternalLink, MessageSquare, ThumbsUp } from 'lucide-react';
import { Button } from './ui/Button';

interface PortfolioProps {
  user: User;
  onEdit: () => void;
}

export const Portfolio: React.FC<PortfolioProps> = ({ user, onEdit }) => {
  // Mock reviews if none exist
  const reviews = user.reviews || [
    { id: '1', reviewerName: 'أحمد محمد', rating: 5, comment: 'تعامل راقي واحترافية عالية في العمل.', date: '2023-10-15' },
    { id: '2', reviewerName: 'سارة علي', rating: 4.5, comment: 'تسليم في الموعد وجودة ممتازة.', date: '2023-09-20' },
  ];

  return (
    <div className="pt-28 pb-20 px-4 max-w-6xl mx-auto animate-fade-in min-h-screen">
      
      {/* Header / Hero */}
      <div className="relative mb-12">
        <div className="h-48 bg-gradient-to-r from-[#2A5C8B] to-[#1B998B] rounded-3xl opacity-80"></div>
        <div className="absolute -bottom-16 right-10 flex items-end gap-6">
          <div className="w-32 h-32 rounded-3xl bg-[#1A1A2E] p-2 shadow-2xl">
            <div className="w-full h-full bg-white/10 rounded-2xl flex items-center justify-center text-4xl font-bold text-white">
              {user.name.charAt(0)}
            </div>
          </div>
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-white mb-1">{user.name}</h1>
            <p className="text-[#FF7F11] font-semibold">{user.jobTitle || 'عضو في Bridge'}</p>
          </div>
        </div>
        <div className="absolute bottom-4 left-6">
          <Button variant="secondary" onClick={onEdit}>تعديل الملف الشخصي</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-20">
        
        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-2 text-slate-300 mb-4">
              <Star className="text-yellow-500 fill-yellow-500" size={20} />
              <span className="text-xl font-bold text-white">{user.rating.toFixed(1)}</span>
              <span className="text-sm">({reviews.length} تقييم)</span>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-3 text-slate-400">
                <MapPin size={18} />
                <span>{user.location || 'غير محدد'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <Calendar size={18} />
                <span>عضو منذ {new Date(user.createdAt).getFullYear()}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <Briefcase size={18} />
                <span>{user.jobTitle || 'مستقل'}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">نبذة عني</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              {user.bio || 'لا توجد نبذة شخصية مضافة بعد. يمكنك إضافتها من الإعدادات.'}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          
          {/* Portfolio Grid */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Briefcase className="text-[#1B998B]" />
              معرض الأعمال
            </h2>
            
            {!user.portfolioItems || user.portfolioItems.length === 0 ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-dashed border-white/10">
                <p className="text-slate-400 mb-4">لم تقم بإضافة أي أعمال بعد.</p>
                <Button variant="outline" onClick={onEdit}>إضافة عمل جديد</Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {user.portfolioItems.map((item) => (
                  <div key={item.id} className="group bg-white/5 rounded-2xl overflow-hidden border border-white/5 hover:border-[#FF7F11]/50 transition-all">
                    {item.imageUrl && (
                      <div className="h-40 bg-black/20 overflow-hidden relative">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] to-transparent opacity-60"></div>
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-slate-400 text-sm mb-4 line-clamp-2">{item.description}</p>
                      {item.link && (
                        <a href={item.link} target="_blank" className="inline-flex items-center gap-2 text-[#FF7F11] text-sm font-semibold hover:underline">
                          مشاهدة المشروع <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Reviews Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <MessageSquare className="text-[#FF7F11]" />
                التقييمات والآراء
              </h2>
              <button className="text-sm text-slate-400 hover:text-white transition-colors">عرض الكل</button>
            </div>

            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-[#1A1A2E]/60 border border-white/5 rounded-2xl p-5 hover:bg-white/5 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-300">
                        {review.reviewerName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm">{review.reviewerName}</div>
                        <div className="flex items-center gap-1 text-xs text-yellow-500">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={10} className={i < Math.floor(review.rating) ? "fill-yellow-500" : "text-slate-600 fill-slate-600"} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">{review.date}</span>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{review.comment}</p>
                  <div className="mt-3 flex gap-4">
                     <button className="flex items-center gap-1 text-xs text-slate-500 hover:text-[#1B998B]">
                        <ThumbsUp size={12} /> مفيد
                     </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};