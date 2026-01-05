import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, icon, className = '', ...props }) => {
  return (
    <div className="mb-5 relative">
      {label && (
        <label className="block mb-2 text-slate-400 font-semibold text-sm flex items-center gap-2">
          {icon}
          {label}
        </label>
      )}
      <div className="relative">
        <input
          className={`w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] focus:ring-1 focus:ring-[#FF7F11]/50 transition-all duration-300 ${className}`}
          {...props}
        />
      </div>
    </div>
  );
};