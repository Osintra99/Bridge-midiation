
export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  link?: string;
  date: string;
}

export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface LoginActivity {
  id: string;
  date: string;
  device: string;
  ip: string;
  status: 'success' | 'failed';
}

export type UserRole = 'user' | 'admin';
export type AccountType = 'buyer' | 'seller';

// Updated User based on Schema
export interface User {
  id: string; // Firebase UID
  email: string;
  createdAt: string; // Timestamp
  name: string; // Mapped to displayName in schema
  displayName?: string; // Schema field
  shippingAddress?: string; // Schema field
  billingAddress?: string; // Schema field
  phoneNumber?: string; // Schema field
  
  // App specific fields
  password?: string;
  securityPin?: string;
  rating: number;
  balance: number;
  role?: UserRole; 
  accountType?: AccountType; 
  bio?: string;
  jobTitle?: string;
  location?: string;
  portfolioItems?: PortfolioItem[];
  reviews?: Review[];
  loginHistory?: LoginActivity[];
  phone?: string; // Alias for backward compatibility
}

export type MediationStatus = 'pending' | 'completed' | 'cancelled' | 'active' | 'disputed';

// Updated Mediation to act as Order based on Schema
export interface Mediation {
  id: string;
  userId: string; // Mapped to buyer link
  phone: string; 
  amount: number; // totalAmount
  currency: string;
  description: string;
  status: MediationStatus; // status
  createdAt: string; // orderDate
  serviceFee: number;
  productId?: string;
  reviewed?: boolean;
  
  // Blockchain Fields
  isVerifiedOnChain?: boolean;
  blockchainTxHash?: string;
  
  // Schema Order Fields
  orderDate?: string; 
  totalAmount?: number;
  shippingAddress?: string;
  paymentDetails?: string;
  buyerId?: string; 
}

// New Schema Types
export interface OrderItem {
  id?: string;
  quantity: number;
  unitPrice: number;
  orderId: string;
  productId: string;
}

export interface CartItem {
  id?: string;
  quantity: number;
  userId: string;
  productId: string;
}

export type DisputeStatus = 'open' | 'resolved' | 'rejected';

export interface DisputeAttachment {
  type: 'image' | 'video';
  url: string;
  name: string;
}

export interface Dispute {
  id: string;
  mediationId: string;
  submittedBy: string;
  submittedByName: string;
  description: string;
  attachments: DisputeAttachment[];
  status: DisputeStatus;
  createdAt: string;
  adminResponse?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export type ViewState = 'home' | 'dashboard' | 'game' | 'settings' | 'portfolio' | 'admin-dashboard' | 'my-products' | 'privacy';

export type ProductCategory = 'electronics' | 'fashion' | 'digital' | 'home' | 'automotive' | 'all';

// Updated Product based on Schema
export interface Product {
  id: string;
  name: string; 
  price: number;
  description: string;
  imageUrl: string;
  createdAt: string;
  category: ProductCategory;
  stockQuantity: number;
  weight?: number; // Schema field added
  
  // App specific / Relations
  sellerId: string;
  sellerName: string; 
  currency: string;
  mediaType?: 'image' | 'video';
  rating: number;
  reviewsCount: number;
  
  // Aliases
  title?: string; 
  inStock?: boolean;
}