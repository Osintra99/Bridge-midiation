import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "كيف تعمل عملية الوساطة؟",
      answer: "يقوم المشتري أو البائع بإنشاء طلب وساطة. يتم إنشاء الوساطة في حساب كل من البائع والمشتري فوراً مع نافذة المحادثة. نستلم المبلغ من المشتري ونحتفظ به بأمان. يتم تسليم السلعة للمشتري، وبعد التأكد من مطابقتها، نحول المبلغ للبائع."
    },
    {
      question: "ما هي رسوم الوساطة؟",
      answer: "ستجدون عند إنشاء الوساطة في أسفل النافذة تفاصيل العمولة. رسومنا تبدأ من 2% فقط وهي تغطي تكاليف الحماية والتحويلات المالية."
    },
    {
      question: "كم تستغرق عملية الوساطة؟",
      answer: "تكون سرعة الوساطة حسب استجابة الطرفين البائع والمشتري. عادةً تستغرق العملية من ساعة واحدة إلى 3 أيام عمل حسب طريقة الدفع والتوصيل."
    },
    {
      question: "كيف أضمن حقوقي كبائع؟",
      answer: "نحتفظ بالمبلغ في حسابنا الآمن حتى يتسلم المشتري السلعة. لا يمكن للمشتري استرجاع المبلغ إلا بموافقتك أو بقرار من إدارة المنصة في حال وجود نزاع، مما يضمن جدية الشراء."
    }
  ];

  return (
    <section id="faq" className="py-24 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
          <HelpCircle className="text-[#1B998B]" />
          الأسئلة الشائعة
        </h2>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div 
            key={index}
            className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
              openIndex === index 
                ? 'bg-[#1A1A2E] border-[#FF7F11] shadow-[0_4px_20px_rgba(0,0,0,0.3)]' 
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full p-6 text-right flex items-center justify-between gap-4"
            >
              <span className="font-bold text-lg text-white">{faq.question}</span>
              <ChevronDown 
                className={`text-slate-400 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-[#FF7F11]' : ''}`} 
              />
            </button>
            <div 
              className={`px-6 text-slate-400 leading-relaxed transition-all duration-300 ease-in-out ${
                openIndex === index ? 'max-h-48 pb-6 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              {faq.answer}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};