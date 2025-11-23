import React, { useState, useEffect } from 'react';
// KEEP THIS LINE (It has 'Package'):
import { Sparkles, ShoppingCart, Menu, X, ChevronLeft, ChevronRight, Plus, Minus, Trash2, MapPin, Phone, CheckCircle, ArrowRight, Package } from 'lucide-react';

import Chatbot from './components/Chatbot';
// --- Global Config ---
const API_URL = 'http://localhost:5001/api';

// --- Gemini API Call Function ---
// --- Gemini API Call Function ---
import { GoogleGenerativeAI } from "@google/generative-ai";

// Access the API key from environment variables
// Make sure you have created a .env file in the client directory with VITE_GEMINI_API_KEY=your_api_key
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

async function callGeminiAPI(prompt) {
  try {
    // For text-only input, use the gemini-pro model
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "AI Tips are currently unavailable. Please try again later.";
  }
}

// --- Main App Component ---
export default function App() {
  const [page, setPage] = useState('home'); 
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [cart, setCart] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastOrder, setLastOrder] = useState(null);
  
  // --- NEW: Discount State (Lifted Up) ---
  const [discountAmount, setDiscountAmount] = useState(0);

  // --- Initial Load ---
  useEffect(() => {
    const loadData = async () => {
        try {
            const userToken = localStorage.getItem('token');
            if (userToken) {
               setToken(userToken);
               await fetchCart(userToken);
            }
            await fetchAllProducts();
        } catch (e) {
            console.error("Init Error:", e);
        } finally {
            setLoading(false);
        }
    };
    loadData();
  }, []); 

  // --- Auth Functions ---
  const handleSetToken = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setCart([]); 
    setPage('home'); 
    window.location.reload();
  };

  // --- API Functions ---
  const fetchAllProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        setAllProducts(data || []);
      }
    } catch (error) { console.error("Prod Fetch Error", error); }
  };

  const fetchCart = async (userToken) => {
    try {
      const response = await fetch(`${API_URL}/cart`, {
        headers: { 'x-auth-token': userToken },
      });
      if (response.ok) {
        const data = await response.json();
        setCart(Array.isArray(data.items) ? data.items : []); 
      } else if (response.status === 401) {
        handleLogout();
      }
    } catch (error) { console.error("Cart Fetch Error", error); }
  };

  const handleAddToCart = async (product, quantity = 1) => {
    if (!token) { setPage('login'); return; }
    
    // --- STOCK CHECK LOGIC ---
    const stock = Number(product.stock) || 0;
    // Check if item is already in cart
    const existingItem = cart.find(item => (item.product._id || item.product) === product._id);
    const currentQty = existingItem ? existingItem.quantity : 0;

    // If adding new quantity exceeds stock, stop them
    if (currentQty + quantity > stock) {
        alert(`Stock Limit Reached! Only ${stock} units available in stock.`);
        return;
    }

    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ productId: product._id, quantity }),
      });
      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart.items || []);
        alert("Added to Cart!"); 
      }
    } catch (error) { console.error(error); }
  };

  const handleUpdateQuantity = async (productId, delta) => {
    if (!token) return;
    
    const item = cart.find(i => (i.product._id || i.product) === productId);
    if (!item) return;

    // --- STOCK CHECK FOR INCREASING QUANTITY ---
    if (delta > 0) {
        const availableStock = Number(item.product?.stock) || 0;
        if (item.quantity + delta > availableStock) {
            alert(`Cannot add more! Only ${availableStock} left in stock.`);
            return; 
        }
    }

    if (item.quantity + delta < 1) return;

    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ productId, quantity: delta }),
      });
      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart.items || []);
      }
    } catch (error) { console.error(error); }
  };

  const handleRemoveFromCart = async (productId) => {
     if (!token) return;
    try {
      const response = await fetch(`${API_URL}/cart/${productId}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token },
      });
      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart.items || []);
      }
    } catch (error) { console.error(error); }
  };

  const handlePlaceOrder = async (shippingDetails) => {
    try {
        // Add discount to payload
        const payload = { ...shippingDetails, discount: discountAmount }; 
        
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            const orderData = await response.json();
            setLastOrder(orderData);
            setCart([]);
            setDiscountAmount(0); // Reset discount
            setPage('orderSuccess');
        } else {
            const err = await response.json();
            alert(err.msg || "Failed to place order.");
        }
    } catch (error) {
        console.error("Order Error:", error);
        alert("Server error while placing order.");
    }
  };

  // --- Navigation ---
  const navigateTo = (p) => { setPage(p); window.scrollTo(0, 0); };
  const onProductSelect = (p) => { setSelectedProduct(p); navigateTo('productDetail'); };
  const viewCategory = (c) => { setCategory(c); navigateTo('products'); };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-xl font-serif">Loading RamaArt...</div>;
  }

  return (
    <div className="font-sans text-gray-900 bg-white min-h-screen flex flex-col">
      <Header cartCount={cart.length} navigateTo={navigateTo} token={token} onLogout={handleLogout} viewCategory={viewCategory} />
      <main className="pt-20 flex-grow"> 
        {page === 'home' && <HomePage onViewCategory={viewCategory} onViewAll={() => viewCategory(null)} onProductSelect={onProductSelect} allProducts={allProducts} />}
        {page === 'products' && <ProductListPage category={category} onProductSelect={onProductSelect} allProducts={allProducts} />}
        {page === 'productDetail' && <ProductDetailPage product={selectedProduct} onAddToCart={handleAddToCart} />}
        
        {page === 'myorders' && <MyOrdersPage navigateTo={navigateTo} token={token} />}
        
        {page === 'cart' && <CartPage cart={cart} onRemoveFromCart={handleRemoveFromCart} onUpdateQuantity={handleUpdateQuantity} navigateTo={navigateTo} setDiscountAmount={setDiscountAmount} discountAmount={discountAmount} />}
        
        {page === 'checkout' && <CheckoutPage cart={cart} onPlaceOrder={handlePlaceOrder} navigateTo={navigateTo} discountAmount={discountAmount} />}
        
        {page === 'orderSuccess' && <OrderSuccessPage order={lastOrder} navigateTo={navigateTo} />}
        {page === 'login' && <LoginPage onLoginSuccess={handleSetToken} navigateTo={navigateTo} onCartFetch={fetchCart} />}
        {page === 'register' && <RegisterPage navigateTo={navigateTo} />}
      </main>
      <Footer navigateTo={navigateTo} viewCategory={viewCategory} />
      <Chatbot />
    </div>
  );
}

// --- COMPONENTS ---

const Header = ({ cartCount, navigateTo, token, onLogout, viewCategory }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
  <header className="fixed top-0 left-0 right-0 bg-white shadow-md h-20 flex items-center justify-between px-4 sm:px-8 z-50">
    <div className="text-2xl font-bold text-indigo-900 cursor-pointer tracking-tight" onClick={() => navigateTo('home')}>RamaArt</div>
    <nav className="hidden md:flex gap-8">
      <NavItem onClick={() => navigateTo('home')}>Home</NavItem>
      <NavItem onClick={() => navigateTo('products')}>Shop</NavItem>
      <NavItem onClick={() => viewCategory('Womenswear')}>Women</NavItem>
      <NavItem onClick={() => viewCategory('Menswear')}>Men</NavItem>
      <NavItem onClick={() => viewCategory('Art')}>Art</NavItem>
      {token && <NavItem onClick={() => navigateTo('myorders')}>My Orders</NavItem>}
    </nav>
    <div className="flex items-center gap-6">
      <div className="hidden md:block">
        {token ? <NavItem onClick={onLogout}>Logout</NavItem> : <NavItem onClick={() => navigateTo('login')}>Login</NavItem>}
      </div>
      <button onClick={() => navigateTo('cart')} className="relative p-2 rounded-full hover:bg-gray-100 transition-colors">
        <ShoppingCart className="w-6 h-6 text-gray-700" />
        {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center ring-2 ring-white">{cartCount}</span>}
      </button>
      <button className="md:hidden p-2 text-gray-700" onClick={() => setIsMenuOpen(!isMenuOpen)}><Menu className="w-6 h-6" /></button>
    </div>
    {isMenuOpen && (
        <div className="absolute top-20 left-0 w-full bg-white shadow-lg md:hidden flex flex-col items-center py-6 gap-6 border-t border-gray-100 transition-all duration-300 ease-in-out">
            <NavItem onClick={() => { navigateTo('home'); setIsMenuOpen(false); }}>Home</NavItem>
            <NavItem onClick={() => { navigateTo('products'); setIsMenuOpen(false); }}>Shop</NavItem>
            <NavItem onClick={() => { viewCategory('Womenswear'); setIsMenuOpen(false); }}>Women</NavItem>
            <NavItem onClick={() => { viewCategory('Menswear'); setIsMenuOpen(false); }}>Men</NavItem>
            <NavItem onClick={() => { viewCategory('Art'); setIsMenuOpen(false); }}>Art</NavItem>
            {token && <NavItem onClick={() => { navigateTo('myorders'); setIsMenuOpen(false); }}>My Orders</NavItem>}
             {token ? <NavItem onClick={() => { onLogout(); setIsMenuOpen(false); }}>Logout</NavItem> : <NavItem onClick={() => { navigateTo('login'); setIsMenuOpen(false); }}>Login</NavItem>}
        </div>
    )}
  </header>
  );
};

const NavItem = ({ onClick, children }) => (
  <button onClick={onClick} className="text-gray-600 hover:text-indigo-600 font-medium tracking-wide text-sm uppercase transition-colors duration-200">{children}</button>
);

const HomePage = ({ onViewCategory, onViewAll, onProductSelect, allProducts }) => (
  <div>
    {/* Hero Section */}
    <section className="relative h-[70vh] flex items-center justify-center overflow-hidden bg-gray-900">
      {/* New Reliable Background Image */}
      <img 
        src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1920&auto=format&fit=crop" 
        alt="RamaArt Collection" 
        className="absolute w-full h-full object-cover opacity-60"
        onError={(e) => {
            e.target.onerror = null; 
            e.target.src = 'https://placehold.co/1600x900/2D3748/FFF?text=RamaArt+Hero';
        }}
      />
      
      {/* Dark Gradient Overlay for readable text */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70"></div>

      <div className="relative z-10 text-center text-white p-6 max-w-4xl animate-fade-in-up">
        <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 tracking-tight drop-shadow-2xl text-transparent bg-clip-text bg-gradient-to-r from-amber-100 to-white">
          The Fabric of Tradition
        </h1>
        <p className="text-lg md:text-2xl mb-10 max-w-2xl mx-auto font-light text-gray-200 drop-shadow-md">
          Discover hand-crafted apparel and art that tell a story. Authentic, timeless, and uniquely yours.
        </p>
        <button 
          onClick={onViewAll}
          className="bg-white text-indigo-900 font-bold py-4 px-10 rounded-full text-lg hover:bg-amber-50 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
        >
          Shop Collection
        </button>
      </div>
    </section>

    {/* Category Grid Section */}
    <section className="py-20 px-4 sm:px-8 bg-white">
      <h2 className="text-4xl font-serif text-center font-bold mb-16 text-gray-900 relative inline-block w-full">
        Shop by Category
        <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-indigo-600 mt-4 block"></span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
        <CategoryCard title="Women's Wear" image="https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop" />
        <CategoryCard title="Men's Wear" image="https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop" />
        <CategoryCard title="Handicraft & Art" image="https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?q=80&w=800&auto=format&fit=crop" />
      </div>
    </section>

    {/* Featured Products Section */}
    <section className="bg-gray-50 py-20 px-4 sm:px-8">
      <h2 className="text-4xl font-serif text-center font-bold mb-16 text-gray-900">Featured Products</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 max-w-7xl mx-auto">
        {allProducts.slice(0, 4).map(product => (
          <ProductCard key={product._id} product={product} onProductSelect={() => onProductSelect(product)} />
        ))}
         {allProducts.length === 0 && <div className="col-span-full text-center text-gray-500">No products added yet.</div>}
      </div>
    </section>
  </div>
);

const CategoryCard = ({ title, image, onClick }) => (
  <div onClick={onClick} className="relative rounded-2xl overflow-hidden h-96 group cursor-pointer shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
    <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" onError={(e) => e.target.src = 'https://placehold.co/600x800/E2E8F0/4A5568?text=Image+Error'} />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-center pb-10">
      <h3 className="text-white text-3xl font-serif font-bold tracking-wide group-hover:text-indigo-200 transition-colors">{title}</h3>
    </div>
  </div>
);

const ProductListPage = ({ category, onProductSelect, allProducts }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    let data = allProducts;
    if (category) data = allProducts.filter(p => p.category === category);
    setProducts(data);
    setLoading(false);
  }, [category, allProducts]);
  const title = category ? `${category}` : 'All Products';
  return (
    <div className="max-w-7xl mx-auto py-16 px-4 sm:px-8">
      <h1 className="text-4xl font-serif font-bold mb-12 text-center text-gray-900">{title}</h1>
      {loading ? <div className="text-center text-xl py-20 text-gray-500 animate-pulse">Loading amazing products...</div> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {products.map(product => <ProductCard key={product._id} product={product} onProductSelect={onProductSelect} />)}
          {products.length === 0 && <div className="col-span-full text-center text-gray-500 py-20 bg-gray-50 rounded-xl border border-gray-200"><p className="text-xl">No products found in this category yet.</p><p className="text-sm mt-2">Check back soon!</p></div>}
        </div>
      )}
    </div>
  );
};

const ProductCard = ({ product, onProductSelect }) => {
  // 1. Stock Check
  const stock = Number(product.stock) || 0;
  const isOutOfStock = stock <= 0;

  // 2. Price Calculations
  const originalPrice = Number(product?.price) || 0;
  const sellingPrice = Number(product?.discountedPrice) || originalPrice;
  const hasDiscount = sellingPrice < originalPrice;
  const discountPercent = hasDiscount 
    ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100) 
    : 0;

  return (
    <div 
      className={`group cursor-pointer flex flex-col h-full bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 ${isOutOfStock ? 'opacity-75' : ''}`}
      onClick={() => onProductSelect(product)}
    >
      <div className="bg-gray-200 relative overflow-hidden aspect-[3/4]">
        <img 
          src={product.imageUrls && product.imageUrls[0] ? product.imageUrls[0] : (product.imageUrl || 'https://placehold.co/600x800/E2E8F0/4A5568?text=No+Image')} 
          alt={product.name}
          className={`w-full h-full object-cover transition-opacity duration-300 ${isOutOfStock ? 'grayscale' : 'group-hover:opacity-90'}`}
          onError={(e) => e.target.src = 'https://placehold.co/600x800/E2E8F0/4A5568?text=Image+Error'}
        />
        
        {/* --- NEW: OUT OF STOCK OVERLAY --- */}
        {isOutOfStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
                <span className="bg-red-600 text-white font-bold px-4 py-2 rounded-lg uppercase tracking-wider text-sm shadow-lg border-2 border-white transform -rotate-12">
                    Out of Stock
                </span>
            </div>
        )}

        {/* Discount Badge (Only show if in stock) */}
        {!isOutOfStock && hasDiscount && (
           <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded shadow-md z-10">
              {discountPercent}% OFF
           </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white py-2 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-sm font-medium">
          {isOutOfStock ? 'View Details' : 'View Details'}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
          <h3 className="text-base font-semibold text-gray-900 truncate mb-1">{product.name}</h3>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">{product.category}</p>
          
          <div className="mt-auto flex items-center gap-2">
              <p className="text-lg font-bold text-indigo-900">
                  ₹{sellingPrice.toLocaleString('en-IN')}
              </p>
              {!isOutOfStock && hasDiscount && (
                  <p className="text-sm text-gray-400 line-through">
                  ₹{originalPrice.toLocaleString('en-IN')}
                  </p>
              )}
          </div>
          
          {/* Stock count for urgency (Optional) */}
          {stock > 0 && stock < 5 && (
              <p className="text-xs text-orange-600 font-bold mt-1">Only {stock} left!</p>
          )}
      </div>
    </div>
  );
};

const ProductDetailPage = ({ product, onAddToCart }) => {
  const [quantity, setQuantity] = useState(1);
  const [aiTips, setAiTips] = useState('');
  const [isLoadingAiTips, setIsLoadingAiTips] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const originalPrice = Number(product?.price) || 0;
  const sellingPrice = Number(product?.discountedPrice) || originalPrice;
  const hasDiscount = sellingPrice < originalPrice;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100) : 0;
  const images = product && product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls : (product?.imageUrl ? [product.imageUrl] : ['https://placehold.co/600x800/E2E8F0/4A5568?text=No+Image']);
  
  const stock = Number(product.stock) || 0; // Ensure number

  if (!product) return <div className="text-center py-20 text-xl">Product not found.</div>;

  const handleGetAiTips = async () => {
    setIsLoadingAiTips(true);
    setAiTips('');
    const prompt = `I have a "${product.name}". It's described as: "${product.description}". Give me 3 short, bullet-point styling tips.`;
    const tips = await callGeminiAPI(prompt);
    setAiTips(tips);
    setIsLoadingAiTips(false);
  };
  
  const getStockMessage = () => {
    if (stock > 5) return <p className="text-green-600 font-medium text-sm flex items-center gap-1">● In Stock</p>;
    if (stock > 0) return <p className="text-yellow-600 font-bold text-sm flex items-center gap-1">● Hurry up! Only {stock} left.</p>;
    return <p className="text-red-600 font-bold text-sm flex items-center gap-1">● Out of Stock</p>;
  };

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="max-w-7xl mx-auto py-16 px-4 sm:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
        <div className="space-y-6">
          <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-[3/4] shadow-lg group">
            <img src={images[currentImageIndex]} alt={product.name} className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://placehold.co/600x800/E2E8F0/4A5568?text=Image+Error'} />
            {hasDiscount && <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full font-bold shadow-lg z-10">{discountPercent}% OFF</div>}
            {images.length > 1 && <><button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 p-3 rounded-full hover:bg-white transition shadow-md opacity-0 group-hover:opacity-100"><ChevronLeft className="w-6 h-6 text-gray-800" /></button><button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 p-3 rounded-full hover:bg-white transition shadow-md opacity-0 group-hover:opacity-100"><ChevronRight className="w-6 h-6 text-gray-800" /></button></>}
          </div>
          {images.length > 1 && <div className="flex gap-4 overflow-x-auto pb-4 snap-x">{images.map((img, idx) => <button key={idx} onClick={() => setCurrentImageIndex(idx)} className={`flex-shrink-0 w-24 h-32 rounded-lg overflow-hidden border-2 transition-all snap-start ${currentImageIndex === idx ? 'border-indigo-600 ring-2 ring-indigo-100' : 'border-transparent hover:border-gray-300 opacity-70 hover:opacity-100'}`}><img src={img} alt="thumb" className="w-full h-full object-cover" /></button>)}</div>}
        </div>
        <div className="flex flex-col">
          <h1 className="text-4xl sm:text-5xl font-serif font-bold mb-3 text-gray-900 leading-tight">{product.name}</h1>
          <p className="text-sm text-gray-500 mb-8 uppercase tracking-widest font-semibold">{product.category}</p>
          <div className="flex items-end gap-4 mb-6 pb-6 border-b border-gray-100">
            <p className="text-4xl text-indigo-900 font-bold">₹{sellingPrice.toLocaleString('en-IN')}</p>
            {hasDiscount && <><p className="text-xl text-gray-400 line-through mb-1">₹{originalPrice.toLocaleString('en-IN')}</p><span className="mb-2 px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">SAVE {discountPercent}%</span></>}
          </div>
          <div className="mb-6">{getStockMessage()}</div>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed">{product.description}</p>
          <div className="mt-auto">
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button 
                  onClick={() => onAddToCart(product, 1)} 
                  disabled={stock <= 0} 
                  className={`w-full sm:w-auto flex-1 font-bold py-4 px-8 rounded-full transition-all shadow-lg flex items-center justify-center gap-2 ${stock <= 0 ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 text-white hover:bg-indigo-700 transform active:scale-95"}`}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
             </div>
            <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-2xl border border-indigo-100">
                <button onClick={handleGetAiTips} disabled={isLoadingAiTips} className="flex items-center gap-2 text-indigo-700 font-bold hover:text-indigo-900 disabled:opacity-50 disabled:cursor-not-allowed transition mb-2"><Sparkles size={20} /> {isLoadingAiTips ? 'Asking Stylist...' : 'Get AI Styling Tips'}</button>
                {aiTips && <div className="mt-3 text-sm text-indigo-900 whitespace-pre-line leading-relaxed animate-fadeIn">{aiTips}</div>}
                {!aiTips && !isLoadingAiTips && <p className="text-xs text-indigo-400">Click to get personalized fashion advice.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CartPage = ({ cart, onRemoveFromCart, onUpdateQuantity, navigateTo, setDiscountAmount, discountAmount }) => {
  const [coupon, setCoupon] = useState('');
  const subtotal = Array.isArray(cart) ? cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) : 0;
  
  const handleApplyCoupon = () => {
      if(coupon === 'raj5') { setDiscountAmount(subtotal * 0.05); alert("Coupon Applied! 5% Off"); }
      else if(coupon === 'RAMA20') { setDiscountAmount(subtotal * 0.20); alert("Coupon Applied! 20% Off"); }
      else { alert('Invalid coupon code'); setDiscountAmount(0); }
  };
  
  const total = Math.max(0, subtotal - discountAmount);

  return (
    <div className="max-w-6xl mx-auto py-16 px-4 sm:px-8">
        <h1 className="text-4xl font-serif font-bold mb-10 text-gray-900 border-b pb-4">Your Shopping Cart</h1>
        {(!cart || cart.length === 0) ? (
            <div className="text-center py-32 bg-gray-50 rounded-2xl border border-dashed border-gray-300"><ShoppingCart className="w-20 h-20 mx-auto mb-6 text-gray-300" /><p className="text-2xl font-medium text-gray-600 mb-8">Your cart is currently empty.</p><button onClick={() => navigateTo('products')} className="bg-indigo-600 text-white font-bold py-3 px-10 rounded-full hover:bg-indigo-700 transition-colors shadow-lg">Continue Shopping</button></div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-6">
                    {cart.map((item, index) => (
                        <div key={index} className="flex flex-col sm:flex-row gap-6 border p-6 rounded-2xl bg-white shadow-sm">
                            <div className="w-full sm:w-32 h-32 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden"><img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://placehold.co/300x300?text=No+Image'} /></div>
                            <div className="flex-1 flex flex-col justify-between">
                                <div><div className="flex justify-between items-start"><h3 className="font-bold text-xl text-gray-900">{item.name}</h3><button onClick={() => onRemoveFromCart(item.product?._id || item.product)} className="text-gray-400 hover:text-red-500 p-1"><Trash2 size={20} /></button></div><p className="text-indigo-600 font-bold text-lg mt-1">₹{item.price.toLocaleString('en-IN')}</p></div>
                                <div className="flex items-center justify-between mt-6"><div className="flex items-center border border-gray-300 rounded-lg overflow-hidden"><button onClick={() => onUpdateQuantity(item.product?._id || item.product, -1)} className="px-3 py-2 hover:bg-gray-100 disabled:opacity-50" disabled={item.quantity <= 1}><Minus size={14} /></button><span className="px-4 py-2 font-medium bg-gray-50">{item.quantity}</span><button onClick={() => onUpdateQuantity(item.product?._id || item.product, 1)} className="px-3 py-2 hover:bg-gray-100"><Plus size={14} /></button></div></div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="lg:col-span-1">
                    <div className="bg-gray-50 p-8 rounded-2xl sticky top-24 shadow-sm border border-gray-100">
                        <h2 className="text-2xl font-bold mb-8 text-gray-900">Order Summary</h2>
                        <div className="flex gap-3 mb-8"><input type="text" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow" /><button onClick={handleApplyCoupon} className="bg-gray-900 text-white font-bold px-6 rounded-xl hover:bg-black transition-colors">Apply</button></div>
                        <div className="space-y-4 mb-8 text-gray-600">
                            <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span></div>
                            <div className="flex justify-between text-green-600"><span>Shipping</span><span className="font-medium">FREE</span></div>
                            {discountAmount > 0 && <div className="flex justify-between text-green-600 font-medium py-2 border-t border-dashed border-gray-300"><span>Discount</span><span>- ₹{discountAmount.toLocaleString('en-IN')}</span></div>}
                        </div>
                        <div className="flex justify-between text-2xl font-bold border-t border-gray-200 pt-6 mt-4 text-gray-900"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>
                        <button className="w-full bg-indigo-600 text-white font-bold py-4 mt-8 rounded-xl hover:bg-indigo-700 transition-all shadow-lg" onClick={() => navigateTo('checkout')}>Proceed to Checkout</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

const CheckoutPage = ({ cart, onPlaceOrder, navigateTo, discountAmount }) => {
    const [details, setDetails] = useState({ customerName: '', email: '', phone: '', address: '', city: '', pincode: '' });
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const finalTotal = Math.max(0, subtotal - (discountAmount || 0));

    const handleSubmit = (e) => {
        e.preventDefault();
        const fullAddress = `${details.address}, ${details.city}, ${details.pincode}`;
        onPlaceOrder({ ...details, address: fullAddress, paymentMethod: 'Online Payment' });
    };

    return (
        <div className="max-w-4xl mx-auto py-16 px-4">
            <button onClick={() => navigateTo('cart')} className="flex items-center gap-2 text-gray-500 mb-6 hover:text-gray-900"><ChevronLeft size={20}/> Back to Cart</button>
            <h1 className="text-3xl font-serif font-bold mb-8 text-gray-900">Secure Checkout</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <h2 className="text-xl font-bold mb-4">Shipping Details</h2>
                    <input required placeholder="Full Name" className="w-full border p-3 rounded-lg" onChange={e => setDetails({...details, customerName: e.target.value})} />
                    <input required placeholder="Email Address" className="w-full border p-3 rounded-lg" onChange={e => setDetails({...details, email: e.target.value})} />
                    <input required placeholder="Phone Number" className="w-full border p-3 rounded-lg" onChange={e => setDetails({...details, phone: e.target.value})} />
                    <input required placeholder="Street Address" className="w-full border p-3 rounded-lg" onChange={e => setDetails({...details, address: e.target.value})} />
                    <div className="flex gap-4"><input required placeholder="City" className="w-full border p-3 rounded-lg" onChange={e => setDetails({...details, city: e.target.value})} /><input required placeholder="Pincode" className="w-full border p-3 rounded-lg" onChange={e => setDetails({...details, pincode: e.target.value})} /></div>
                    <div className="pt-6">
                        <h2 className="text-xl font-bold mb-4">Payment</h2>
                        <div className="border p-4 rounded-lg bg-indigo-50 border-indigo-200 flex flex-col gap-3">
                            <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full bg-indigo-600 ring-2 ring-indigo-300"></div><span className="font-bold text-indigo-900">Online Payment (Simulated)</span></div>
                        </div>
                    </div>
                    <button className="w-full bg-indigo-600 text-white font-bold py-4 mt-4 rounded-xl hover:bg-indigo-700 shadow-lg flex justify-between px-6"><span>Pay Now</span><span>₹{finalTotal.toLocaleString('en-IN')}</span></button>
                </form>
                <div className="bg-gray-50 p-6 rounded-xl h-fit border border-gray-100">
                    <h3 className="font-bold mb-4 text-lg">Order Summary</h3>
                    <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">{cart.map((item, i) => (<div key={i} className="flex justify-between text-sm"><span className="text-gray-600">{item.quantity}x {item.name}</span><span className="font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span></div>))}</div>
                    <div className="border-t border-gray-200 pt-4 space-y-2">
                        <div className="flex justify-between text-gray-500 text-sm"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
                        {discountAmount > 0 && <div className="flex justify-between text-green-600 text-sm font-medium"><span>Discount</span><span>- ₹{discountAmount.toLocaleString('en-IN')}</span></div>}
                        <div className="flex justify-between font-bold text-xl text-gray-900 pt-2 border-t border-gray-200 mt-2"><span>Total</span><span>₹{finalTotal.toLocaleString('en-IN')}</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const OrderSuccessPage = ({ order, navigateTo }) => (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
        <div className="bg-green-100 p-6 rounded-full mb-6"><CheckCircle className="w-16 h-16 text-green-600" /></div>
        <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">Order Placed Successfully!</h1>
        <p className="text-gray-500 mb-8 max-w-md">Thank you for shopping with RamaArt. We have received your order and will begin processing it right away.</p>
        <div className="bg-gray-50 p-6 rounded-xl w-full max-w-md mb-8 text-left border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Order ID</p>
            <p className="font-mono font-bold text-gray-900 mb-4">{order?._id || "Processing..."}</p>
            <div className="flex justify-between font-bold text-lg border-t pt-4"><span>Total Amount</span><span>₹{order?.totalAmount?.toLocaleString('en-IN')}</span></div>
        </div>
        <button onClick={() => navigateTo('home')} className="bg-indigo-600 text-white font-bold py-3 px-10 rounded-full hover:bg-indigo-700 shadow-lg flex items-center gap-2">Continue Shopping <ArrowRight size={20}/></button>
    </div>
);

// --- NEW COMPONENT: VISUAL ORDER TRACKER ---
const OrderTracker = ({ status }) => {
    const steps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    const currentStep = steps.indexOf(status);
    
    // Handle Cancelled Status specifically
    if (status === 'Cancelled') {
        return (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-center font-bold border border-red-200 mb-6">
                🚫 This Order has been Cancelled
            </div>
        );
    }

    return (
        <div className="w-full py-6">
            <div className="flex items-center justify-between relative z-10">
                {steps.map((step, i) => {
                    const completed = i <= currentStep;
                    const current = i === currentStep;
                    
                    return (
                        <div key={step} className="flex flex-col items-center flex-1 relative">
                            {/* The Dot */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                                completed ? "bg-green-600 border-green-600 text-white" : "bg-white border-gray-300 text-gray-300"
                            }`}>
                                {completed ? <CheckCircle size={16} /> : <div className="w-2 h-2 bg-gray-300 rounded-full" />}
                            </div>
                            
                            {/* The Label */}
                            <p className={`text-xs mt-2 font-medium ${completed ? "text-green-700" : "text-gray-400"}`}>
                                {step}
                            </p>

                            {/* The Line (Connecting bars) */}
                            {i < steps.length - 1 && (
                                <div className="absolute top-4 left-1/2 w-full h-1 -z-10">
                                    <div className={`h-full w-full ${
                                        i < currentStep ? "bg-green-600" : "bg-gray-200"
                                    }`}></div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// --- UPDATED: MY ORDERS PAGE (With Tracker & Bill View) ---
const MyOrdersPage = ({ navigateTo, token }) => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await fetch(`${API_URL}/orders/myorders`, {
                    headers: { 'x-auth-token': token }
                });
                if (res.ok) setOrders(await res.json());
            } catch (err) { console.error(err); }
        };
        fetchOrders();
    }, [token]);

    const handleDeleteOrder = async (id) => {
        if(!window.confirm("Delete this order record?")) return;
        try {
            await fetch(`${API_URL}/orders/${id}`, { method: 'DELETE', headers: { 'x-auth-token': token } });
            setOrders(orders.filter(o => o._id !== id));
        } catch (err) { alert("Failed to delete"); }
    };

    return (
        <div className="max-w-4xl mx-auto py-16 px-4">
            <h1 className="text-3xl font-serif font-bold mb-8 text-gray-900">My Orders</h1>
            
            {orders.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500 text-lg">You haven't placed any orders yet.</p>
                    <button onClick={() => navigateTo('products')} className="mt-4 text-indigo-600 font-bold hover:underline">Start Shopping</button>
                </div>
            ) : (
                <div className="space-y-10">
                    {orders.map(order => (
                        <div key={order._id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                            
                            {/* Order Header */}
                            <div className="bg-gray-50 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Order Placed</p>
                                    <p className="text-sm font-bold text-gray-900">{new Date(order.date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Order ID</p>
                                    <p className="text-sm font-mono text-gray-700">#{order._id.slice(-8).toUpperCase()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Total Amount</p>
                                    <p className="text-sm font-bold text-indigo-900">₹{order.totalAmount.toLocaleString('en-IN')}</p>
                                </div>
                            </div>

                            <div className="p-6">
                                {/* 1. The Tracking Bar */}
                                <OrderTracker status={order.status} />

                                {/* 2. The Bill / Item List */}
                                <div className="mt-8">
                                    <h4 className="text-sm font-bold text-gray-900 mb-4 border-b pb-2">Order Summary</h4>
                                    <div className="space-y-3">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="flex justify-between items-center text-sm">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
                                                        {/* Assuming item populated, else generic icon */}
                                                        <Package size={24} className="m-auto mt-3 text-gray-400"/>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{item.name}</p>
                                                        <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <p className="font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 3. Shipping Address Summary */}
                                <div className="mt-6 bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
                                    <p className="font-bold text-gray-900 mb-1">Delivery To:</p>
                                    <p>{order.customerName}</p>
                                    <p>{order.address}</p>
                                    <p>Phone: {order.phone}</p>
                                </div>

                                {/* Actions */}
                                <div className="mt-6 flex justify-end gap-4 pt-4 border-t border-gray-100">
                                    <button 
                                        onClick={() => handleDeleteOrder(order._id)} 
                                        className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                                    >
                                        <Trash2 size={16} /> Delete Order
                                    </button>
                                    {order.status === 'Delivered' && (
                                        <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center gap-1">
                                            <ArrowRight size={16} /> Buy Again
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const LoginPage = ({ onLoginSuccess, navigateTo, onCartFetch }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.token);
        onCartFetch(data.token);
        if (email === 'ravalraj212@gmail.com') window.location.href = 'http://localhost:5174';
        else { navigateTo('home'); window.location.reload(); }
      } else alert(data.msg || 'Login failed');
    } catch (err) { alert('Error connecting'); }
    setLoading(false);
  };
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4"><div className="max-w-md w-full bg-white p-10 rounded-2xl shadow-xl"><h1 className="text-4xl font-serif font-bold text-center mb-2 text-gray-900">Welcome Back</h1><form onSubmit={handleSubmit} className="space-y-6 mt-8"><input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 border rounded-xl" required /><input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 border rounded-xl" required /><button disabled={loading} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg">{loading ? 'Signing In...' : 'Sign In'}</button></form><p className="text-center mt-8 text-gray-600">No account? <button onClick={() => navigateTo('register')} className="text-indigo-600 font-bold">Sign Up</button></p></div></div>
  );
};

const RegisterPage = ({ navigateTo }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, email, password }) });
      if (res.ok) { alert('Registered!'); navigateTo('login'); } else alert('Failed');
    } catch (err) { alert('Error connecting'); }
    setLoading(false);
  };
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4"><div className="max-w-md w-full bg-white p-10 rounded-2xl shadow-xl"><h1 className="text-4xl font-serif font-bold text-center mb-2 text-gray-900">Create Account</h1><form onSubmit={handleSubmit} className="space-y-6 mt-8"><input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-4 border rounded-xl" required /><input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 border rounded-xl" required /><input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 border rounded-xl" required /><button disabled={loading} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg">{loading ? 'Creating...' : 'Sign Up'}</button></form><p className="text-center mt-8 text-gray-600">Have an account? <button onClick={() => navigateTo('login')} className="text-indigo-600 font-bold">Log In</button></p></div></div>
  );
};

const Footer = ({ navigateTo, viewCategory }) => (
  <footer className="bg-gray-900 text-gray-400 py-16 px-4 sm:px-8 mt-auto"><div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 mb-12"><div className="col-span-2 md:col-span-1"><h3 className="text-2xl font-serif font-bold text-white mb-6">RamaArt</h3><p className="text-sm leading-relaxed text-gray-500">Bringing the authentic fabric of tradition to the modern world.</p></div><div><h3 className="text-lg font-bold text-white mb-6">Shop</h3><ul className="space-y-3 text-sm"><li><button onClick={() => navigateTo('products')} className="hover:text-white">All Products</button></li><li><button onClick={() => viewCategory('Womenswear')} className="hover:text-white">Women</button></li></ul></div></div><div className="max-w-6xl mx-auto border-t border-gray-800 pt-8 text-center text-xs text-gray-600"><p>&copy; {new Date().getFullYear()} RamaArt.</p></div></footer>
);