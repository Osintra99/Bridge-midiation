import React, { useState } from 'react';
import { Handshake, Menu, X, LogOut, LayoutDashboard, Settings, Bell, Briefcase, ShieldAlert, ShoppingBag, PlusCircle, Store, Eye, EyeOff, Gamepad2 } from 'lucide-react';
import { User } from '../types';
import { Button } from './ui/Button';

interface NavbarProps {
  user: User | null;
  onLoginClick: () => void;
  onLogout: () => void;
  onNavigate: (view: 'home' | 'dashboard' | 'game' | 'settings' | 'portfolio' | 'admin-dashboard' | 'my-products') => void;
  currentView: string;
  onSellClick?: () => void;
  isPrivacyMode: boolean;
  onTogglePrivacy: () => void;
}

// Logo URL or Placeholder
const LOGO_URL = "";

export const Navbar: React.FC<NavbarProps> = ({ 
  user, 
  onLoginClick, 
  onLogout, 
  onNavigate, 
  currentView, 
  onSellClick, 
  isPrivacyMode, 
  onTogglePrivacy 
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleNavClick = (view: any, id?: string) => {
    onNavigate(view);
    setIsMenuOpen(false);
    if (view === 'home' && id) {
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full bg-[#1A1A2E]/90 backdrop-blur-lg border-b border-white/10 z-40 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <button onClick={() => handleNavClick('home')} className="flex items-center gap-3 group">
             <div className="w-10 h-10 bg-gradient-to-br from-[#2A5C8B] to-[#1B998B] rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                <Handshake size={24} />
             </div>
             <span className="text-2xl font-bold text-white tracking-tight">Bridge</span>
          </button>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            <NavLink onClick={() => handleNavClick('home', 'home')} active={currentView === 'home'}>الرئيسية</NavLink>
            <NavLink onClick={() => handleNavClick('home', 'products')}>السوق</NavLink>
            <NavLink onClick={() => handleNavClick('home', 'features')}>الميزات</NavLink>
            <NavLink onClick={() => handleNavClick('home', 'mediation')}>إنشاء وساطة</NavLink>
          </div>

          {/* Desktop Right Section */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Sell Item Button (Prominent) */}
            {user && user.accountType === 'seller' && onSellClick && (
              <Button 
                onClick={onSellClick} 
                variant="accent" 
                className="!py-2.5 !px-5 text-sm gap-2 shadow-lg shadow-[#FF7F11]/20 hover:shadow-[#FF7F11]/40 border-t border-white/20"
                icon={<PlusCircle size={18} />}
              >
                 بيع سلعة جديدة
              </Button>
            )}

            <Button variant="outline" onClick={() => handleNavClick('game')} className="!py-2 !px-4 text-sm border-white/10 hover:border-[#2A5C8B]">
               <Gamepad2 size={18} className="mr-2" />
               لعبة الدفاع
            </Button>
            
            {user ? (
              <div className="flex items-center gap-3 pl-2 border-l border-white/10 ml-2">
                {/* Privacy Toggle */}
                <button 
                  onClick={onTogglePrivacy}
                  title={isPrivacyMode ? "إظهار البيانات" : "إخفاء البيانات (وضع الخصوصية)"}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${isPrivacyMode ? 'text-[#FF7F11] bg-[#FF7F11]/10' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                >
                  {isPrivacyMode ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

                {/* Notifications */}
                <button className="relative p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-colors">
                  <Bell size={20} />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse border border-[#1A1A2E]"></span>
                </button>

                {/* User Menu */}
                <div className="relative">
                  <button 
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-colors border border-white/10"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#2A5C8B] to-[#1B998B] flex items-center justify-center text-xs font-bold text-white shadow-inner">
                      {user.name.charAt(0)}
                    </div>
                    <span className={`text-sm font-semibold text-white hidden lg:block ${isPrivacyMode ? 'blur-sm hover:blur-none transition-all' : ''}`}>
                      {user.name.split(' ')[0]}
                    </span>
                  </button>

                  {/* User Dropdown */}
                  {isUserMenuOpen && (
                    <div className="absolute top-full left-0 mt-3 w-64 bg-[#1A1A2E] border border-white/10 rounded-xl shadow-2xl p-2 animate-fade-in z-50 overflow-hidden backdrop-blur-3xl">
                      <div className="px-4 py-3 border-b border-white/10 mb-2 bg-white/5 rounded-lg">
                        <p className={`font-bold text-white text-sm ${isPrivacyMode ? 'blur-sm hover:blur-none transition-all' : ''}`}>{user.name}</p>
                        <p className="text-xs text-[#FF7F11] mt-1 font-bold">
                           {user.accountType === 'seller' ? 'حساب بائع' : 'حساب مشتري'}
                        </p>
                      </div>

                      <MenuLink onClick={() => { handleNavClick('dashboard'); setIsUserMenuOpen(false); }} icon={<LayoutDashboard size={18} />} label="لوحة التحكم" highlight />
                      
                      {user.accountType === 'seller' && (
                        <MenuLink onClick={() => { handleNavClick('my-products'); setIsUserMenuOpen(false); }} icon={<Store size={18} />} label="منتجاتي" />
                      )}

                      <MenuLink onClick={() => { handleNavClick('portfolio'); setIsUserMenuOpen(false); }} icon={<Briefcase size={18} />} label="معرض أعمالي" />
                      <MenuLink onClick={() => { handleNavClick('settings'); setIsUserMenuOpen(false); }} icon={<Settings size={18} />} label="الإعدادات" />
                      
                      {user.role === 'admin' && (
                         <MenuLink onClick={() => { handleNavClick('admin-dashboard'); setIsUserMenuOpen(false); }} icon={<ShieldAlert size={18} />} label="لوحة الإدارة" isRed />
                      )}

                      <div className="h-px bg-white/10 my-2"></div>
                      <button onClick={() => { onLogout(); setIsUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-sm transition-colors text-right text-slate-300">
                        <LogOut size={18} />
                        تسجيل الخروج
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex gap-3">
                <Button variant="ghost" onClick={onLoginClick} className="text-slate-300 hover:text-white">تسجيل الدخول</Button>
                <Button variant="primary" onClick={onLoginClick}>إنشاء حساب</Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMenuOpen && (
        <div className="md:hidden bg-[#1A1A2E] border-t border-white/10 absolute w-full left-0 h-[calc(100vh-80px)] p-6 animate-slide-up overflow-y-auto pb-24 z-30">
          <div className="flex flex-col gap-4">
            
            {user && (
              <div className="bg-white/5 rounded-xl p-4 mb-2 flex items-center gap-4 border border-white/10">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#2A5C8B] to-[#1B998B] flex items-center justify-center text-lg font-bold text-white shadow-lg">
                  {user.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <div className={`font-bold text-white text-lg ${isPrivacyMode ? 'blur-sm hover:blur-none transition-all' : ''}`}>{user.name}</div>
                  <div className="text-xs text-[#FF7F11] font-bold mt-1 uppercase tracking-wider">{user.accountType === 'seller' ? 'بائع' : 'مشتري'}</div>
                </div>
              </div>
            )}

            <NavLink onClick={() => handleNavClick('home', 'home')} active={currentView === 'home'}>الرئيسية</NavLink>
            <NavLink onClick={() => handleNavClick('home', 'products')}><span className="flex items-center gap-2"><ShoppingBag size={18} className="text-[#FF7F11]"/> السوق</span></NavLink>
            
            {/* Mobile Sell Button */}
            {user && user.accountType === 'seller' && onSellClick && (
              <button 
                onClick={() => { onSellClick(); setIsMenuOpen(false); }}
                className="w-full text-right px-4 py-4 text-white font-bold flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF7F11] to-[#FF9E4A] shadow-lg shadow-[#FF7F11]/20 my-2 active:scale-95 transition-transform"
              >
                <PlusCircle size={20} /> إضافة منتج جديد للبيع
              </button>
            )}

            <NavLink onClick={() => handleNavClick('home', 'mediation')}>إنشاء وساطة</NavLink>
            
            {user && (
              <>
                <div className="h-px bg-white/10 my-2"></div>
                <p className="text-xs text-slate-500 font-bold px-2 mb-2">حسابي</p>
                <NavLink onClick={() => handleNavClick('dashboard')} active={currentView === 'dashboard'}>لوحة التحكم</NavLink>
                {user.accountType === 'seller' && (
                  <NavLink onClick={() => handleNavClick('my-products')} active={currentView === 'my-products'}>منتجاتي</NavLink>
                )}
                <NavLink onClick={() => handleNavClick('portfolio')} active={currentView === 'portfolio'}>معرض الأعمال</NavLink>
                <NavLink onClick={() => handleNavClick('settings')} active={currentView === 'settings'}>الإعدادات</NavLink>
                
                {/* Mobile Privacy Toggle */}
                <button 
                  onClick={() => { onTogglePrivacy(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors text-right text-slate-300 hover:bg-white/5"
                >
                  {isPrivacyMode ? <EyeOff size={18} className="text-[#FF7F11]" /> : <Eye size={18} />}
                  {isPrivacyMode ? 'إلغاء وضع الخصوصية' : 'تفعيل وضع الخصوصية'}
                </button>
              </>
            )}
            
            <div className="h-px bg-white/10 my-4"></div>
            
            <Button variant="outline" onClick={() => handleNavClick('game')} fullWidth className="justify-center border-white/20">
              <Gamepad2 size={18} className="mr-2" /> لعبة الدفاع
            </Button>

            {!user ? (
              <div className="flex flex-col gap-3 mt-4">
                <Button variant="primary" onClick={() => { onLoginClick(); setIsMenuOpen(false); }} fullWidth className="justify-center">إنشاء حساب</Button>
                <Button variant="ghost" onClick={() => { onLoginClick(); setIsMenuOpen(false); }} fullWidth className="justify-center">تسجيل الدخول</Button>
              </div>
            ) : (
              <Button variant="ghost" onClick={() => { onLogout(); setIsMenuOpen(false); }} fullWidth className="text-red-400 hover:text-red-300 hover:bg-red-500/10 justify-center mt-2">
                <LogOut size={18} className="ml-2" /> تسجيل الخروج
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ children, onClick, active }: any) => (
  <button 
    onClick={onClick}
    className={`text-sm font-semibold transition-all duration-300 hover:text-[#FF7F11] ${active ? 'text-[#FF7F11]' : 'text-slate-300'}`}
  >
    {children}
  </button>
);

const MenuLink = ({ onClick, icon, label, highlight, isRed }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors text-right ${
    isRed ? 'text-red-400 hover:bg-red-500/10' : 
    highlight ? 'text-white bg-white/5 hover:bg-white/10' : 'text-slate-200 hover:bg-white/5'
  }`}>
    <span className={isRed ? "text-red-400" : highlight ? "text-[#FF7F11]" : "text-slate-400"}>{icon}</span>
    {label}
  </button>
);