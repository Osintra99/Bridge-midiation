import React, { useState, useRef } from 'react';
import { X, Upload, FileVideo, Image as ImageIcon, AlertTriangle, Trash2, Send, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { DisputeAttachment } from '../types';
import { storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface DisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (description: string, attachments: DisputeAttachment[]) => Promise<void>;
  mediationId: string;
}

export const DisputeModal: React.FC<DisputeModalProps> = ({ isOpen, onClose, onSubmit, mediationId }) => {
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<DisputeAttachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    try {
      const uploadPromises = Array.from(files).map(async (file: File) => {
        // Create a reference to 'disputes/<mediationId>/<timestamp>_<filename>'
        const storageRef = ref(storage, `disputes/${mediationId}/${Date.now()}_${file.name}`);
        
        // Upload file
        const snapshot = await uploadBytes(storageRef, file);
        
        // Get URL
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        const type = file.type.startsWith('video/') ? 'video' : 'image';
        
        return {
          type,
          url: downloadURL,
          name: file.name
        } as DisputeAttachment;
      });

      const newAttachments = await Promise.all(uploadPromises);
      setAttachments(prev => [...prev, ...newAttachments]);
      
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("حدث خطأ أثناء رفع الملفات. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsUploading(false);
      // Reset input value to allow selecting the same file again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;
    
    setIsLoading(true);
    try {
      await onSubmit(description, attachments);
      setDescription('');
      setAttachments([]);
      onClose();
    } catch (error) {
      console.error("Error submitting dispute", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1A2E] w-full max-w-lg rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-slide-up">
        
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <AlertTriangle className="text-red-500" size={20} />
            فتح نزاع / إبلاغ عن مشكلة
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-xs text-red-200 mb-4">
            يتم رفع هذا النزاع للإدارة مباشرة. يرجى تقديم أدلة واضحة (صور أو فيديو) لضمان حقك.
            رقم المعاملة: <span className="font-mono font-bold">{mediationId}</span>
          </div>

          <div>
            <label className="block mb-2 text-slate-400 font-semibold text-sm">وصف المشكلة</label>
            <textarea
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF7F11] h-32 resize-none"
              placeholder="اشرح المشكلة بالتفصيل..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          <div>
            <label className="block mb-2 text-slate-400 font-semibold text-sm">المرفقات (صور / فيديو)</label>
            <div 
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className={`border-2 border-dashed border-white/10 rounded-xl p-6 flex flex-col items-center justify-center transition-all text-slate-400 ${
                isUploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-white/5 hover:border-[#FF7F11]/50'
              }`}
            >
              {isUploading ? (
                <>
                   <Loader2 size={24} className="mb-2 animate-spin text-[#FF7F11]" />
                   <span className="text-sm">جاري رفع الملفات...</span>
                </>
              ) : (
                <>
                  <Upload size={24} className="mb-2" />
                  <span className="text-sm">اضغط لرفع الملفات</span>
                  <span className="text-xs text-slate-500 mt-1">PNG, JPG, MP4</span>
                </>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*,video/*" 
              multiple 
              onChange={handleFileChange}
              disabled={isUploading}
            />
          </div>

          {attachments.length > 0 && (
            <div className="grid grid-cols-4 gap-2 mt-2">
              {attachments.map((file, idx) => (
                <div key={idx} className="relative group aspect-square bg-black/30 rounded-lg overflow-hidden border border-white/10">
                  {file.type === 'image' ? (
                    <img src={file.url} alt="attachment" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500">
                      <FileVideo size={24} />
                    </div>
                  )}
                  <button 
                    type="button"
                    onClick={() => removeAttachment(idx)}
                    className="absolute top-1 right-1 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 flex gap-3">
            <Button 
              type="submit" 
              fullWidth 
              isLoading={isLoading} 
              disabled={isUploading}
              className="bg-red-600 hover:bg-red-700" 
              icon={<Send size={18} />}
            >
              {isLoading ? "جاري إرسال الإشعار..." : "رفع النزاع وإشعار الإدارة"}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading || isUploading}>
              إلغاء
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};