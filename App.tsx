import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { MediationForm } from './components/MediationForm';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './components/Dashboard';
import { Settings } from './components/Settings';
import { Portfolio } from './components/Portfolio';
import { DisputeModal } from './components/DisputeModal';
import { AdminDashboard } from './components/AdminDashboard';
import { Marketplace } from './components/Marketplace';
import { ProductModal } from './components/ProductModal';
import { PurchaseModal } from './components/PurchaseModal';
import { AddProductModal } from './components/AddProductModal';
import { MyProducts } from './components/MyProducts';
import { ReviewModal } from './components/ReviewModal';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { User, Mediation, ViewState, Dispute, DisputeAttachment, DisputeStatus, Product, OrderItem } from './types';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc, collection, addDoc, getDocs, setDoc, query, orderBy } from 'firebase/firestore';
import { Bell, Database, WifiOff, CheckCircle2, CloudOff, Loader2, RefreshCw, AlertTriangle, PlayCircle } from 'lucide-react';

// Mock Data for Products (Mapped to new Schema with weight)
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    sellerId: 's1',
    sellerName: 'TechStore DZ',
    name: 'MacBook Pro M2 14-inch - حالة ممتازة',
    description: 'لابتوب ماك بوك برو ام 2، رام 16 جيجا، تخزين 512 جيجا اس اس دي. استعمال خفيف جداً لمدة شهرين. يأتي مع العلبة والشاحن الأصلي.',
    price: 320000,
    currency: 'DZD',
    category: 'electronics',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?auto=format&fit=crop&q=80&w=1000',
    mediaType: 'image',
    rating: 4.8,
    reviewsCount: 12,
    stockQuantity: 1,
    weight: 1.6,
    createdAt: new Date().toISOString()
  },
  {
    id: 'p2',
    sellerId: 's2',
    sellerName: 'Amine Fashion',
    name: 'ساعة يد رجالية فاخرة - أصلية',
    description: 'ساعة يد كلاسيكية بتصميم عصري، مقاومة للماء حتى عمق 50 متر. سوار جلدي بني أصلي. ضمان سنة كاملة.',
    price: 15000,
    currency: 'DZD',
    category: 'fashion',
    imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=1000',
    mediaType: 'image',
    rating: 4.5,
    reviewsCount: 8,
    stockQuantity: 5,
    weight: 0.2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'p3',
    sellerId: 's3',
    sellerName: 'Digital Pro',
    name: 'تصميم شعار احترافي + هوية بصرية',
    description: 'خدمة تصميم شعار احترافي لشركتك الناشئة. ستحصل على 3 نماذج أولية، تعديلات مفتوحة، وتسليم الملفات المفتوحة المصدر.',
    price: 8000,
    currency: 'DZD',
    category: 'digital',
    imageUrl: 'https://images.unsplash.com/photo-1626785774573-4b799314346d?auto=format&fit=crop&q=80&w=1000',
    mediaType: 'image',
    rating: 5.0,
    reviewsCount: 25,
    stockQuantity: 999,
    createdAt: new Date().toISOString()
  },
  {
    id: 'p4',
    sellerId: 's4',
    sellerName: 'GameZone',
    name: 'PlayStation 5 - نسخة القرص',
    description: 'جهاز بلايستيشن 5 جديد في العلبة (غير مفتوح). يأتي مع ذراع تحكم إضافية ولعبة FIFA 24.',
    price: 115000,
    currency: 'DZD',
    category: 'electronics',
    imageUrl: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&q=80&w=1000',
    mediaType: 'image',
    rating: 4.9,
    reviewsCount: 40,
    stockQuantity: 3,
    weight: 4.5,
    createdAt: new Date().toISOString()
  },
  {
    id: 'p5',
    sellerId: 's5',
    sellerName: 'AutoParts DZ',
    name: 'طقم عجلات ميشلان مقاس 17',
    description: '4 عجلات ميشلان جديدة أصلية مقاس 17 بوصة. مناسبة لسيارات الغولف، ليون، وأودي.',
    price: 65000,
    currency: 'DZD',
    category: 'automotive',
    imageUrl: 'https://images.unsplash.com/photo-1578844251758-2f71da645217?auto=format&fit=crop&q=80&w=1000',
    mediaType: 'image',
    rating: 4.7,
    reviewsCount: 5,
    stockQuantity: 4,
    weight: 12.0,
    createdAt: new Date().toISOString()
  }
];

