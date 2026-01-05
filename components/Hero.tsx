import React from 'react';
import { Play, ShieldCheck, Gamepad2 } from 'lucide-react';
import { Button } from './ui/Button';

interface HeroProps {
  onStart: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStart }) => {
  return (
    <section id="home" className="pt-40 pb-20 px-4 relative overflow-hidden">
      <div className="max-w-7xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-sm font-medium text-slate-300">المنصة الأولى في الجزائر</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight animate-slide-up" style={{ animationDelay: '0.1s' }}>
          وساطتك الآمنة بين <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#FF7F11] via-[#FF9E4A] to-[#FF7F11]">
            البائع والمشتري
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.2s' }}>
          نحمي أموالك ونضمن حقوقك حتى تتأكد من السلعة قبل الدفع. منصة موثوقة للوساطة الآمنة في الجزائر والعالم العربي.
        </p>
        
        <div className="flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <Button onClick={onStart} size="lg" icon={<Play size={20} className="ml-1" />}>
            ابدأ وساطة الآن
          </Button>
          <Button variant="outline" size="lg" icon={<ShieldCheck size={20} className="ml-1" />}>
            شاهد شرح الخدمة
          </Button>
          <Button variant="accent" size="lg" icon={<Gamepad2 size={20} className="ml-1" />}>
            لعبة الدفاع
          </Button>
        </div>

        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <StatItem number="100%" label="ضمان الأمان" />
          <StatItem number="24/7" label="دعم متواصل" />
          <StatItem number="+134" label="وساطة ناجحة" />
          <StatItem number="+345" label="عميل راضي" />
        </div>
      </div>
    </section>
  );
};

const StatItem = ({ number, label }: { number: string; label: string }) => (
  <div className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-[#2A5C8B] transition-colors group">
    <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#2A5C8B] to-[#1B998B] mb-2 group-hover:scale-110 transition-transform">
      {number}
    </div>
    <div className="text-slate-400 text-sm">{label}</div>
  </div>
);