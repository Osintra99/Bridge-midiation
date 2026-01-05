import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Product, ProductCategory } from '../types';
import { Search, Filter, ShoppingCart, Star, Tag, User, Clock, X, ArrowUpLeft, PlayCircle, ChevronDown, SlidersHorizontal, ArrowUpDown, DollarSign } from 'lucide-react';
import { Button } from './ui/Button';

interface MarketplaceProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

const categories: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع المنتجات' },
  { id: 'electronics', label: 'إلكترونيات' },
  { id: 'fashion', label: 'موضة وملابس' },
  { id: 'digital', label: 'منتجات رقمية' },
  { id: 'home', label: 'المنزل والديكور' },
  { id: 'automotive', label: 'سيارات وقطع غيار' },
];

export const Marketplace: React.FC<MarketplaceProps> = ({ products, onProductClick }) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filtering & Sorting State
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedSeller, setSelectedSeller] = useState('all');
  const [sortOption, setSortOption] = useState<'newest' | 'price-asc' | 'price-desc' | 'rating-desc'>('newest');

  // Search Enhancements State
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Load history on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('bridge_search_history');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate suggestions based on query
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const matches = products
        .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .map(p => p.name)
        .slice(0, 5);
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, products]);

  // Extract unique sellers
  const sellers = useMemo(() => {
    const unique = new Set(products.map(p => p.sellerName));
    return Array.from(unique);
  }, [products]);

  const addToHistory = (term: string) => {
    if (!term.trim()) return;
    const newHistory = [term, ...searchHistory.filter(h => h !== term)].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem('bridge_search_history', JSON.stringify(newHistory));
  };

  const executeSearch = (term: string) => {
    setSearchQuery(term);
    addToHistory(term);
    setIsSearchFocused(false);
  };

  const removeFromHistory = (e: React.MouseEvent, term: string) => {
    e.stopPropagation();
    const newHistory = searchHistory.filter(h => h !== term);
    setSearchHistory(newHistory);
    localStorage.setItem('bridge_search_history', JSON.stringify(newHistory));
  };

  const resetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedSeller('all');
    setSortOption('newest');
  };

  const filteredProducts = products.filter(product => {
    // Ensure 'all' category displays products regardless of their specific category
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeller = selectedSeller === 'all' || product.sellerName === selectedSeller;
    
    const price = product.price;
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    const matchesPrice = price >= min && price <= max;

    return matchesCategory && matchesSearch && matchesSeller && matchesPrice;
  }).sort((a, b) => {
    switch (sortOption) {
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        case 'rating-desc': return b.rating - a.rating;
        case 'newest': 
        default: 
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return (
    <section id="products" className="py-20 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row items-end justify-between mb-10 gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <ShoppingCart className="text-[#FF7F11]" />
            سوق Bridge
          </h2>
          <p className="text-slate-400">تصفح آلاف المنتجات واشترِ بأمان عبر نظام الوساطة المضمون.</p>
        </div>
        
        <div className="w-full md:w-auto flex gap-3 relative z-30" ref={searchContainerRef}>
          <div className="relative flex-1 md:w-96">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
            <input 
              type="text" 
              placeholder="ابحث عن منتج..." 
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  executeSearch(searchQuery);
                }
              }}
              className={`w-full bg-[#1A1A2E] border border-white/10 py-3 pr-10 pl-4 text-white focus:outline-none focus:border-[#FF7F11] transition-all ${isSearchFocused ? 'rounded-t-xl rounded-b-none border-b-transparent' : 'rounded-xl'}`}
            />
            
            {/* Search Dropdown */}
            {isSearchFocused && (
              <div className="absolute top-full left-0 right-0 bg-[#1A1A2E] border border-white/10 border-t-0 rounded-b-xl shadow-2xl overflow-hidden animate-fade-in">
                
                {/* Auto-Suggestions */}
                {searchQuery.length > 0 && suggestions.length > 0 && (
                  <div className="border-b border-white/5">
                    {suggestions.map((suggestion, idx) => (
                      <button
                        key={`sug-${idx}`}
                        onClick={() => executeSearch(suggestion)}
                        className="w-full text-right px-4 py-2.5 hover:bg-white/5 text-slate-300 hover:text-white flex items-center gap-3 transition-colors text-sm"
                      >
                        <Search size={14} className="text-slate-500" />
                        <span className="flex-1 truncate">{suggestion}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* History */}
                {searchHistory.length > 0 && (
                  <div>
                    <div className="px-4 py-2 text-xs font-bold text-slate-500 bg-black/20 flex justify-between items-center">
                      <span>عمليات البحث الأخيرة</span>
                      {searchHistory.length > 0 && (
                        <button onClick={() => { setSearchHistory([]); localStorage.removeItem('bridge_search_history'); }} className="hover:text-red-400">مسح الكل</button>
                      )}
                    </div>
                    {searchHistory.map((item, idx) => (
                      <button
                        key={`hist-${idx}`}
                        onClick={() => executeSearch(item)}
                        className="w-full text-right px-4 py-2.5 hover:bg-white/5 text-slate-300 hover:text-white flex items-center gap-3 transition-colors text-sm group"
                      >
                        <Clock size={14} className="text-slate-500 group-hover:text-[#FF7F11]" />
                        <span className="flex-1 truncate">{item}</span>
                        <div 
                          onClick={(e) => removeFromHistory(e, item)}
                          className="p-1 hover:bg-white/10 rounded-full text-slate-600 hover:text-red-400"
                        >
                          <X size={12} />
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* No results state */}
                {searchQuery.length > 0 && suggestions.length === 0 && (
                   <div className="p-4 text-center text-slate-500 text-sm">
                      لا توجد اقتراحات مطابقة
                   </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Categories & Filters */}
        <div className="lg:w-64 shrink-0 space-y-4">
          
          {/* Categories */}
          <div className="bg-[#1A1A2E] p-4 rounded-xl border border-white/10">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Filter size={18} /> التصنيفات
            </h3>
            <div className="space-y-1">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full text-right px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeCategory === cat.id 
                    ? 'bg-[#FF7F11] text-white' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="bg-[#1A1A2E] p-4 rounded-xl border border-white/10">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <SlidersHorizontal size={18} /> تصفية النتائج
            </h3>
            
            {/* Price Filter */}
            <div className="mb-4">
              <label className="text-xs font-bold text-slate-400 mb-2 block">السعر (د.ج)</label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:border-[#FF7F11] focus:outline-none"
                  />
                </div>
                <span className="text-slate-500">-</span>
                <div className="relative flex-1">
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:border-[#FF7F11] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Seller Filter */}
            <div className="mb-4">
              <label className="text-xs font-bold text-slate-400 mb-2 block">البائع</label>
              <div className="relative">
                <select 
                  value={selectedSeller}
                  onChange={(e) => setSelectedSeller(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:border-[#FF7F11] focus:outline-none appearance-none"
                >
                  <option value="all" className="bg-[#1A1A2E]">جميع البائعين</option>
                  {sellers.map((seller, idx) => (
                    <option key={idx} value={seller} className="bg-[#1A1A2E]">{seller}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={14} />
              </div>
            </div>

            <Button variant="ghost" fullWidth onClick={resetFilters} className="text-xs text-slate-400 hover:text-white border border-white/5">
              إعادة ضبط الفلاتر
            </Button>
          </div>

        </div>

        {/* Product Grid */}
        <div className="flex-1">
          {/* Sorting Bar */}
          <div className="mb-6 flex items-center justify-between bg-[#1A1A2E] p-3 rounded-xl border border-white/10">
             <span className="text-sm text-slate-400">
               عرض <span className="text-white font-bold">{filteredProducts.length}</span> منتج
             </span>
             
             <div className="flex items-center gap-2">
               <span className="text-xs text-slate-400 hidden sm:inline-block">ترتيب حسب:</span>
               <div className="relative">
                 <select
                   value={sortOption}
                   onChange={(e) => setSortOption(e.target.value as any)}
                   className="bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 pl-8 text-sm text-white focus:border-[#FF7F11] focus:outline-none appearance-none cursor-pointer"
                 >
                   <option value="newest" className="bg-[#1A1A2E]">الأحدث</option>
                   <option value="price-asc" className="bg-[#1A1A2E]">السعر: الأقل إلى الأعلى</option>
                   <option value="price-desc" className="bg-[#1A1A2E]">السعر: الأعلى إلى الأقل</option>
                   <option value="rating-desc" className="bg-[#1A1A2E]">الأعلى تقييماً</option>
                 </select>
                 <ArrowUpDown className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={12} />
               </div>
             </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <div 
                  key={product.id}
                  onClick={() => onProductClick(product)}
                  className="group bg-[#1A1A2E] border border-white/5 rounded-2xl overflow-hidden hover:border-[#FF7F11]/50 hover:shadow-2xl hover:shadow-[#FF7F11]/10 transition-all duration-300 cursor-pointer flex flex-col h-full"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-white/5">
                    {product.mediaType === 'video' ? (
                      <div className="relative w-full h-full">
                        <video 
                          src={product.imageUrl} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          muted
                          loop
                          playsInline
                          onMouseEnter={(e) => e.currentTarget.play()}
                          onMouseLeave={(e) => {
                            e.currentTarget.pause();
                            e.currentTarget.currentTime = 0;
                          }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity">
                          <PlayCircle size={40} className="text-white/80" />
                        </div>
                      </div>
                    ) : (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-bold text-white flex items-center gap-1">
                       <Star size={12} className="text-yellow-500 fill-yellow-500" />
                       {product.rating}
                    </div>
                  </div>
                  
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs text-[#1B998B] bg-[#1B998B]/10 px-2 py-1 rounded-md font-medium">
                        {categories.find(c => c.id === product.category)?.label}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 leading-tight group-hover:text-[#FF7F11] transition-colors">
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                      <User size={12} />
                      <span>البائع: {product.sellerName}</span>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-4">
                      <div>
                        <span className="text-2xl font-bold text-white font-mono">{product.price.toLocaleString()}</span>
                        <span className="text-xs text-slate-400 mr-1">{product.currency}</span>
                      </div>
                      <Button size="sm" className="!px-4 !py-2 !text-xs">
                        شراء الآن
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#1A1A2E]/50 rounded-2xl border border-dashed border-white/10">
              <p className="text-slate-400">لا توجد منتجات مطابقة للبحث.</p>
              <Button 
                variant="ghost" 
                onClick={resetFilters}
                className="mt-4"
              >
                إعادة ضبط الفلتر
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};