// Mock components
const PaymentMethods = () => (
  <section className="py-20 text-center">
    <h2 className="text-2xl font-bold text-white mb-8">وسائل الدفع المتوفرة</h2>
    <div className="flex flex-wrap justify-center gap-6 px-4">
      {['PayPal', 'Binance', 'Wise', 'CCP', 'BaridiMob', 'Redotpay'].map((method) => (
        <div key={method} className="bg-white/5 px-8 py-4 rounded-xl border border-white/5 hover:border-[#FF7F11] hover:bg-[#FF7F11]/10 transition-all cursor-pointer">
          <span className="font-semibold text-slate-200">{method}</span>
        </div>
      ))}
    </div>
  </section>
);

const AnimatedBackground = () => (
  <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
    <div className="absolute top-[10%] left-[5%] w-[300px] h-[300px] bg-[#FF7F11]/10 rounded-full blur-[100px] animate-pulse"></div>
    <div className="absolute top-[60%] right-[10%] w-[200px] h-[200px] bg-[#1B998B]/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '2s' }}></div>
    <div className="absolute bottom-[20%] left-[15%] w-[150px] h-[150px] bg-[#2A5C8B]/10 rounded-full blur-[60px] animate-pulse" style={{ animationDelay: '4s' }}></div>
  </div>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [view, setView] = useState<ViewState>('home');
  const [mediations, setMediations] = useState<Mediation[]>([]);
  const [adminNotification, setAdminNotification] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false); // Used as "Simulation Mode" indicator now
  
  // Security & Privacy State
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const logoutTimerRef = useRef<any>(null);

  // Dispute State
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [activeMediationIdForDispute, setActiveMediationIdForDispute] = useState<string>('');
  const [disputes, setDisputes] = useState<Dispute[]>([]);

  // Marketplace State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  
  // Product Management (Add/Edit)
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Review State
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<Mediation | null>(null);

  // 🛡️ SECURITY: Auto Logout on Inactivity (15 Minutes)
  const resetLogoutTimer = () => {
    if (!user) return;
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    logoutTimerRef.current = setTimeout(() => {
      handleLogout();
      alert("تم تسجيل الخروج تلقائياً لعدم النشاط (15 دقيقة) حفاظاً على أمان حسابك.");
    }, 15 * 60 * 1000); // 15 minutes
  };

  useEffect(() => {
    if (user) {
      const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
      const handler = () => resetLogoutTimer();
      
      events.forEach(event => window.addEventListener(event, handler));
      resetLogoutTimer(); // Start timer

      return () => {
        events.forEach(event => window.removeEventListener(event, handler));
        if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
      };
    }
  }, [user]);

  const initializeMarketplace = async () => {
    setIsLoadingProducts(true);
    
    // 🔥 FORCED LOCAL MODE: Try Cloud, if fails, silently fall back to local data
    try {
      // Short timeout to check connection
      const querySnapshot = await Promise.race([
          getDocs(collection(db, "products")),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1500))
      ]) as any;
      
      if (!querySnapshot || querySnapshot.empty) {
         // DB exists but empty, OR connection issues
         throw new Error("Empty or Timeout");
      } else {
         const dbProducts: Product[] = querySnapshot.docs.map((doc: any) => ({
           ...doc.data(),
           id: doc.id 
         })) as Product[];
         setProducts(dbProducts);
         localStorage.setItem('bridge_products', JSON.stringify(dbProducts));
         setIsOfflineMode(false);
      }
    } catch (e: any) {
      // 🟢 SILENT FALLBACK: Don't show error, just load local data
      console.log("Running in Simulation Mode (Local Data)");
      setIsOfflineMode(true);
      
      const savedProducts = localStorage.getItem('bridge_products');
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts));
      } else {
        setProducts(INITIAL_PRODUCTS);
        localStorage.setItem('bridge_products', JSON.stringify(INITIAL_PRODUCTS));
      }
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // 🔥 DATA FETCHING
  useEffect(() => {
    initializeMarketplace();
  }, []);

  const handleRetryConnection = () => {
    setIsOfflineMode(false);
    initializeMarketplace();
  };

  // 🔄 Real-time data sync
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (user?.role === 'admin') {
        if (e.key?.startsWith('disputes_') || e.key === 'sys_last_event') {
          fetchAllDataForAdmin();
        }

        if (e.key === 'sys_last_event' && e.newValue) {
          try {
            const event = JSON.parse(e.newValue);
            if (event.type === 'NEW_DISPUTE') {
               setAdminNotification(`🔔 تنبيه: ${event.message || 'نزاع جديد'}`);
               const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
               audio.volume = 0.5;
               audio.play().catch(err => console.log('Audio blocked', err));
               setTimeout(() => setAdminNotification(null), 6000);
            }
          } catch (err) {
            console.error("Error parsing system event", err);
          }
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [user]);

  const fetchAllDataForAdmin = () => {
    let allMediations: Mediation[] = [];
    let allDisputes: Dispute[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('mediations_')) {
        const stored = localStorage.getItem(key);
        if (stored) allMediations = [...allMediations, ...JSON.parse(stored)];
      }
      if (key?.startsWith('disputes_')) {
        const stored = localStorage.getItem(key);
        if (stored) allDisputes = [...allDisputes, ...JSON.parse(stored)];
      }
    }

    allMediations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    allDisputes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setMediations(allMediations);
    setDisputes(allDisputes);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // ... (Existing logic remains) ...
      } else {
        // If Auth state is null, check local storage in case we are in simulation mode
        const lastUser = localStorage.getItem('last_active_user_id');
        if (lastUser) {
           const localUser = localStorage.getItem(`user_${lastUser}`);
           if (localUser) {
             const parsed = JSON.parse(localUser);
             setUser(parsed);
             setView('dashboard');
             return;
           }
        }
        
        setUser(null);
        setMediations([]);
        setDisputes([]);
        setView('home');
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setIsAuthOpen(false);
    
    // Store ID for session persistence in simulation mode
    localStorage.setItem('last_active_user_id', userData.id);

    if (userData.role === 'admin') {
      fetchAllDataForAdmin();
      setView('admin-dashboard');
    } else {
      // Load user data
      const localMediations = localStorage.getItem(`mediations_${userData.id}`);
      if (localMediations) setMediations(JSON.parse(localMediations));
      const localDisputes = localStorage.getItem(`disputes_${userData.id}`);
      if (localDisputes) setDisputes(JSON.parse(localDisputes));
      setView('dashboard');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth).catch(() => {}); // Ignore error if offline
      localStorage.removeItem('last_active_user_id');
      setView('home');
      setIsPrivacyMode(false);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleCreateMediation = (data: Omit<Mediation, 'id' | 'userId' | 'status' | 'createdAt'>) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    const newMediation: Mediation = {
      ...data,
      id: `ORD-${Date.now()}`, 
      userId: user.id,
      buyerId: user.id,
      status: 'pending',
      createdAt: new Date().toISOString(),
      orderDate: new Date().toISOString(),
      totalAmount: data.amount
    };

    const updatedMediations = [newMediation, ...mediations];
    setMediations(updatedMediations);
    localStorage.setItem(`mediations_${user.id}`, JSON.stringify(updatedMediations));

    try {
       addDoc(collection(db, 'orders'), newMediation).catch(() => {});
    } catch (e) {}

    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = async (updatedData: Partial<User>) => {
    if (!user) return;
    
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem(`user_${user.id}`, JSON.stringify(newUser));

    updateDoc(doc(db, 'users', user.id), updatedData).catch(() => {});
  };

  const handleOpenDispute = (mediationId: string) => {
    setActiveMediationIdForDispute(mediationId);
    setIsDisputeModalOpen(true);
  };

  const sendAdminNotification = async (dispute: Dispute) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    localStorage.setItem('sys_last_event', JSON.stringify({ 
        type: 'NEW_DISPUTE', 
        id: dispute.id, 
        time: Date.now(),
        message: `New Dispute from ${dispute.submittedByName}`
    }));
  };

  const handleSubmitDispute = async (description: string, attachments: DisputeAttachment[]) => {
    if (!user) return;

    const newDispute: Dispute = {
      id: Date.now().toString(),
      mediationId: activeMediationIdForDispute,
      submittedBy: user.id,
      submittedByName: user.name,
      description,
      attachments,
      status: 'open',
      createdAt: new Date().toISOString()
    };

    await sendAdminNotification(newDispute);

    const updatedDisputes = [newDispute, ...disputes];
    setDisputes(updatedDisputes);
    localStorage.setItem(`disputes_${user.id}`, JSON.stringify(updatedDisputes));

    const updatedMediations = mediations.map(m => m.id === activeMediationIdForDispute ? { ...m, status: 'disputed' as const } : m);
    setMediations(updatedMediations);
    localStorage.setItem(`mediations_${user.id}`, JSON.stringify(updatedMediations));
    
    try {
       addDoc(collection(db, 'disputes'), newDispute).catch(() => {});
       const medRef = doc(db, 'orders', activeMediationIdForDispute);
       updateDoc(medRef, { status: 'disputed' }).catch(() => {});
    } catch(e) {}
  };

  const handleResolveDispute = (id: string, resolution: string, status: DisputeStatus) => {
    if (!user) return; 
    
    // 1. Find the target dispute to identify the mediation ID
    const targetDispute = disputes.find(d => d.id === id);

    // 2. Update Disputes State
    const updatedDisputes = disputes.map(d => d.id === id ? { ...d, status, adminResponse: resolution } : d);
    setDisputes(updatedDisputes);

    // 3. Update Mediations State (if target dispute exists)
    if (targetDispute) {
        const newMediationStatus = status === 'resolved' ? 'completed' : 'active';
        
        // Update local React state
        const updatedMediations = mediations.map(m => 
            m.id === targetDispute.mediationId 
                ? { ...m, status: newMediationStatus } 
                : m
        );
        setMediations(updatedMediations);

        // 4. Persistence: Update Local Storage for Mediations
        // We iterate keys to find the user who owns this mediation because in simulation mode data is sharded by user.
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('mediations_')) {
                const storedMeds = JSON.parse(localStorage.getItem(key) || '[]');
                const foundIndex = storedMeds.findIndex((m: Mediation) => m.id === targetDispute.mediationId);
                
                if (foundIndex !== -1) {
                    storedMeds[foundIndex] = { ...storedMeds[foundIndex], status: newMediationStatus };
                    localStorage.setItem(key, JSON.stringify(storedMeds));
                }
            }
        }
        
        // Firestore Sync (Mediation)
        try {
            updateDoc(doc(db, 'orders', targetDispute.mediationId), { status: newMediationStatus }).catch(() => {});
        } catch(e) {}
    }

    // 5. Persistence: Update Local Storage for Disputes
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('disputes_')) {
            const stored = JSON.parse(localStorage.getItem(key) || '[]');
            const foundIndex = stored.findIndex((d: Dispute) => d.id === id);
            if (foundIndex !== -1) {
                stored[foundIndex] = { ...stored[foundIndex], status, adminResponse: resolution };
                localStorage.setItem(key, JSON.stringify(stored));
                break;
            }
        }
    }
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleBuyNow = (product: Product) => {
    if (!user) {
      setIsProductModalOpen(false);
      setIsAuthOpen(true);
      return;
    }
    setIsProductModalOpen(false);
    setIsPurchaseModalOpen(true);
  };

  const handleAddOrUpdateProduct = async (productData: any) => {
    if (!user) return;
    
    let updatedProducts: Product[];
    let productToSync: Product;

    if (editingProduct) {
      productToSync = { ...editingProduct, ...productData };
      updatedProducts = products.map(p => p.id === editingProduct.id ? productToSync : p);
      setEditingProduct(null);
    } else {
      const newProduct: Product = {
        id: `prod_${Date.now()}`,
        sellerId: user.id,
        sellerName: user.name,
        stockQuantity: 1,
        weight: productData.weight || 0,
        createdAt: new Date().toISOString(),
        rating: 0,
        reviewsCount: 0,
        ...productData
      };
      productToSync = newProduct;
      updatedProducts = [newProduct, ...products];
      if (view !== 'my-products') {
        const el = document.getElementById('products');
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }

    setProducts(updatedProducts);
    localStorage.setItem('bridge_products', JSON.stringify(updatedProducts));
    
    try {
        if (editingProduct) {
             await setDoc(doc(db, "products", productToSync.id), productToSync, { merge: true }).catch(() => {});
        } else {
             await setDoc(doc(db, "products", productToSync.id), productToSync).catch(() => {});
        }
    } catch(e) {}
  };

  const handleDeleteProduct = (productId: string) => {
    const updatedProducts = products.filter(p => p.id !== productId);
    setProducts(updatedProducts);
    localStorage.setItem('bridge_products', JSON.stringify(updatedProducts));
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setIsAddProductModalOpen(true);
  };

  const handleConfirmPurchase = async (product: Product, shippingDetails: any) => {
    if (!user) return;

    const serviceFee = product.price * 0.02;
    const orderId = `ORD-${Date.now()}`;

    const newMediation: Mediation = {
      id: orderId,
      userId: user.id,
      buyerId: user.id,
      phone: shippingDetails.phone,
      amount: product.price,
      totalAmount: product.price,
      currency: product.currency,
      description: `شراء منتج: ${product.name} (البائع: ${product.sellerName})`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      orderDate: new Date().toISOString(),
      serviceFee: serviceFee,
      productId: product.id,
      shippingAddress: `${shippingDetails.address}, ${shippingDetails.city}`,
      paymentDetails: shippingDetails.paymentMethod
    };

    const updatedMediations = [newMediation, ...mediations];
    setMediations(updatedMediations);
    localStorage.setItem(`mediations_${user.id}`, JSON.stringify(updatedMediations));
    
    try {
       await addDoc(collection(db, 'orders'), newMediation).catch(() => {});
       const orderItem: OrderItem = {
           quantity: 1,
           unitPrice: product.price,
           orderId: orderId,
           productId: product.id
       };
       await addDoc(collection(db, 'orderItems'), orderItem).catch(() => {});
    } catch(e) {}

    setIsPurchaseModalOpen(false);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLeaveReview = (mediation: Mediation) => {
    setReviewTarget(mediation);
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = (rating: number, comment: string) => {
    if (!reviewTarget || !user) return;

    const updatedMediations = mediations.map(m => m.id === reviewTarget.id ? { ...m, reviewed: true } : m);
    setMediations(updatedMediations);
    localStorage.setItem(`mediations_${user.id}`, JSON.stringify(updatedMediations));

    if (reviewTarget.productId) {
      const updatedProducts = products.map(p => {
        if (p.id === reviewTarget.productId) {
          const newCount = p.reviewsCount + 1;
          const newRating = ((p.rating * p.reviewsCount) + rating) / newCount;
          return { ...p, rating: Number(newRating.toFixed(1)), reviewsCount: newCount };
        }
        return p;
      });
      setProducts(updatedProducts);
      localStorage.setItem('bridge_products', JSON.stringify(updatedProducts));
    }
    
    setIsReviewModalOpen(false);
    setReviewTarget(null);
  };

  const handleNavigate = (newView: ViewState) => {
    if (newView === 'game') {
      alert("لعبة الدفاع قيد التطوير! ستتوفر قريباً.");
      return;
    }
    if ((newView === 'dashboard' || newView === 'settings' || newView === 'portfolio' || newView === 'admin-dashboard' || newView === 'my-products') && !user) {
      setIsAuthOpen(true);
      return;
    }
    if (newView === 'admin-dashboard' && user?.role !== 'admin') {
      alert("عذراً، ليس لديك صلاحية الوصول لهذه الصفحة.");
      return;
    }

    setView(newView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reviewProduct = reviewTarget?.productId ? products.find(p => p.id === reviewTarget.productId) : null;

  return (
    <div className="min-h-screen relative font-sans selection:bg-[#FF7F11]/30">
      <AnimatedBackground />
      
      {adminNotification && (
        <div className="fixed top-24 left-4 md:left-10 z-[100] bg-[#FF7F11] text-white px-6 py-4 rounded-xl shadow-2xl animate-slide-up flex items-center gap-3 border border-white/20">
          <Bell className="animate-bounce" size={24} />
          <span className="font-bold">{adminNotification}</span>
        </div>
      )}
      
      {/* Simulation Mode Badge */}
      {isOfflineMode && (
        <div className="fixed bottom-4 left-4 right-4 md:right-auto md:w-auto z-[100] animate-fade-in flex items-center gap-3">
           <div className="bg-[#1A1A2E]/90 backdrop-blur border border-green-500/30 text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             <span className="text-xs font-bold text-green-400">وضع المحاكاة (تجريبي)</span>
           </div>
        </div>
      )}
      
      <Navbar 
        user={user} 
        onLoginClick={() => setIsAuthOpen(true)} 
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        currentView={view}
        onSellClick={() => {
          setView('my-products'); // Context switch: Go to inventory view
          setEditingProduct(null); // Reset form
          setIsAddProductModalOpen(true); // Open Modal
        }}
        isPrivacyMode={isPrivacyMode}
        onTogglePrivacy={() => setIsPrivacyMode(!isPrivacyMode)}
      />

      {view === 'home' && (
        <main>
          <Hero onStart={() => {
            const el = document.getElementById('products');
            el?.scrollIntoView({ behavior: 'smooth' });
          }} />
          {isLoadingProducts ? (
             <div className="py-20 flex flex-col items-center justify-center text-slate-400">
               <Loader2 className="animate-spin mb-4 text-[#FF7F11]" size={32} />
               <p>جاري تحميل المنتجات...</p>
             </div>
          ) : (
            <Marketplace products={products} onProductClick={handleProductClick} />
          )}
          <Features />
          <PaymentMethods />
          <div className="bg-[#1A1A2E]/50 py-10">
            <div className="text-center mb-4">
               <h3 className="text-xl text-slate-300">أو قم بإنشاء وساطة مخصصة لسلعة خارج السوق</h3>
            </div>
            <MediationForm onCreate={handleCreateMediation} />
          </div>
          <FAQ />
        </main>
      )}

      {view === 'dashboard' && user && (
        <Dashboard 
          user={user} 
          mediations={mediations} 
          onCreateNew={() => setView('home')} 
          onOpenDispute={handleOpenDispute}
          onLeaveReview={handleLeaveReview}
          isPrivacyMode={isPrivacyMode}
        />
      )}

      {view === 'admin-dashboard' && user && user.role === 'admin' && (
        <AdminDashboard disputes={disputes} onResolveDispute={handleResolveDispute} />
      )}

      {view === 'my-products' && user && (
        <MyProducts 
          products={products.filter(p => p.sellerId === user.id)}
          onEdit={openEditProductModal}
          onDelete={handleDeleteProduct}
          onAddNew={() => {
            setEditingProduct(null);
            setIsAddProductModalOpen(true);
          }}
        />
      )}

      {view === 'settings' && user && (
        <Settings user={user} onUpdate={handleUpdateProfile} onCancel={() => setView('dashboard')} />
      )}

      {view === 'portfolio' && user && (
        <Portfolio user={user} onEdit={() => setView('settings')} />
      )}

      {view === 'privacy' && (
        <PrivacyPolicy onBack={() => handleNavigate('home')} />
      )}

      <Footer onNavigate={handleNavigate} />
      
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLogin={handleLogin} 
      />

      <DisputeModal 
        isOpen={isDisputeModalOpen}
        onClose={() => setIsDisputeModalOpen(false)}
        onSubmit={handleSubmitDispute}
        mediationId={activeMediationIdForDispute}
      />

      <ProductModal 
        isOpen={isProductModalOpen}
        product={selectedProduct}
        onClose={() => setIsProductModalOpen(false)}
        onBuy={handleBuyNow}
      />

      <PurchaseModal 
        isOpen={isPurchaseModalOpen}
        product={selectedProduct}
        user={user}
        onClose={() => setIsPurchaseModalOpen(false)}
        onConfirmPurchase={handleConfirmPurchase}
      />

      <AddProductModal
        isOpen={isAddProductModalOpen}
        onClose={() => {
          setIsAddProductModalOpen(false);
          setEditingProduct(null); 
        }}
        onSubmit={handleAddOrUpdateProduct}
        productToEdit={editingProduct}
      />

      <ReviewModal 
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmit={handleSubmitReview}
        sellerName={reviewProduct?.sellerName || 'البائع'}
        productTitle={reviewProduct?.name || reviewTarget?.description || 'المنتج'}
      />
    </div>
  );
};

export default App;