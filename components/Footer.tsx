import React from 'react';
import { Handshake, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { ViewState } from '../types';

interface FooterProps {
  onNavigate?: (view: ViewState) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLinkClick = (e: React.MouseEvent, view: ViewState, id?: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(view);
      if (id) {
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  };

  return (
    <footer className="bg-[#0f172a]/90 pt-16 pb-8 border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-[#2A5C8B] to-[#1B998B] rounded-xl flex items-center justify-center text-white">
                <Handshake size={20} />
              </div>
              <span className="text-2xl font-bold text-white">Bridge</span>
            </div>
            <p className="text-slate-400 leading-relaxed mb-6">
              منصة موثوقة للوساطة الآمنة بين البائعين والمشترين. نحمي أموالك ونضمن حقوقك حتى تتأكد من السلعة قبل الدفع.
            </p>
            <div className="flex gap-4">
              <SocialIcon icon={<Facebook size={18} />} />
              <SocialIcon icon={<Twitter size={18} />} />
              <SocialIcon icon={<Instagram size={18} />} />
              <SocialIcon icon={<Linkedin size={18} />} />
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">روابط سريعة</h4>
            <ul className="space-y-3">
              <li>
                <button onClick={(e) => handleLinkClick(e, 'home', 'home')} className="text-slate-400 hover:text-[#FF7F11] transition-colors flex items-center gap-2">
                  الرئيسية
                </button>
              </li>
              <li>
                <button onClick={(e) => handleLinkClick(e, 'home', 'features')} className="text-slate-400 hover:text-[#FF7F11] transition-colors flex items-center gap-2">
                  الميزات
                </button>
              </li>
              <li>
                <button onClick={(e) => handleLinkClick(e, 'home', 'mediation')} className="text-slate-400 hover:text-[#FF7F11] transition-colors flex items-center gap-2">
                  إنشاء وساطة
                </button>
              </li>
              <li>
                <button onClick={(e) => handleLinkClick(e, 'home', 'faq')} className="text-slate-400 hover:text-[#FF7F11] transition-colors flex items-center gap-2">
                  الأسئلة الشائعة
                </button>
              </li>
              <li>
                <button onClick={(e) => handleLinkClick(e, 'privacy')} className="text-slate-400 hover:text-[#FF7F11] transition-colors flex items-center gap-2">
                  <ShieldCheck size={16} />
                  سياسة الخصوصية والأمان
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">اتصل بنا</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-400">
                <Mail size={18} className="text-[#1B998B]" />
                <span>contact@bridge.com</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <Phone size={18} className="text-[#1B998B]" />
                <span>+213 123 456 789</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <MapPin size={18} className="text-[#1B998B]" />
                <span>الجزائر العاصمة</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} Bridge. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
};

const SocialIcon = ({ icon }: { icon: React.ReactNode }) => (
  <a href="#" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-[#FF7F11] hover:-translate-y-1 transition-all duration-300">
    {icon}
  </a>
);