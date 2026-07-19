import React, { useState } from "react";
import { 
  ShoppingBag, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  ArrowRight, 
  CheckCircle, 
  Search, 
  X, 
  Smartphone,
  Trash2,
  Clock,
  Share2,
  MessageCircle,
  Check
} from "lucide-react";
import { Order, InventoryItem } from "../types";

interface StorefrontProps {
  orders: Order[];
  inventory: InventoryItem[];
  customizer?: any;
  dispatches?: any[];
  onRefreshInventory: () => void;
  onOrderPlaced: (newOrder: Order) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Storefront({ 
  orders, 
  inventory = [], 
  customizer,
  dispatches = [],
  onRefreshInventory, 
  onOrderPlaced, 
  activeTab, 
  setActiveTab 
}: StorefrontProps) {
  const [storeView, setStoreView] = useState<"home" | "product" | "checkout" | "tracking">("home");
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
  
  // Shopping cart state
  const [cart, setCart] = useState<{ product: InventoryItem; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Checkout form state
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState("Mobile Money");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<Order | null>(null);
  
  // Tracking search state
  const [trackingId, setTrackingId] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingError, setTrackingError] = useState("");

  const [shareSuccess, setShareSuccess] = useState<string | null>(null);

  const handleShareProduct = async (product: InventoryItem) => {
    const shareData = {
      title: product.name,
      text: `Check out ${product.name} at ${customizer?.storeName || "Bright Tach"}: ZMW ${product.price.toLocaleString()}. ${product.desc}`,
      url: window.location.origin
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.title} - ZMW ${product.price.toLocaleString()} - ${shareData.text} ${shareData.url}`);
        setShareSuccess(product.name);
        setTimeout(() => setShareSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const addToCart = (product: InventoryItem, qty: number = 1) => {
    const existingIndex = cart.findIndex(item => item.product.name === product.name);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += qty;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: qty }]);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (productName: string) => {
    setCart(cart.filter(item => item.product.name !== productName));
  };

  const updateCartQty = (productName: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productName);
      return;
    }
    setCart(cart.map(item => item.product.name === productName ? { ...item, quantity: newQty } : item));
  };

  const cartSubtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName || !checkoutPhone || cart.length === 0) return;
    
    setPlacingOrder(true);
    
    // Construct single consolidated order content or the primary cart item
    const primaryItem = cart[0];
    const productSummary = cart.length === 1 
      ? primaryItem.product.name 
      : `${primaryItem.product.name} + ${cart.length - 1} other item(s)`;

    const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: checkoutName,
          phone: checkoutPhone,
          product: productSummary,
          quantity: totalQty,
          totalAmount: cartSubtotal,
          deliveryAddress: checkoutAddress,
          paymentMethod: checkoutPaymentMethod,
          orderNotes: checkoutNotes
        })
      });

      if (response.ok) {
        const newOrder = await response.json();
        onOrderPlaced(newOrder);
        setOrderConfirmation(newOrder);
        setCart([]);
        setStoreView("checkout");
        // Clear inputs
        setCheckoutName("");
        setCheckoutPhone("");
        setCheckoutAddress("");
        setCheckoutNotes("");
      }
    } catch (err) {
      console.error("Error creating order:", err);
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingError("");
    const matched = orders.find(o => o.id.toUpperCase() === trackingId.trim().toUpperCase());
    if (matched) {
      setTrackedOrder(matched);
    } else {
      setTrackedOrder(null);
      setTrackingError("Invalid Order ID. Check format (e.g. RECEIPT-1024) or view the Business Dashboard to see active IDs.");
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 font-sans pb-16">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => { setStoreView("home"); setSelectedProduct(null); }}
          >
            <Smartphone className="h-6 w-6 text-orange-500" />
            <div>
              <h1 className="text-lg font-bold tracking-tight">{customizer?.storeName || "Bright Tach"}</h1>
              <p className="text-[10px] text-slate-400 font-mono">{customizer?.address || "Simon Mwewa Lane New Market"}</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <button 
              onClick={() => { setStoreView("home"); setSelectedProduct(null); }}
              className={`hover:text-orange-400 transition-colors ${storeView === "home" ? "text-orange-500" : ""}`}
            >
              Shop Catalog
            </button>
            <button 
              onClick={() => { setStoreView("tracking"); setTrackingError(""); }}
              className={`hover:text-orange-400 transition-colors ${storeView === "tracking" ? "text-orange-500" : ""}`}
            >
              Track Order
            </button>
            <a href="#contact" className="hover:text-orange-400 transition-colors">Contact Us</a>
          </nav>

          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsCartOpen(true)} 
              className="relative p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors"
            >
              <ShoppingBag className="h-5 w-5 text-orange-400" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Storefront Area */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {storeView === "home" && !selectedProduct && (
          <div>
            {/* Elegant Hero Banner */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white rounded-2xl p-6 md:p-12 mb-10 relative overflow-hidden shadow-xl border border-slate-800">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -z-10"></div>
              <div className="absolute bottom-0 left-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10"></div>
              
              <div className="max-w-xl">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20 mb-4">
                  Official Storefront
                </span>
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
                  {customizer?.storeName || "Your Trusted Electronics Partner"}
                </h2>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
                  {customizer?.heroText || "Bright Tach & Accessories brings you 100% genuine, premium electronics with verified IMEI codes, fast local delivery, and secure Mobile Money support."}
                </p>
                
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => {
                      const featured = inventory[0] || { name: "No items", price: 0, stock: 0, desc: "Catalog loading..." }; // Pixel 6
                      setSelectedProduct(featured);
                      setStoreView("product");
                    }}
                    className="px-5 py-2.5 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors flex items-center space-x-2"
                  >
                    <span>View Featured: Pixel 6</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => {
                      setStoreView("tracking");
                      setTrackingError("");
                    }}
                    className="px-5 py-2.5 bg-slate-800 text-slate-200 border border-slate-700 font-medium rounded-lg hover:bg-slate-700 transition-colors"
                  >
                    Track Existing Order
                  </button>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-sm">
                <div className="p-3 bg-orange-50 text-orange-500 rounded-lg">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">100% Genuine Products</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Every device verified with strict IMEI registration.</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-sm">
                <div className="p-3 bg-blue-50 text-blue-500 rounded-lg">
                  <CreditCard className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">Secure Mobile Money</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Pay safely via Airtel or MTN Mobile Money.</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-sm">
                <div className="p-3 bg-green-50 text-green-500 rounded-lg">
                  <Truck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">Fast Local Delivery</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Dispatched instantly from Shop B33 in New Market.</p>
                </div>
              </div>
            </div>

            {/* Product Catalog Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-800">Our Premium Catalog</h3>
              <span className="text-xs text-slate-500 font-mono">{inventory.length} Items Available</span>
            </div>

            {/* Product Catalog Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {inventory.map((product) => (
                <div 
                  key={product.name}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="p-6 bg-slate-900 text-white relative flex flex-col justify-between aspect-video select-none overflow-hidden">
                    {product.image ? (
                      <div className="absolute inset-0 z-0">
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="w-full h-full object-cover opacity-50"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent"></div>
                      </div>
                    ) : null}
                    <div className="flex justify-between items-start relative z-10">
                      <Smartphone className="h-8 w-8 text-orange-400" />
                      {product.stock <= 5 && (
                        <span className="bg-orange-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                          Low Stock
                        </span>
                      )}
                    </div>
                    <div className="relative z-10">
                      <span className="text-[10px] uppercase tracking-wider text-slate-300 font-mono">
                        {product.imei !== "N/A" ? "IMEI Registered" : "Accessory"}
                      </span>
                      <h4 className="text-lg font-bold leading-snug tracking-tight mt-1 truncate">{product.name}</h4>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-2xl font-black text-slate-950 font-mono">
                          ZMW {product.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs line-clamp-3 mb-4 leading-relaxed">
                        {product.desc}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedProduct(product);
                          setStoreView("product");
                        }}
                        className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 font-medium text-xs rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Details
                      </button>
                      <button 
                        onClick={() => addToCart(product)}
                        className="flex-1 px-3 py-2 bg-orange-500 text-white font-medium text-xs rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center space-x-1"
                      >
                        <ShoppingBag className="h-3 w-3" />
                        <span>Add to Cart</span>
                      </button>
                      <button 
                        onClick={() => handleShareProduct(product)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg transition-colors"
                        title="Share Product"
                      >
                        {shareSuccess === product.name ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Share2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Product Details View */}
        {storeView === "product" && selectedProduct && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-10 shadow-sm">
            <button 
              onClick={() => setStoreView("home")}
              className="text-slate-500 text-xs hover:text-orange-500 flex items-center space-x-1 mb-6"
            >
              <span>← Back to Catalog</span>
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-slate-900 rounded-xl p-8 text-white flex flex-col justify-between aspect-square min-h-[300px] relative overflow-hidden">
                {selectedProduct.image ? (
                  <div className="absolute inset-0 z-0">
                    <img 
                      src={selectedProduct.image} 
                      alt={selectedProduct.name} 
                      className="w-full h-full object-cover opacity-60"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/30 to-transparent"></div>
                  </div>
                ) : null}
                <div className="flex justify-between items-start relative z-10">
                  <Smartphone className="h-16 w-16 text-orange-400" />
                  <span className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">
                    Brand New
                  </span>
                </div>
                <div className="relative z-10">
                  <span className="text-xs uppercase tracking-wider text-slate-300 font-mono">Genuine Electronics</span>
                  <h3 className="text-3xl font-bold mt-2 leading-tight">{selectedProduct.name}</h3>
                  <p className="text-orange-400 text-xl font-bold font-mono mt-4">
                    ZMW {selectedProduct.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">{selectedProduct.name}</h3>
                  <div className="inline-flex items-center space-x-2 text-xs bg-slate-100 px-2.5 py-1 rounded-md text-slate-700 font-mono mb-4">
                    <span>IMEI Number:</span>
                    <span className="font-bold text-slate-900">{selectedProduct.imei}</span>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    {selectedProduct.desc}
                  </p>

                  <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <h5 className="font-semibold text-slate-800 text-xs">Device Authenticity & Highlights</h5>
                    <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                      <li>Guaranteed 100% Genuine retail hardware</li>
                      <li>Bright Tach certified local serial validation</li>
                      <li>Supports all local networks (Airtel, MTN, Zamtel)</li>
                    </ul>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex items-center space-x-3">
                  <button 
                    onClick={() => addToCart(selectedProduct)}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add to Shopping Cart</span>
                  </button>

                  <button 
                    onClick={() => handleShareProduct(selectedProduct)}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2"
                    title="Share to Social Media"
                  >
                    {shareSuccess === selectedProduct.name ? (
                      <>
                        <Check className="h-4 w-4 text-green-600" />
                        <span className="text-xs text-green-700 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        <span className="text-xs">Share</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this genuine electronic accessory: ${selectedProduct.name} (ZMW ${selectedProduct.price}) available at Bright Tach!`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-green-50 hover:bg-green-100 border border-green-200 text-green-600 rounded-lg transition-colors flex items-center justify-center"
                    title="Share directly to WhatsApp"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Checkout Confirmation Panel */}
        {storeView === "checkout" && orderConfirmation && (
          <div className="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center">
            <div className="inline-flex p-3 bg-green-50 text-green-500 rounded-full mb-4">
              <CheckCircle className="h-12 w-12" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Order Placed Successfully!</h3>
            <p className="text-slate-500 text-sm mb-6">
              Thank you for shopping with Bright Tach & Accessories. Your invisible automation assistant is now logging this order to Google Sheets.
            </p>

            <div className="bg-slate-50 rounded-lg p-5 border border-slate-100 mb-6 font-mono text-left space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Receipt ID:</span>
                <span className="font-bold text-slate-900">{orderConfirmation.id}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Customer:</span>
                <span className="font-medium text-slate-800">{orderConfirmation.customerName}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Item summary:</span>
                <span className="font-medium text-slate-800 truncate max-w-[200px]">{orderConfirmation.product}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Total:</span>
                <span className="font-bold text-slate-900">ZMW {orderConfirmation.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-slate-200">
                <span className="text-slate-500">MoMo Phone:</span>
                <span className="font-bold text-slate-900">{orderConfirmation.phone}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button 
                onClick={() => {
                  setTrackingId(orderConfirmation.id);
                  setTrackedOrder(orderConfirmation);
                  setStoreView("tracking");
                }}
                className="w-full px-4 py-2 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-colors"
              >
                Track Order Progress
              </button>
              <button 
                onClick={() => {
                  setOrderConfirmation(null);
                  setStoreView("home");
                }}
                className="w-full px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition-colors"
              >
                Back to Shop
              </button>
            </div>
          </div>
        )}

        {/* Tracking Page View */}
        {storeView === "tracking" && (
          <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
            <h3 className="text-2xl font-bold text-slate-900 mb-2 text-center">Track Your Order</h3>
            <p className="text-slate-500 text-sm mb-6 text-center">
              Enter your unique Order Receipt ID to check real-time status updates from our dispatch team.
            </p>

            <form onSubmit={handleTrackOrder} className="flex space-x-2 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  placeholder="e.g. RECEIPT-1024"
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-mono uppercase"
                  required
                />
              </div>
              <button 
                type="submit"
                className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm rounded-lg transition-colors shadow-sm"
              >
                Track Order
              </button>
            </form>

            {trackingError && (
              <div className="bg-orange-50 border border-orange-200 text-orange-700 p-4 rounded-lg text-xs leading-relaxed">
                {trackingError}
              </div>
            )}

            {/* Live Progress Stepper */}
            {trackedOrder && (
              <div className="border-t border-slate-100 pt-8 animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">Real-Time Log</span>
                    <h4 className="text-sm font-bold text-slate-800 font-mono">{trackedOrder.id}</h4>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <span className="text-xs text-slate-500 mr-2">Status:</span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
                      ${trackedOrder.status === "Pending" ? "bg-amber-100 text-amber-800" : ""}
                      ${trackedOrder.status === "Processing" ? "bg-blue-100 text-blue-800" : ""}
                      ${trackedOrder.status === "Shipped" ? "bg-orange-100 text-orange-800" : ""}
                      ${trackedOrder.status === "Delivered" ? "bg-green-100 text-green-800" : ""}
                    `}>
                      {trackedOrder.status}
                    </span>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="relative py-6">
                  {/* Background line */}
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 rounded"></div>
                  
                  {/* Fill progress line */}
                  <div 
                    className="absolute top-1/2 left-0 h-1 bg-orange-500 -translate-y-1/2 rounded transition-all duration-500"
                    style={{ 
                      width: 
                        trackedOrder.status === "Pending" ? "12%" : 
                        trackedOrder.status === "Processing" ? "45%" : 
                        trackedOrder.status === "Shipped" ? "78%" : "100%" 
                    }}
                  ></div>

                  <div className="relative flex justify-between">
                    {/* Stepper 1: Pending */}
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 z-10 transition-colors
                        ${["Pending", "Processing", "Shipped", "Delivered"].includes(trackedOrder.status)
                          ? "bg-orange-500 border-orange-500 text-white" 
                          : "bg-white border-slate-300 text-slate-400"}
                      `}>
                        1
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 mt-2">Pending</span>
                      <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Order received</span>
                    </div>

                    {/* Stepper 2: Processing */}
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 z-10 transition-colors
                        ${["Processing", "Shipped", "Delivered"].includes(trackedOrder.status)
                          ? "bg-orange-500 border-orange-500 text-white" 
                          : "bg-white border-slate-300 text-slate-400"}
                      `}>
                        2
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 mt-2">Processing</span>
                      <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Item preparation</span>
                    </div>

                    {/* Stepper 3: Shipped */}
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 z-10 transition-colors
                        ${["Shipped", "Delivered"].includes(trackedOrder.status)
                          ? "bg-orange-500 border-orange-500 text-white" 
                          : "bg-white border-slate-300 text-slate-400"}
                      `}>
                        3
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 mt-2">Shipped</span>
                      <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Courier transit</span>
                    </div>

                    {/* Stepper 4: Delivered */}
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 z-10 transition-colors
                        ${trackedOrder.status === "Delivered"
                          ? "bg-green-600 border-green-600 text-white" 
                          : "bg-white border-slate-300 text-slate-400"}
                      `}>
                        4
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 mt-2">Delivered</span>
                      <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Completed</span>
                    </div>
                  </div>
                </div>

                {/* Dynamic Zambian Logistics Transit Details */}
                {(() => {
                  const matchingDispatch = dispatches?.find(d => d.orderId === trackedOrder.id);
                  if (matchingDispatch) {
                    return (
                      <div className="mt-6 border border-orange-200 bg-orange-50/40 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-orange-600 font-mono">Zambian Logistics Service</span>
                            <h5 className="text-xs font-black text-slate-900">{matchingDispatch.carrier}</h5>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-orange-100 text-orange-800 border border-orange-200">
                            {matchingDispatch.progress}% Transit
                          </span>
                        </div>
                        
                        <div className="space-y-1.5 text-xs">
                          <p className="text-slate-700 leading-relaxed">
                            <strong className="text-slate-900">Current Milestone:</strong> {matchingDispatch.status}
                          </p>
                          <p className="text-slate-500 font-mono text-[10px]">
                            <strong className="text-slate-700">Waybill Notes:</strong> {matchingDispatch.details}
                          </p>
                        </div>

                        {/* Interactive transit checkpoints timeline */}
                        <div className="relative pl-4 space-y-3.5 border-l border-orange-300">
                          {matchingDispatch.checkpoints?.map((checkpoint: string, idx: number) => {
                            const isPassed = idx <= matchingDispatch.step;
                            return (
                              <div key={idx} className="relative">
                                {/* Dot indicator */}
                                <div className={`absolute -left-[20.5px] top-1 h-2.5 w-2.5 rounded-full border-2 
                                  ${isPassed ? "bg-orange-500 border-orange-500" : "bg-white border-orange-300"}`} />
                                <span className={`text-[11px] font-medium leading-tight block
                                  ${isPassed ? "text-slate-900 font-bold" : "text-slate-400"}`}>
                                  {checkpoint}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

                <div className="mt-8 bg-slate-50 border border-slate-100 p-4 rounded-lg space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Customer:</span>
                    <span className="text-slate-800 font-semibold">{trackedOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Device:</span>
                    <span className="text-slate-800 font-semibold">{trackedOrder.product}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Shipping To:</span>
                    <span className="text-slate-800 font-semibold">{trackedOrder.deliveryAddress}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Contact Info & Physical Address Section */}
        <section id="contact" className="mt-20 border-t border-slate-200 pt-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <span className="text-orange-500 text-xs font-bold font-mono tracking-wider uppercase">Contact Center</span>
              <h3 className="text-2xl font-black text-slate-900 mt-2 mb-4">{customizer?.storeName || "Bright Tach & Accessories"}</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                Have a question or want to chat with us directly? You can reach us instantly. We are open Monday to Saturday from 8:00 AM to 6:00 PM.
              </p>

              <div className="space-y-4">
                <div className="flex items-start space-x-3 text-slate-700">
                  <MapPin className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-slate-900">Physical Store Location</p>
                    <p className="text-slate-600 text-xs mt-0.5">{customizer?.address || "Simon Mwewa Lane New Market, Shop B33, Lusaka, Zambia"}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-slate-700">
                  <Phone className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-slate-900">Phone & Mobile Money</p>
                    <p className="text-slate-600 text-xs mt-0.5">{customizer?.phone || "0979762983"} (registered to {customizer?.owner || "Bright Chinyanta"})</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-slate-700">
                  <Mail className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-slate-900">Email Address</p>
                    <p className="text-slate-600 text-xs mt-0.5">{customizer?.email || "chinyantabright98@gmail.com"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-6 md:p-8 relative overflow-hidden border border-slate-800">
              <h4 className="text-lg font-bold mb-2">Simulate WhatsApp Instant Chat</h4>
              <p className="text-slate-300 text-xs leading-relaxed mb-6">
                Need answers right now? Try opening our fully interactive **Mobile App Simulator** from the navigation hub. Inside, you can converse directly with our automated **Gemini AI chatbot** who knows our physical inventory, pricing, and specs!
              </p>
              
              <button 
                onClick={() => {
                  // Switch navigation parent tab to the Mobile App Simulator (Tab #2)
                  setActiveTab("mobile");
                }}
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <span>Launch Mobile AI Chatbot</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Shopping Cart Slide-out Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end transition-opacity">
          <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl animate-slide-in">
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-5 w-5 text-orange-500" />
                  <h3 className="font-bold text-slate-900 text-lg">Your Cart</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-slate-100 rounded-full">
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-20 text-slate-500 space-y-4">
                  <ShoppingBag className="h-12 w-12 mx-auto text-slate-300" />
                  <p className="text-sm">Your shopping cart is currently empty.</p>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.product.name} className="flex items-start justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex-1 min-w-0 pr-4">
                        <h4 className="font-semibold text-slate-800 text-xs truncate">{item.product.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">IMEI: {item.product.imei}</p>
                        <p className="text-slate-900 font-semibold font-mono text-xs mt-2">
                          ZMW {item.product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>

                      <div className="flex flex-col items-end space-y-2">
                        <button 
                          onClick={() => removeFromCart(item.product.name)}
                          className="p-1 text-slate-400 hover:text-red-500 rounded-md hover:bg-slate-100 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                        <div className="flex items-center border border-slate-200 rounded bg-white">
                          <button 
                            onClick={() => updateCartQty(item.product.name, item.quantity - 1)}
                            className="px-2 py-0.5 text-xs hover:bg-slate-100"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold text-slate-700 font-mono">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQty(item.product.name, item.quantity + 1)}
                            className="px-2 py-0.5 text-xs hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50">
                <div className="flex justify-between items-baseline mb-4">
                  <span className="text-slate-500 text-sm font-medium">Subtotal</span>
                  <span className="text-xl font-bold text-slate-900 font-mono">
                    ZMW {cartSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      setIsCartOpen(false);
                      setStoreView("checkout");
                    }}
                    className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="w-full py-2 bg-white text-slate-700 font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-xs"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Section in Main Page */}
      {storeView === "checkout" && !orderConfirmation && (
        <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Secure Store Checkout</h3>
          <p className="text-slate-500 text-sm mb-6">
            Enter your details below to place your order. Payments are completed safely via Mobile Money.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Full Name</label>
                  <input 
                    type="text"
                    value={checkoutName}
                    onChange={(e) => setCheckoutName(e.target.value)}
                    placeholder="e.g. Borniface Lungu"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Phone Number (MoMo)</label>
                    <input 
                      type="tel"
                      value={checkoutPhone}
                      onChange={(e) => setCheckoutPhone(e.target.value)}
                      placeholder="e.g. 0979762983"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Payment Network</label>
                    <select
                      value={checkoutPaymentMethod}
                      onChange={(e) => setCheckoutPaymentMethod(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                    >
                      <option value="Mobile Money (Airtel)">Airtel Mobile Money</option>
                      <option value="Mobile Money (MTN)">MTN Mobile Money</option>
                      <option value="Mobile Money (Zamtel)">Zamtel Kwacha</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Delivery Address</label>
                  <input 
                    type="text"
                    value={checkoutAddress}
                    onChange={(e) => setCheckoutAddress(e.target.value)}
                    placeholder="e.g. Simon Mwewa Lane New Market, Shop B33, Lusaka"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Order Notes (Optional)</label>
                  <textarea 
                    value={checkoutNotes}
                    onChange={(e) => setCheckoutNotes(e.target.value)}
                    placeholder="Specify special delivery instructions or requests here."
                    rows={3}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={placingOrder || cart.length === 0}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {placingOrder ? (
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 animate-spin" />
                      <span>Logging Order...</span>
                    </div>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      <span>Place Order & Log Row</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Side summary of order items */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 h-fit space-y-4">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Your Items</h4>
              
              {cart.length === 0 ? (
                <p className="text-xs text-slate-500">Your cart is empty. Back to catalog.</p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.product.name} className="text-xs flex justify-between">
                      <span className="text-slate-600 truncate max-w-[130px]">
                        {item.product.name} <span className="font-mono text-[10px] text-slate-400">x{item.quantity}</span>
                      </span>
                      <span className="font-semibold text-slate-800">
                        ZMW {(item.product.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}

                  <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline">
                    <span className="text-xs font-semibold text-slate-700">Total</span>
                    <span className="text-lg font-black text-slate-900 font-mono">
                      ZMW {cartSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
