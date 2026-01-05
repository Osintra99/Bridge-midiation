import React, { useState } from 'react';
import { Dispute, DisputeStatus } from '../types';
import { CheckCircle, XCircle, Clock, FileVideo, Image as ImageIcon, ShieldAlert, Search } from 'lucide-react';
import { Button } from './ui/Button';

interface AdminDashboardProps {
  disputes: Dispute[];
  onResolveDispute: (id: string, resolution: string, status: DisputeStatus) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ disputes, onResolveDispute }) => {
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [adminNote, setAdminNote] = useState('');

  const handleAction = (status: DisputeStatus) => {
    if (!selectedDispute) return;
    onResolveDispute(selectedDispute.id, adminNote, status);
    setSelectedDispute(null);
    setAdminNote('');
  };

  return (
    <div className="pt-28 pb-20 px-4 max-w-7xl mx-auto animate-fade-in min-h-screen relative">
      
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-red-500/20 rounded-xl text-red-500">
          <ShieldAlert size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">لوحة تحكم الإدارة</h1>
          <p className="text-slate-400">إدارة النزاعات ومراجعة الأدلة</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Disputes List */}
        <div className="lg:col-span-1 bg-[#1A1A2E]/80 border border-white/10 rounded-2xl overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-white/10 bg-white/5">
            <h2 className="font-bold text-white mb-2">النزاعات الواردة ({disputes.filter(d => d.status === 'open').length})</h2>
            <div className="relative">
               <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
               <input 
                 className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pr-9 pl-3 text-sm text-white focus:outline-none focus:border-[#FF7F11]"
                 placeholder="بحث..."
               />
            </div>
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-2">
            {disputes.length === 0 ? (
               <p className="text-center text-slate-500 py-10">لا توجد نزاعات حالياً</p>
            ) : (
              disputes.map(dispute => (
                <button
                  key={dispute.id}
                  onClick={() => setSelectedDispute(dispute)}
                  className={`w-full text-right p-4 rounded-xl border transition-all ${
                    selectedDispute?.id === dispute.id 
                      ? 'bg-[#FF7F11]/10 border-[#FF7F11] shadow-lg' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      dispute.status === 'open' ? 'bg-red-500/20 text-red-400' : 
                      dispute.status === 'resolved' ? 'bg-green-500/20 text-green-400' : 
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {dispute.status === 'open' ? 'جديد' : dispute.status === 'resolved' ? 'تم الحل' : 'مرفوض'}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock size={12} /> {new Date(dispute.createdAt).toLocaleDateString('ar-DZ')}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm mb-1 truncate">نزاع #{dispute.mediationId}</h4>
                  <p className="text-slate-400 text-xs truncate">{dispute.description}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Dispute Detail View */}
        <div className="lg:col-span-2 bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6 h-auto min-h-[600px]">
          {selectedDispute ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">تفاصيل النزاع</h2>
                  <p className="text-slate-400 text-sm">
                    مقدم من: <span className="text-[#FF7F11] font-bold">{selectedDispute.submittedByName}</span>
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-xs text-slate-500 mb-1">معرف الوساطة</p>
                  <p className="font-mono bg-white/5 px-2 py-1 rounded text-sm">{selectedDispute.mediationId}</p>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white mb-2">وصف المشكلة:</h3>
                <div className="bg-white/5 p-4 rounded-xl text-slate-300 leading-relaxed border border-white/5">
                  {selectedDispute.description}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                   المرفقات والأدلة ({selectedDispute.attachments.length})
                </h3>
                {selectedDispute.attachments.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {selectedDispute.attachments.map((file, idx) => (
                      <div key={idx} className="bg-black/40 rounded-xl overflow-hidden border border-white/10 group relative">
                        {file.type === 'image' ? (
                          <div className="aspect-video cursor-pointer" onClick={() => window.open(file.url, '_blank')}>
                            <img src={file.url} alt="Evidence" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="aspect-video flex items-center justify-center bg-black/50">
                            <video src={file.url} controls className="w-full h-full" />
                          </div>
                        )}
                        <div className="p-2 text-xs text-slate-400 truncate bg-[#1A1A2E]">
                          {file.name}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm italic">لا توجد مرفقات.</p>
                )}
              </div>

              {selectedDispute.status === 'open' ? (
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 mt-8">
                  <h3 className="font-bold text-white mb-4">اتخاذ قرار</h3>
                  <textarea
                    className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-24 resize-none mb-4"
                    placeholder="ملاحظات الإدارة للطرفين..."
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                  ></textarea>
                  <div className="flex gap-4">
                    <Button 
                      onClick={() => handleAction('resolved')} 
                      className="flex-1 bg-green-600 hover:bg-green-700 border-none"
                      icon={<CheckCircle size={18} />}
                    >
                      حل النزاع لصالح المشتكي
                    </Button>
                    <Button 
                      onClick={() => handleAction('rejected')} 
                      variant="outline"
                      className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-500"
                      icon={<XCircle size={18} />}
                    >
                      رفض النزاع
                    </Button>
                  </div>
                </div>
              ) : (
                 <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                    <h3 className="font-bold text-slate-300 mb-2">حالة النزاع: {selectedDispute.status === 'resolved' ? 'تم الحل' : 'مرفوض'}</h3>
                    <p className="text-slate-400 text-sm">ملاحظات الإدارة: {selectedDispute.adminResponse || 'لا توجد ملاحظات'}</p>
                 </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500">
              <ShieldAlert size={64} className="mb-4 opacity-20" />
              <p>اختر نزاعاً من القائمة لعرض التفاصيل</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};