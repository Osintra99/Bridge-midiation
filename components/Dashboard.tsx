import React, { useState, useEffect } from 'react';
import { Mediation, User } from '../types';
import { 
  Activity, CheckCircle, Clock, DollarSign, Star, 
  ShieldAlert, Wallet, CreditCard, ArrowUpRight, 
  ArrowDownLeft, Bell, Search, Filter, UserCheck, AlertTriangle,
  Calendar, ArrowUpDown, ChevronDown, X, Link as LinkIcon, Lock,
  Blocks, Check, Plus
} from 'lucide-react';
import { Button } from './ui/Button';

interface DashboardProps {
  user: User;
  mediations: Mediation[];
  onCreateNew: () => void;
  onOpenDispute?: (mediationId: string) => void;
  onLeaveReview?: (mediation: Mediation) => void;
  isPrivacyMode: boolean;
}

type TabState = 'all' | 'active' | 'completed' | 'cancelled';
type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
type DateFilterOption = 'all' | '7days' | '30days' | '90days';

export const Dashboard: React.FC<DashboardProps> = ({ user, mediations, onCreateNew, onOpenDispute, onLeaveReview, isPrivacyMode }) => {
  const [activeTab, setActiveTab] = useState<TabState>('active');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Advanced Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [dateFilter, setDateFilter] = useState<DateFilterOption>('all');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');

  // Blockchain State
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [localMediations, setLocalMediations] = useState<Mediation[]>(mediations);

  // Helper for Privacy Mode
  const blurClass = isPrivacyMode ? "blur-md hover:blur-none transition-all duration-300 cursor-pointer" : "";

  // Sync props to local state for blockchain updates
  useEffect(() => {
    setLocalMediations(mediations);
  }, [mediations]);

  // Blockchain: Connect Wallet Function
  const connectWallet = async () => {
    if (typeof (window as any).ethereum !== 'undefined') {
      setIsConnectingWallet(true);
      try {
        const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
      } catch (error) {
        console.error("User rejected request");
        alert("يرجى الموافقة على الاتصال بالمحفظة للمتابعة.");
      } finally {
        setIsConnectingWallet(false);
      }
    } else {
      alert("يرجى تثبيت محفظة MetaMask لاستخدام ميزات البلوك تشين.");
    }
  };

  // Blockchain: Simulate Recording Transaction
  const recordOnBlockchain = async (mediationId: string) => {
    if (!walletAddress) {
      await connectWallet();
      return;
    }

    const confirm = window.confirm("هل أنت متأكد من توثيق هذه المعاملة على البلوك تشين؟ (سيتم خصم رسوم Gas وهمية)");
    if (!confirm) return;

    // Simulate Network Request / Smart Contract Call
    const fakeTxHash = "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    
    // Update Local State
    const updated = localMediations.map(m => 
      m.id === mediationId 
        ? { ...m, isVerifiedOnChain: true, blockchainTxHash: fakeTxHash } 
        : m
    );
    setLocalMediations(updated);
    
    // Update Local Storage Persistence
    localStorage.setItem(`mediations_${user.id}`, JSON.stringify(updated));

    alert(`تم التوثيق بنجاح!\nرمز المعاملة (TxHash):\n${fakeTxHash}`);
  };

  // Calculations
  const activeCount = localMediations.filter(m => m.status === 'pending' || m.status === 'active' || m.status === 'disputed').length;
  const completedCount = localMediations.filter(m => m.status === 'completed').length;
  const totalAmount = localMediations.reduce((acc, curr) => acc + curr.amount, 0);

  // Filtering & Sorting Logic
  const filteredMediations = localMediations
    .filter(m => {
      // 1. Status Filter (Tabs)
      const matchesTab = 
        activeTab === 'all' ? true :
        activeTab === 'active' ? (m.status === 'pending' || m.status === 'active' || m.status === 'disputed') :
        m.status === activeTab;
      
      // 2. Search Filter
      const matchesSearch = 
        m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.phone.includes(searchQuery);

      // 3. Date Filter
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const date = new Date(m.createdAt);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (dateFilter === '7days') matchesDate = diffDays <= 7;
        else if (dateFilter === '30days') matchesDate = diffDays <= 30;
        else if (dateFilter === '90days') matchesDate = diffDays <= 90;
      }

      // 4. Amount Filter
      let matchesAmount = true;
      if (minAmount && m.amount < Number(minAmount)) matchesAmount = false;
      if (maxAmount && m.amount > Number(maxAmount)) matchesAmount = false;

      return matchesTab && matchesSearch && matchesDate && matchesAmount;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'date-desc':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  const resetFilters = () => {
    setSortBy('date-desc');
    setDateFilter('all');
    setMinAmount('');
    setMaxAmount('');
  };

  const hasActiveFilters = dateFilter !== 'all' || minAmount !== '' || maxAmount !== '' || sortBy !== 'date-desc';

  return (
    <div className="pt-28 pb-20 px-4 max-w-7xl mx-auto animate-fade-in min-h-screen relative">
      
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2A5C8B] to-[#1B998B] flex items-center justify-center text-2xl font-bold text-white shadow-lg border border-white/10">
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
              مرحباً، <span className={blurClass}>{user.name}</span>
              {user.rating > 4.5 && <UserCheck size={20} className="text-[#1B998B]" />}
              {user.role === 'admin' && (
                <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full ml-2">Admin</span>
              )}
            </h1>
            <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
              <span className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /> {user.rating.toFixed(1)} تقييم</span>
              <span className="w-1 h-1 bg-slate-500 rounded-full"></span>
              <span>{user.accountType === 'seller' ? 'حساب بائع' : 'حساب مشتري'}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={connectWallet}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
              walletAddress 
                ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Wallet size={18} />
            {walletAddress 
              ? <span className="font-mono text-sm">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
              : <span>ربط المحفظة</span>
            }
          </button>
          
          <Button onClick={onCreateNew} icon={<Plus size={20} />} className="shadow-lg shadow-[#FF7F11]/20">
            وساطة جديدة
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-5 hover:border-[#FF7F11]/50 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#FF7F11]/20 rounded-xl text-[#FF7F11]">
              <Activity size={24} />
            </div>
            <span className="text-xs font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded">+ نشط</span>
          </div>
          <h3 className="text-slate-400 text-sm mb-1">الوساطات النشطة</h3>
          <p className={`text-3xl font-bold text-white ${blurClass}`}>{activeCount}</p>
        </div>

        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-5 hover:border-[#1B998B]/50 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#1B998B]/20 rounded-xl text-[#1B998B]">
              <CheckCircle size={24} />
            </div>
          </div>
          <h3 className="text-slate-400 text-sm mb-1">الوساطات المكتملة</h3>
          <p className={`text-3xl font-bold text-white ${blurClass}`}>{completedCount}</p>
        </div>

        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-5 hover:border-[#2A5C8B]/50 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#2A5C8B]/20 rounded-xl text-[#2A5C8B]">
              <DollarSign size={24} />
            </div>
          </div>
          <h3 className="text-slate-400 text-sm mb-1">إجمالي التداولات</h3>
          <p className={`text-3xl font-bold text-white font-mono ${blurClass}`}>
            {totalAmount.toLocaleString()} <span className="text-sm text-slate-500">DZD</span>
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
           <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
           <input 
             type="text" 
             placeholder="بحث برقم المعاملة، الوصف، أو الهاتف..." 
             className="w-full bg-[#1A1A2E] border border-white/10 rounded-xl py-3 pr-10 pl-4 text-white focus:outline-none focus:border-[#FF7F11] transition-all"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setShowFilters(!showFilters)}
             className={`px-4 py-3 rounded-xl border flex items-center gap-2 transition-all ${
               showFilters || hasActiveFilters
                 ? 'bg-[#FF7F11] text-white border-[#FF7F11]' 
                 : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
             }`}
           >
             <Filter size={18} />
             <span className="hidden sm:inline">تصفية</span>
             {hasActiveFilters && <span className="w-2 h-2 bg-white rounded-full"></span>}
           </button>
        </div>
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-xl animate-slide-up grid grid-cols-1 md:grid-cols-4 gap-4">
           <div>
             <label className="text-xs text-slate-400 mb-2 block">الترتيب حسب</label>
             <div className="relative">
               <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm text-white appearance-none focus:border-[#FF7F11] focus:outline-none"
               >
                 <option value="date-desc" className="bg-[#1A1A2E]">الأحدث أولاً</option>
                 <option value="date-asc" className="bg-[#1A1A2E]">الأقدم أولاً</option>
                 <option value="amount-desc" className="bg-[#1A1A2E]">المبلغ: الأعلى</option>
                 <option value="amount-asc" className="bg-[#1A1A2E]">المبلغ: الأقل</option>
               </select>
               <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={14} />
             </div>
           </div>
           
           <div>
             <label className="text-xs text-slate-400 mb-2 block">تاريخ الإنشاء</label>
             <div className="relative">
               <select 
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateFilterOption)}
                  className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm text-white appearance-none focus:border-[#FF7F11] focus:outline-none"
               >
                 <option value="all" className="bg-[#1A1A2E]">كل الأوقات</option>
                 <option value="7days" className="bg-[#1A1A2E]">آخر 7 أيام</option>
                 <option value="30days" className="bg-[#1A1A2E]">آخر 30 يوم</option>
                 <option value="90days" className="bg-[#1A1A2E]">آخر 3 أشهر</option>
               </select>
               <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={14} />
             </div>
           </div>

           <div>
             <label className="text-xs text-slate-400 mb-2 block">نطاق المبلغ</label>
             <div className="flex gap-2">
               <input 
                 type="number" 
                 placeholder="من" 
                 value={minAmount}
                 onChange={(e) => setMinAmount(e.target.value)}
                 className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:border-[#FF7F11] focus:outline-none"
               />
               <input 
                 type="number" 
                 placeholder="إلى" 
                 value={maxAmount}
                 onChange={(e) => setMaxAmount(e.target.value)}
                 className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:border-[#FF7F11] focus:outline-none"
               />
             </div>
           </div>

           <div className="flex items-end">
             <button 
               onClick={resetFilters}
               className="w-full py-2 text-sm text-slate-400 hover:text-white border border-white/10 hover:bg-white/5 rounded-lg transition-colors"
             >
               إعادة تعيين
             </button>
           </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 mb-6 overflow-x-auto pb-2">
        {(['active', 'completed', 'cancelled', 'all'] as TabState[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 px-1 text-sm font-bold transition-all relative whitespace-nowrap ${
              activeTab === tab ? 'text-[#FF7F11]' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab === 'active' && 'الوساطات النشطة'}
            {tab === 'completed' && 'المكتملة'}
            {tab === 'cancelled' && 'الملغاة'}
            {tab === 'all' && 'كل المعاملات'}
            {activeTab === tab && (
              <span className="absolute bottom-0 right-0 w-full h-0.5 bg-[#FF7F11] rounded-t-full"></span>
            )}
          </button>
        ))}
      </div>

      {/* Mediations List */}
      <div className="space-y-4">
        {filteredMediations.length > 0 ? (
          filteredMediations.map((m) => (
            <div 
              key={m.id} 
              className="bg-[#1A1A2E] border border-white/5 rounded-2xl p-6 transition-all hover:border-white/10 hover:shadow-xl group"
            >
              <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl shrink-0 ${
                    m.status === 'completed' ? 'bg-[#1B998B]/20 text-[#1B998B]' : 
                    m.status === 'cancelled' ? 'bg-red-500/20 text-red-500' :
                    m.status === 'disputed' ? 'bg-red-500/20 text-red-500' :
                    'bg-[#FF7F11]/20 text-[#FF7F11]'
                  }`}>
                    {m.status === 'completed' ? <CheckCircle size={24} /> : 
                     m.status === 'cancelled' ? <X size={24} /> :
                     m.status === 'disputed' ? <AlertTriangle size={24} /> :
                     <Activity size={24} />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{m.description}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
                      <span className="flex items-center gap-1 font-mono bg-white/5 px-2 py-0.5 rounded text-xs">
                        #{m.id.slice(-6)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} /> {new Date(m.createdAt).toLocaleDateString('ar-DZ')}
                      </span>
                      {m.productId && (
                        <span className="flex items-center gap-1 text-[#FF7F11]">
                          <ArrowUpRight size={14} /> منتج متجر
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className={`text-2xl font-bold font-mono mb-1 ${blurClass} ${
                    m.status === 'completed' ? 'text-[#1B998B]' : 'text-white'
                  }`}>
                    {m.amount.toLocaleString()} {m.currency}
                  </div>
                  <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                    m.status === 'completed' ? 'bg-[#1B998B]/10 text-[#1B998B]' :
                    m.status === 'cancelled' ? 'bg-slate-500/10 text-slate-400' :
                    m.status === 'disputed' ? 'bg-red-500/10 text-red-500' :
                    'bg-[#FF7F11]/10 text-[#FF7F11]'
                  }`}>
                    {m.status === 'pending' && 'قيد الانتظار'}
                    {m.status === 'active' && 'نشطة'}
                    {m.status === 'completed' && 'مكتملة'}
                    {m.status === 'cancelled' && 'ملغاة'}
                    {m.status === 'disputed' && 'نزاع مفتوح'}
                  </div>
                </div>
              </div>

              {/* Status Bar */}
              <div className="w-full h-1.5 bg-white/5 rounded-full mb-6 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    m.status === 'completed' ? 'w-full bg-[#1B998B]' :
                    m.status === 'cancelled' ? 'w-full bg-slate-600' :
                    m.status === 'disputed' ? 'w-full bg-red-500' :
                    'w-[60%] bg-[#FF7F11] animate-pulse'
                  }`}
                ></div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/5">
                <div className="text-sm text-slate-400 flex items-center gap-2">
                   {m.status !== 'cancelled' && m.status !== 'completed' && (
                      <>
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        المحادثة نشطة
                      </>
                   )}
                </div>
                
                <div className="flex items-center gap-3">
                  {(m.status === 'active' || m.status === 'pending') && onOpenDispute && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-400 hover:bg-red-500/10 hover:text-red-500"
                      onClick={() => onOpenDispute(m.id)}
                    >
                      <ShieldAlert size={16} className="ml-2" />
                      إبلاغ عن مشكلة
                    </Button>
                  )}
                  
                  {m.status === 'completed' && !m.reviewed && onLeaveReview && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onLeaveReview(m)}
                    >
                      <Star size={16} className="ml-2" />
                      تقييم التعامل
                    </Button>
                  )}

                  {m.status === 'completed' && m.reviewed && (
                    <span className="text-xs text-yellow-500 flex items-center gap-1 bg-yellow-500/10 px-3 py-1.5 rounded-lg">
                      <Star size={14} className="fill-yellow-500" /> تم التقييم
                    </span>
                  )}
                </div>
              </div>

              {/* Blockchain Verification Section */}
              {m.status === 'completed' && (
                <div className="mt-4 pt-4 border-t border-white/5 bg-[#0f172a]/30 -mx-6 -mb-6 p-4 px-6 rounded-b-2xl">
                  {m.isVerifiedOnChain ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-500/10 p-2 rounded-lg text-green-400">
                           <Blocks size={20} />
                        </div>
                        <div>
                           <div className="text-green-400 font-bold text-sm flex items-center gap-1">
                             <Check size={14} /> موثقة على البلوك تشين
                           </div>
                           <div className="text-xs text-slate-500 font-mono mt-0.5 flex items-center gap-2">
                             Tx: {m.blockchainTxHash?.slice(0, 10)}...{m.blockchainTxHash?.slice(-8)}
                             <button className="hover:text-white" title="نسخ الرابط"><LinkIcon size={12} /></button>
                           </div>
                        </div>
                      </div>
                      <div className="text-right hidden sm:block">
                        <span className="text-[10px] text-slate-500 border border-slate-700 px-2 py-1 rounded">Immutable Record</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                         <div className="bg-[#FF7F11]/10 p-2 rounded-lg text-[#FF7F11]">
                            <Blocks size={20} />
                         </div>
                         <div className="text-xs text-slate-400">
                           <span className="text-white font-bold block mb-0.5">توثيق المعاملة</span>
                           حفظ تفاصيل المعاملة للأبد على شبكة البلوك تشين.
                         </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={() => recordOnBlockchain(m.id)}
                        className="bg-[#FF7F11]/10 text-[#FF7F11] border-[#FF7F11]/20 hover:bg-[#FF7F11]/20 hover:border-[#FF7F11] text-xs"
                      >
                        توثيق الآن
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
              <Activity size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد وسائط</h3>
            <p className="text-slate-400 mb-6">لم يتم العثور على أي معاملات تطابق بحثك.</p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={resetFilters}>
                إلغاء الفلترة
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};