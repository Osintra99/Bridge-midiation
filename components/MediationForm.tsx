import React, { useState, useEffect } from 'react';
import { Calculator, Coins, FileText, Phone, ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Mediation } from '../types';

interface MediationFormProps {
  onCreate: (mediation: Omit<Mediation, 'id' | 'userId' | 'status' | 'createdAt'>) => void;
}

export const MediationForm: React.FC<MediationFormProps> = ({ onCreate }) => {
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [currency, setCurrency] = useState('DZD');
  const [description, setDescription] = useState('');
  
  const [fee, setFee] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const numAmount = Number(amount) || 0;
    const calculatedFee = numAmount * 0.02;
    setFee(calculatedFee);
    setTotal(numAmount + calculatedFee);
  }, [amount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !phone || !description) return;

    onCreate({
      phone,
      amount: Number(amount),
      currency,
      description,
      serviceFee: fee
    });
    
    // Reset form
    setPhone('');
    setAmount('');
    setDescription('');
  };

  return (
    <section id="mediation" className="py-24 px-4 relative max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#FF7F11] to-[#FF9E4A]">
            إنشاء وساطة جديدة
          </span>
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto">
          أدخل تفاصيل المعاملة وسنقوم بحساب الرسوم وحماية أموالك فوراً.
        </p>
      </div>

      <div className="bg-[#1A1A2E]/80 backdrop-blur-xl rounded-3xl border border-white/10 p-6 md:p-10 shadow-2xl">
        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Input
                label="رقم هاتف الطرف الآخر"
                icon={<Phone size={18} />}
                type="tel"
                placeholder="05XX XX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="مبلغ الوساطة"
                  icon={<Coins size={18} />}
                  type="number"
                  placeholder="0.00"
                  min="100"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  required
                />
                
                <div className="mb-5">
                  <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
                    <Calculator size={18} />
                    العملة
                  </label>
                  <select 
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF7F11] appearance-none"
                  >
                    <option value="DZD" className="bg-[#1A1A2E]">دينار جزائري (DZD)</option>
                    <option value="USD" className="bg-[#1A1A2E]">دولار أمريكي (USD)</option>
                    <option value="EUR" className="bg-[#1A1A2E]">يورو (EUR)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
                  <FileText size={18} />
                  وصف السلعة أو الخدمة
                </label>
                <textarea
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-32 resize-none"
                  placeholder="اكتب وصفاً دقيقاً للسلعة..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>
            </div>

            <div className="flex flex-col justify-between">
              <div className="bg-gradient-to-br from-white/5 to-white/[0.02] rounded-2xl p-6 border border-white/10 h-full flex flex-col">
                <h3 className="text-xl font-bold text-white mb-6">ملخص الرسوم</h3>
                
                <div className="space-y-4 flex-1">
                  <div className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="text-slate-400">مبلغ الوساطة</span>
                    <span className="font-mono text-lg">{Number(amount).toLocaleString()} {currency}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="text-slate-400 flex items-center gap-2">
                      رسوم الخدمة
                      <span className="text-xs bg-[#FF7F11]/20 text-[#FF7F11] px-2 py-0.5 rounded-full">2%</span>
                    </span>
                    <span className="font-mono text-lg text-[#FF7F11]">+ {fee.toLocaleString()} {currency}</span>
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 mt-auto">
                    <span className="text-lg font-bold text-white">الإجمالي للدفع</span>
                    <span className="text-2xl font-bold text-[#1B998B] font-mono">{total.toLocaleString()} {currency}</span>
                  </div>
                </div>

                <div className="mt-8">
                  <Button type="submit" fullWidth size="lg" icon={<ArrowRight size={20} />}>
                    إنشاء الوساطة الآن
                  </Button>
                  <p className="text-center text-slate-500 text-xs mt-4">
                    بإنشاء الوساطة أنت توافق على شروط الخدمة وسياسة الخصوصية
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};