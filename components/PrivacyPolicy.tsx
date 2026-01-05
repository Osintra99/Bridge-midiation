import React from 'react';
import { Shield, Lock, FileText, AlertTriangle, Eye, Server, ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';

interface PrivacyPolicyProps {
  onBack: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack }) => {
  return (
    <div className="pt-32 pb-20 px-4 max-w-4xl mx-auto animate-fade-in min-h-screen">
      <div className="mb-8">
        <Button variant="ghost" onClick={onBack} icon={<ArrowRight size={18} />} className="mb-4">
          العودة للرئيسية
        </Button>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center gap-3">
          <Shield className="text-[#1B998B] w-10 h-10" />
          سياسة الخصوصية والأمان
        </h1>
        <p className="text-slate-400 text-lg">
          في منصة <span className="text-[#FF7F11] font-bold">Bridge</span>، نعتبر أمان بياناتك وأموالك أولويتنا القصوى. 
          يرجى قراءة هذه السياسة بعناية لفهم حقوقك والتزاماتك.
        </p>
      </div>

      <div className="space-y-8">
        {/* Section 1: Data Collection */}
        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FileText className="text-[#2A5C8B]" />
            1. جمع واستخدام البيانات
          </h2>
          <ul className="list-disc list-inside text-slate-300 space-y-2 leading-relaxed">
            <li>نقوم بجمع المعلومات الأساسية لإنشاء الحساب (الاسم، البريد الإلكتروني، رقم الهاتف) لغرض توثيق الهوية.</li>
            <li>يتم تخزين تفاصيل المعاملات المالية (المبالغ، الأطراف، التواريخ) في سجلات مشفرة لضمان حقوق الطرفين.</li>
            <li>نستخدم ملفات تعريف الارتباط (Cookies) لتحسين تجربة المستخدم وحفظ تفضيلات الدخول.</li>
            <li><strong className="text-white">تعهد:</strong> لا نقوم ببيع أو مشاركة بياناتك الشخصية مع أي أطراف ثالثة لأغراض تسويقية.</li>
          </ul>
        </div>

        {/* Section 2: Financial Security */}
        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Lock className="text-[#FF7F11]" />
            2. الأمان المالي والوساطة
          </h2>
          <ul className="list-disc list-inside text-slate-300 space-y-2 leading-relaxed">
            <li>جميع الأموال المدفوعة يتم الاحتفاظ بها في حسابات ضمان آمنة ولا يتم تحريرها للبائع إلا بعد تأكيد استلام المشتري للسلعة.</li>
            <li>يتم تأمين جميع الاتصالات عبر بروتوكول SSL/TLS المشفر.</li>
            <li>نستخدم نظام كود الأمان (PIN) كطبقة حماية إضافية لتأكيد عمليات الشراء والسحب.</li>
          </ul>
        </div>

        {/* Section 3: User Responsibilities */}
        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Eye className="text-[#1B998B]" />
            3. مسؤولية المستخدم
          </h2>
          <p className="text-slate-300 leading-relaxed mb-4">
            أنت مسؤول مسؤولية كاملة عن الحفاظ على سرية كلمة المرور وكود الأمان الخاص بك. منصة Bridge وموظفوها لن يطلبوا منك أبداً كلمة المرور الخاصة بك عبر الهاتف أو البريد الإلكتروني.
          </p>
        </div>

        {/* Section 4: Violations & Bans */}
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1 h-full bg-red-500"></div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-500" />
            4. سياسة الاستخدام والحظر (هام جداً)
          </h2>
          <p className="text-slate-300 leading-relaxed mb-4">
            تلتزم منصة Bridge بتوفير بيئة آمنة ونظيفة لجميع المستخدمين. سيتم تطبيق <strong>الحظر النهائي (Permanent Ban)</strong> على الحساب فوراً ودون سابق إنذار في الحالات التالية:
          </p>
          <ul className="list-disc list-inside text-slate-300 space-y-2 leading-relaxed">
            <li>محاولة الاحتيال أو النصب على مستخدمين آخرين.</li>
            <li>استخدام بطاقات دفع مسروقة أو مزورة.</li>
            <li>بيع سلع ممنوعة قانونياً أو مخالفة للشريعة والآداب العامة.</li>
            <li>الإساءة اللفظية، التحرش، أو التهديد لأي طرف في المحادثات.</li>
            <li>محاولة اختراق المنصة أو استغلال ثغرات برمجية.</li>
            <li>إنشاء حسابات وهمية للتلاعب بالتقييمات.</li>
          </ul>
          <p className="text-red-400 text-sm mt-4 font-bold">
            ملاحظة: في حالات الاحتيال المالي، تحتفظ المنصة بحقها في تقديم كافة بيانات المستخدم المخالف للجهات الأمنية والقضائية المختصة.
          </p>
        </div>

        {/* Section 5: Data Retention */}
        <div className="bg-[#1A1A2E]/80 border border-white/10 rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Server className="text-slate-400" />
            5. الاحتفاظ بالبيانات
          </h2>
          <p className="text-slate-300 leading-relaxed">
            نحتفظ بسجلات المعاملات والرسائل لفترة قانونية لضمان حل النزاعات إن وجدت. يمكنك طلب حذف حسابك نهائياً، وسيتم حذف البيانات الشخصية باستثناء السجلات المالية التي يفرض القانون الاحتفاظ بها.
          </p>
        </div>

      </div>

      <div className="mt-12 text-center border-t border-white/10 pt-8">
        <p className="text-slate-500 text-sm mb-4">آخر تحديث: {new Date().toLocaleDateString('ar-DZ')}</p>
        <p className="text-slate-400">لأي استفسارات حول الخصوصية، يرجى التواصل معنا عبر: <span className="text-[#FF7F11]">legal@bridge.dz</span></p>
      </div>
    </div>
  );
};