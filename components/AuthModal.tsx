import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User as UserIcon, Phone, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle, CheckSquare, Square, ShieldCheck, ShoppingBag, Store, KeyRound } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { User, AccountType, LoginActivity } from '../types';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';

// --- ENCRYPTION UTILITIES ---
const ENC_SALT = "BRIDGE_SECURE_SALT_v1";

async function getEncryptionKey(userId: string): Promise<CryptoKey> {
  const textEncoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(userId + ENC_SALT),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: textEncoder.encode(ENC_SALT),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptData(text: string, userId: string): Promise<string> {
  if (!text) return "";
  const key = await getEncryptionKey(userId);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(text);
  
  const encrypted = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );
  
  const encryptedArray = new Uint8Array(encrypted);
  const combined = new Uint8Array(iv.length + encryptedArray.length);
  combined.set(iv);
  combined.set(encryptedArray, iv.length);
  
  return btoa(String.fromCharCode(...combined));
}

export async function decryptData(encryptedText: string, userId: string): Promise<string> {
  if (!encryptedText) return "";
  try {
    const key = await getEncryptionKey(userId);
    const combined = new Uint8Array(atob(encryptedText).split("").map(c => c.charCodeAt(0)));
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);
    
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      data
    );
    
    return new TextDecoder().decode(decrypted);
  } catch (e) {
    console.error("Decryption failed", e);
    return "";
  }
}
// ----------------------------

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AccountType>('buyer');
  const [securityPin, setSecurityPin] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setResetSent(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // LOGIN
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;
        
        // Fetch user data from Firestore
        const userDoc = await getDoc(doc(db, "users", uid));
        
        let userData: User;
        
        if (userDoc.exists()) {
           userData = userDoc.data() as User;
        } else {
           // Fallback if doc doesn't exist (legacy)
           userData = {
             id: uid,
             name: userCredential.user.displayName || 'User',
             email: email,
             createdAt: new Date().toISOString(),
             rating: 5.0,
             balance: 0,
             role: 'user',
             accountType: 'buyer'
           };
        }

        // Record Login Activity
        const activity: LoginActivity = {
           id: Date.now().toString(),
           date: new Date().toISOString(),
           device: navigator.userAgent.split('(')[1]?.split(')')[0] || 'Unknown Device',
           ip: '127.0.0.1', // Placeholder
           status: 'success'
        };
        
        // Update Local Storage with current user data
        localStorage.setItem(`user_${uid}`, JSON.stringify(userData));
        
        // Fire & Forget update
        updateDoc(doc(db, "users", uid), {
           loginHistory: arrayUnion(activity)
        }).catch(() => {});

        onLogin(userData);
        
      } else {
        // REGISTER
        if (securityPin.length !== 4) {
          throw new Error("كود الأمان يجب أن يتكون من 4 أرقام");
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        await updateProfile(userCredential.user, { displayName: name });

        // Encrypt PIN before storing
        const encryptedPin = await encryptData(securityPin, uid);
        const encryptedPhone = await encryptData(phone, uid);

        const newUser: User = {
          id: uid,
          name,
          email,
          phone: phone, // Store original for display if needed, or encrypted if strict
          phoneNumber: encryptedPhone, // Encrypted
          createdAt: new Date().toISOString(),
          rating: 5.0,
          balance: 0,
          role: 'user',
          accountType: role,
          securityPin: encryptedPin, // Encrypted
          loginHistory: [],
          shippingAddress: '',
          billingAddress: ''
        };

        await setDoc(doc(db, "users", uid), newUser);
        
        // Save to local storage
        localStorage.setItem(`user_${uid}`, JSON.stringify(newUser));

        onLogin(newUser);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('البريد الإلكتروني مستخدم بالفعل');
      } else if (err.code === 'auth/weak-password') {
        setError('كلمة المرور ضعيفة جداً');
      } else {
        setError(err.message || 'حدث خطأ غير متوقع');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError('يرجى إدخال البريد الإلكتروني أولاً');
      return;
    }
    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
      setError('');
    } catch (err: any) {
      setError('فشل إرسال رابط الاستعادة. تأكد من صحة البريد الإلكتروني.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1A2E] w-full max-w-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-slide-up">
        
        <button 
          onClick={onClose}
          className="absolute top-4 left-4 p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-8 pb-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              {isLogin ? 'مرحباً بك مجدداً' : 'إنشاء حساب جديد'}
            </h2>
            <p className="text-slate-400 text-sm">
              {isLogin ? 'سجل الدخول للمتابعة إلى منصة Bridge' : 'انضم إلينا وابدأ التداول الآمن اليوم'}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-6 flex items-start gap-3 text-red-400 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetSent && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 mb-6 flex items-start gap-3 text-green-400 text-sm">
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              <span>تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <>
                <Input 
                  placeholder="الاسم الكامل" 
                  icon={<UserIcon size={18} />}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input 
                  placeholder="رقم الهاتف" 
                  icon={<Phone size={18} />}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                      role === 'buyer' 
                        ? 'bg-[#1B998B]/20 border-[#1B998B] text-[#1B998B]' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <ShoppingBag size={20} />
                    <span className="text-sm font-bold">مشتري</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                      role === 'seller' 
                        ? 'bg-[#FF7F11]/20 border-[#FF7F11] text-[#FF7F11]' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <Store size={20} />
                    <span className="text-sm font-bold">بائع</span>
                  </button>
                </div>
              </>
            )}

            <Input 
              placeholder="البريد الإلكتروني" 
              icon={<Mail size={18} />}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <div className="relative">
              <Input 
                placeholder="كلمة المرور" 
                icon={<Lock size={18} />}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="!mb-0"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                style={{ top: '22px' }} // Manual adjustment based on Input component padding
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {!isLogin && (
              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <div className="flex items-center gap-2 text-slate-300 text-sm mb-2 font-bold">
                  <KeyRound size={16} className="text-[#FF7F11]" />
                  كود الأمان (PIN)
                </div>
                <Input 
                  placeholder="4 أرقام لتأكيد العمليات" 
                  type="password"
                  maxLength={4}
                  className="!mb-0 text-center tracking-[0.5em] font-mono"
                  value={securityPin}
                  onChange={(e) => setSecurityPin(e.target.value.replace(/\D/g, ''))}
                  required={!isLogin}
                />
                <p className="text-[10px] text-slate-500 mt-2">
                  يستخدم هذا الكود لتأكيد عمليات الشراء والتحويل. احفظه جيداً.
                </p>
              </div>
            )}

            {isLogin && (
              <div className="flex justify-end">
                <button 
                  type="button"
                  onClick={handleResetPassword}
                  className="text-xs text-slate-400 hover:text-[#FF7F11] transition-colors"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
            )}

            <Button 
              type="submit" 
              fullWidth 
              size="lg" 
              isLoading={loading}
              icon={isLogin ? <ArrowRight size={20} /> : <ShieldCheck size={20} />}
            >
              {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </Button>
          </form>
        </div>

        <div className="p-4 bg-white/5 border-t border-white/10 text-center">
          <p className="text-slate-400 text-sm">
            {isLogin ? 'ليس لديك حساب بعد؟' : 'لديك حساب بالفعل؟'}
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-[#FF7F11] font-bold hover:underline mr-2"
            >
              {isLogin ? 'إنشاء حساب' : 'تسجيل الدخول'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
