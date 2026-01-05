import React from 'react';
import { Shield, MessageSquare, Smartphone, History, Zap, Percent } from 'lucide-react';

export const Features = () => {
  const features = [
    {
      icon: <Shield size={32} />,
      title: 'الأمان المطلق',
      description: 'نحتفظ بالمال حتى تتأكد من السلعة وتكون راضي عنها تماماً.'
    },
    {
      icon: <MessageSquare size={32} />,
      title: 'دردشة مباشرة',
      description: 'تواصل مع البائع والمشتري في غرفة دردشة آمنة ومراقبة.'
    },
    {
      icon: <Smartphone size={32} />,
      title: 'سهولة الاستخدام',
      description: 'فقط أدخل رقم هاتف الطرف الآخر وابدأ الوساطة فوراً.'
    },
    {
      icon: <History size={32} />,
      title: 'أرشيف المحادثات',
      description: 'جميع المحادثات محفوظة ويمكن الرجوع إليها في أي وقت.'
    },
    {
      icon: <Zap size={32} />,
      title: 'سرعة في الخدمة',
      description: 'وساطة فورية بدون انتظار، خدمة تعمل على مدار الساعة.'
    },
    {
      icon: <Percent size={32} />,
      title: 'رسوم منخفضة',
      description: 'نسبة صغيرة فقط مقابل الأمان والحماية الكاملة لأموالك.'
    }
  ];

  return (
    <section id="features" className="py-24 px-4 bg-[#0f172a]/50 border-y border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            لماذا تختار <span className="text-[#FF7F11]">Bridge</span>؟
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            نقدم أفضل تجربة وساطة آمنة مع ميزات فريدة تضمن حماية أموالك وبياناتك في كل خطوة.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group p-8 rounded-3xl bg-[#1A1A2E] border border-white/5 hover:border-[#FF7F11]/50 hover:bg-[#FF7F11]/5 transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-[#2A5C8B] to-[#1B998B] opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2A5C8B] to-[#1B998B] flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};