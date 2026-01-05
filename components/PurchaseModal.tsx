import React, { useState } from 'react';
import { Product, User } from '../types';
import { X, MapPin, Phone, CreditCard, Lock, CheckCircle, KeyRound, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { decryptData } from './AuthModal';

interface PurchaseModalProps {
  product: Product | null;
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmPurchase: (product: Product, shippingDetails: any) => void;
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({ product, user, isOpen, onClose, onConfirmPurchase }) => {
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CCP');
  
  // Security PIN
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen || !product) return null;

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2); // Go to PIN verification
    }
  };

  const handleVerifyAndConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    setIsVerifying(true);

    try {
        if (!user || !user.securityPin) {
            setPinError('حدث خطأ في التحقق من الحساب');
            setIsVerifying(false);
            return;
        }

        // Decrypt the stored PIN to verify against input
        const realPin = await decryptData(user.securityPin, user.id);
        
        if (pin !== realPin) {
            setPinError('كود الأمان غير صحيح');
            setIsVerifying(false);
            return;
        }

       onConfirmPurchase(product, { address, city, phone, paymentMethod });
       setTimeout(() => {
         setStep(1); 
         setPin('');
         setIsVerifying(false);
       }, 500); 

    } catch (error) {
        console.error("Verification error", error);
        setPinError('فشل التحقق');
        setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1A2E] w-full max-w-lg rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-slide-up">
        
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#2A5C8B]/20 to-transparent">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Lock className="text-[#1B998B]" size={20} />
            إتمام الطلب بأمان
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {/* Order Summary */}
          <div className="flex gap-4 mb-6 bg-white/5 p-4 rounded-xl border border-white/5">
            <img src={product.imageUrl} alt="thumb" className="w-16 h-16 rounded-lg object-cover" />
            <div>
              <h4 className="font-bold text-white text-sm line-clamp-1">{product.name}</h4>
              <div className="text-[#FF7F11] font-mono font-bold mt-1">
                {product.price.toLocaleString()} {product.currency}
              </div>
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleNextStep} className="space-y-4">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <MapPin size={16} /> معلومات التوصيل
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <Input 
                    placeholder="المدينة / الولاية" 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    required 
                    className="!mb-0"
                  />
                   <Input 
                    placeholder="رقم الهاتف" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)}
                    required 
                    className="!mb-0"
                  />
                </div>
                <Input 
                  placeholder="العنوان التفصيلي (الشارع، الحي...)" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)}
                  required 
                  className="!mb-0"
                />
              </div>

              <div className="pt-4 border-t border-white/10">
                 <h4 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-3">
                  <CreditCard size={16} /> وسيلة الدفع
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {['CCP', 'BaridiMob', 'Wise'].map(method => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-1 rounded-lg text-sm font-bold border transition-all ${
                        paymentMethod === method 
                        ? 'bg-[#1B998B]/20 border-[#1B998B] text-[#1B998B]' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6">
                <Button type="submit" fullWidth size="lg">
                  متابعة للدفع الآمن
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndConfirm} className="space-y-6 animate-fade-in">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-[#FF7F11]/20 rounded-full flex items-center justify-center mx-auto text-[#FF7F11]">
                   <KeyRound size={32} />
                </div>
                <h3 className="text-xl font-bold text-white">تأكيد الأمان</h3>
                <p className="text-slate-400 text-sm">
                  يرجى إدخال كود الأمان (PIN) المكون من 4 أرقام لتأكيد عملية الشراء بقيمة {product.price.toLocaleString()} {product.currency}
                </p>
                
                <div className="flex justify-center my-6">
                   <input
                    type="password"
                    maxLength={4}
                    autoFocus
                    className="w-48 text-center text-3xl tracking-[0.5em] font-mono py-3 bg-black/30 border border-white/20 rounded-xl text-white focus:border-[#FF7F11] focus:outline-none transition-colors"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                   />
                </div>
                
                {pinError && (
                  <div className="flex items-center justify-center gap-2 text-red-500 text-sm bg-red-500/10 p-2 rounded-lg">
                    <AlertCircle size={14} /> {pinError}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                <Button type="button" variant="secondary" onClick={() => setStep(1)} disabled={isVerifying}>
                  رجوع
                </Button>
                <Button type="submit" isLoading={isVerifying} disabled={pin.length !== 4}>
                  تأكيد الشراء
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};