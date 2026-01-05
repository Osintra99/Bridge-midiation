import React, { useState, useEffect } from 'react';
import { User, PortfolioItem } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { User as UserIcon, MapPin, Briefcase, FileText, Plus, Trash2, Save, Image as ImageIcon, Link as LinkIcon, Shield, KeyRound, Smartphone, AlertTriangle, Truck, Receipt } from 'lucide-react';
import { encryptData, decryptData } from './AuthModal';

interface SettingsProps {
  user: User;
  onUpdate: (updatedData: Partial<User>) => Promise<void>;
  onCancel: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ user, onUpdate, onCancel }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'portfolio' | 'security'>('profile');

  // Profile State
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState(user.jobTitle || '');
  const [location, setLocation] = useState(user.location || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [bio, setBio] = useState(user.bio || '');

  // Security State
  const [realCurrentPin, setRealCurrentPin] = useState(''); // Decrypted PIN from storage
  const [inputCurrentPin, setInputCurrentPin] = useState(''); // User input
  const [newPin, setNewPin] = useState('');
  const [securityMessage, setSecurityMessage] = useState('');

  // Portfolio State
  const [items, setItems] = useState<PortfolioItem[]>(user.portfolioItems || []);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemLink, setNewItemLink] = useState('');

  // Decrypt data on load
  useEffect(() => {
    const loadDecryptedData = async () => {
        if (user.phoneNumber) {
            const decryptedPhone = await decryptData(user.phoneNumber, user.id);
            // Fallback to unencrypted phone if decryption fails (or if data was old)
            setPhone(decryptedPhone || user.phone || '');
        } else {
            setPhone(user.phone || '');
        }

        if (user.shippingAddress) {
            const val = await decryptData(user.shippingAddress, user.id);
            setShippingAddress(val || user.shippingAddress); // Fallback for legacy plain text
        }
        if (user.billingAddress) {
            const val = await decryptData(user.billingAddress, user.id);
            setBillingAddress(val || user.billingAddress);
        }
        if (user.securityPin) {
            const val = await decryptData(user.securityPin, user.id);
            setRealCurrentPin(val);
        }
    };
    loadDecryptedData();
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Encrypt sensitive data before saving
      const encryptedPhone = await encryptData(phone, user.id);
      const encryptedShipping = await encryptData(shippingAddress, user.id);
      const encryptedBilling = await encryptData(billingAddress, user.id);

      await onUpdate({
        name,
        phone: phone, // Keep plain text alias for now if needed by UI not using async decrypt, or remove if fully switched
        phoneNumber: encryptedPhone,
        jobTitle,
        location,
        shippingAddress: encryptedShipping,
        billingAddress: encryptedBilling,
        bio
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMessage('');
    
    // Verify current PIN (compare user input vs decrypted real PIN)
    if (user.securityPin && inputCurrentPin !== realCurrentPin) {
       setSecurityMessage('كود الأمان الحالي غير صحيح');
       return;
    }
    
    if (newPin.length !== 4) {
       setSecurityMessage('كود الأمان الجديد يجب أن يكون 4 أرقام');
       return;
    }

    setIsLoading(true);
    try {
      const encryptedNewPin = await encryptData(newPin, user.id);
      await onUpdate({ securityPin: encryptedNewPin });
      setSecurityMessage('تم تحديث كود الأمان بنجاح');
      setInputCurrentPin('');
      setNewPin('');
      setRealCurrentPin(newPin); // Update local state
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPortfolioItem = () => {
    if (!newItemTitle || !newItemDesc) return;
    
    const newItem: PortfolioItem = {
      id: Date.now().toString(),
      title: newItemTitle,
      description: newItemDesc,
      link: newItemLink,
      date: new Date().toISOString(),
      imageUrl: `https://source.unsplash.com/random/800x600?tech,sig=${Date.now()}` // Mock image
    };

    const updatedItems = [newItem, ...items];
    setItems(updatedItems);
    
    // Clear inputs
    setNewItemTitle('');
    setNewItemDesc('');
    setNewItemLink('');

    // Auto save portfolio list
    onUpdate({ portfolioItems: updatedItems });
  };

  const handleDeleteItem = (id: string) => {
    const updatedItems = items.filter(item => item.id !== id);
    setItems(updatedItems);
    onUpdate({ portfolioItems: updatedItems });
  };

  return (
    <div className="pt-28 pb-20 px-4 max-w-5xl mx-auto animate-fade-in min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">إعدادات الحساب</h1>
        <Button variant="ghost" onClick={onCancel}>إلغاء والعودة</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Tabs */}
        <div className="col-span-1 space-y-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-right px-4 py-3 rounded-xl font-semibold transition-all flex items-center gap-3 ${
              activeTab === 'profile' 
                ? 'bg-[#FF7F11] text-white shadow-lg' 
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <UserIcon size={18} />
            البيانات الشخصية
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`w-full text-right px-4 py-3 rounded-xl font-semibold transition-all flex items-center gap-3 ${
              activeTab === 'security' 
                ? 'bg-[#FF7F11] text-white shadow-lg' 
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Shield size={18} />
            الأمان والخصوصية
          </button>
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`w-full text-right px-4 py-3 rounded-xl font-semibold transition-all flex items-center gap-3 ${
              activeTab === 'portfolio' 
                ? 'bg-[#FF7F11] text-white shadow-lg' 
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Briefcase size={18} />
            معرض الأعمال
          </button>
        </div>

        {/* Content Area */}
        <div className="col-span-1 md:col-span-3">
          <div className="bg-[#1A1A2E]/80 backdrop-blur-xl rounded-3xl border border-white/10 p-6 md:p-8">
            
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Input 
                    label="الاسم الكامل" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    icon={<UserIcon size={16} />}
                  />
                  <Input 
                    label="رقم الهاتف" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    icon={<UserIcon size={16} />}
                  />
                  <Input 
                    label="المسمى الوظيفي" 
                    placeholder="مثال: مطور ويب، مصمم جرافيك"
                    value={jobTitle} 
                    onChange={e => setJobTitle(e.target.value)} 
                    icon={<Briefcase size={16} />}
                  />
                  <Input 
                    label="الموقع / المدينة" 
                    placeholder="الجزائر العاصمة"
                    value={location} 
                    onChange={e => setLocation(e.target.value)} 
                    icon={<MapPin size={16} />}
                  />
                  <Input 
                    label="عنوان الشحن (مشفر)" 
                    placeholder="العنوان الكامل للاستلام"
                    value={shippingAddress} 
                    onChange={e => setShippingAddress(e.target.value)} 
                    icon={<Truck size={16} />}
                  />
                  <Input 
                    label="عنوان الفوترة (مشفر)" 
                    placeholder="العنوان المعتمد للفواتير"
                    value={billingAddress} 
                    onChange={e => setBillingAddress(e.target.value)} 
                    icon={<Receipt size={16} />}
                  />
                </div>
                
                <div>
                  <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
                    <FileText size={16} />
                    نبذة عنك (Bio)
                  </label>
                  <textarea
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-32 resize-none"
                    placeholder="اكتب نبذة مختصرة عن خبراتك ومهاراتك..."
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                  ></textarea>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <Button type="submit" isLoading={isLoading} icon={<Save size={18} />}>
                    حفظ التغييرات
                  </Button>
                </div>
              </form>
            )}

            {activeTab === 'security' && (
              <div className="space-y-8 animate-fade-in">
                
                {/* PIN Change Section */}
                <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                   <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                     <KeyRound size={20} className="text-[#FF7F11]" />
                     تغيير كود الأمان (PIN)
                   </h3>
                   
                   <form onSubmit={handleChangePin} className="space-y-4 max-w-md">
                      {user.securityPin && (
                        <div className="space-y-2">
                           <label className="text-sm text-slate-400">الكود الحالي</label>
                           <input 
                             type="password"
                             maxLength={4}
                             className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg text-white text-center tracking-[0.5em] font-mono"
                             value={inputCurrentPin}
                             onChange={e => setInputCurrentPin(e.target.value)}
                           />
                        </div>
                      )}
                      <div className="space-y-2">
                           <label className="text-sm text-slate-400">الكود الجديد (4 أرقام)</label>
                           <input 
                             type="password"
                             maxLength={4}
                             className="w-full px-4 py-2 bg-black/30 border border-white/10 rounded-lg text-white text-center tracking-[0.5em] font-mono"
                             value={newPin}
                             onChange={e => setNewPin(e.target.value)}
                           />
                      </div>
                      
                      {securityMessage && (
                        <div className={`text-sm p-2 rounded ${securityMessage.includes('نجاح') ? 'text-green-400 bg-green-500/10' : 'text-red-400 bg-red-500/10'}`}>
                          {securityMessage}
                        </div>
                      )}
                      
                      <Button type="submit" isLoading={isLoading} size="sm">
                        تحديث الكود
                      </Button>
                   </form>
                </div>

                {/* Login History */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Smartphone size={20} className="text-[#1B998B]" />
                    نشاط تسجيل الدخول
                  </h3>
                  <div className="overflow-hidden rounded-xl border border-white/10">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-white/10 text-slate-300">
                        <tr>
                          <th className="p-3">الجهاز</th>
                          <th className="p-3">التاريخ</th>
                          <th className="p-3">IP Address</th>
                          <th className="p-3">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {user.loginHistory && user.loginHistory.length > 0 ? (
                           user.loginHistory.map((log) => (
                             <tr key={log.id} className="hover:bg-white/5">
                               <td className="p-3 text-white font-medium">{log.device}</td>
                               <td className="p-3 text-slate-400">{new Date(log.date).toLocaleString('ar-DZ')}</td>
                               <td className="p-3 text-slate-500 font-mono">{log.ip}</td>
                               <td className="p-3">
                                 <span className="bg-green-500/10 text-green-500 px-2 py-1 rounded text-xs">ناجح</span>
                               </td>
                             </tr>
                           ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-slate-500">لا يوجد سجل نشاط متاح</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-yellow-500 bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
                     <AlertTriangle size={14} />
                     إذا لاحظت أي نشاط مشبوه، يرجى تغيير كود الأمان وكلمة المرور فوراً.
                  </div>
                </div>

              </div>
            )}

            {activeTab === 'portfolio' && (
              <div className="space-y-8">
                {/* Add New Item */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10 border-dashed">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Plus size={20} className="text-[#1B998B]" />
                    إضافة عمل جديد
                  </h3>
                  <div className="space-y-4">
                    <Input 
                      placeholder="عنوان المشروع" 
                      value={newItemTitle}
                      onChange={e => setNewItemTitle(e.target.value)}
                    />
                    <textarea
                      className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-20 resize-none"
                      placeholder="وصف المشروع..."
                      value={newItemDesc}
                      onChange={e => setNewItemDesc(e.target.value)}
                    ></textarea>
                    <Input 
                      placeholder="رابط المشروع (اختياري)" 
                      value={newItemLink}
                      onChange={e => setNewItemLink(e.target.value)}
                      icon={<LinkIcon size={16} />}
                    />
                    <div className="flex justify-end">
                      <Button onClick={handleAddPortfolioItem} variant="secondary" size="sm">
                        إضافة للقائمة
                      </Button>
                    </div>
                  </div>
                </div>

                {/* List Items */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white">أعمالي ({items.length})</h3>
                  {items.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">لا توجد أعمال مضافة حالياً.</p>
                  ) : (
                    <div className="grid gap-4">
                      {items.map(item => (
                        <div key={item.id} className="bg-white/5 p-4 rounded-xl flex items-start gap-4 group">
                          <div className="w-16 h-16 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                            <ImageIcon className="text-slate-500" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-white text-lg">{item.title}</h4>
                            <p className="text-slate-400 text-sm mb-2">{item.description}</p>
                            {item.link && (
                              <a href={item.link} target="_blank" rel="noreferrer" className="text-[#FF7F11] text-xs hover:underline">
                                رابط المشروع
                              </a>
                            )}
                          </div>
                          <button 
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};