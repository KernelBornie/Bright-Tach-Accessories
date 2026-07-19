import React, { useState, useEffect, useRef } from "react";
import { 
  Smartphone, 
  Send, 
  User, 
  ShoppingBag, 
  MessageSquare, 
  ChevronLeft, 
  Search, 
  Check, 
  Lock, 
  Phone, 
  Bell, 
  MapPin, 
  HelpCircle,
  Truck,
  Sparkles,
  ArrowRight,
  Heart,
  Eye,
  EyeOff,
  Share2
} from "lucide-react";
import { motion } from "motion/react";
import { Order, InventoryItem, ChatMessage } from "../types";

interface MobileAppProps {
  orders: Order[];
  inventory: InventoryItem[];
  customizer?: any;
  dispatches?: any[];
  onRefreshCustomizer?: () => void;
  onRefreshInventory: () => void;
  onOrderPlaced: (newOrder: Order) => void;
}

// Generate 32 deterministic random-looking confetti particles for checkout success explosion
const CONFETTI_PARTICLES = Array.from({ length: 32 }).map((_, i) => {
  const angle = (i / 32) * 2 * Math.PI;
  const velocity = 60 + (i % 5) * 25;
  return {
    id: i,
    x: Math.cos(angle) * velocity,
    y: Math.sin(angle) * velocity - 40,
    scale: 0.4 + (i % 3) * 0.2,
    color: ["#F97316", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#EC4899"][i % 6],
    borderRadius: i % 2 === 0 ? "50%" : "2px",
    rotate: i * 15,
    delay: (i % 4) * 0.04,
  };
});

export default function MobileApp({ 
  orders, 
  inventory = [], 
  customizer,
  dispatches = [],
  onRefreshCustomizer,
  onRefreshInventory, 
  onOrderPlaced 
}: MobileAppProps) {
  const [screen, setScreen] = useState<"auth" | "catalog" | "product" | "cart" | "chat" | "profile" | "wishlist" | "thank_you">("auth");
  const [authMode, setAuthMode] = useState<"phone" | "email">("phone");
  const [authInput, setAuthInput] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [userProfile, setUserProfile] = useState<{ identifier: string } | null>(null);
  
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mCart, setMCart] = useState<{ product: InventoryItem; quantity: number }[]>([]);

  // New States for enhanced interactive capabilities
  const [showPassword, setShowPassword] = useState(false);
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const [lastGeneratedOrderId, setLastGeneratedOrderId] = useState("");
  const [selectedOrderIdForTracking, setSelectedOrderIdForTracking] = useState<string | null>(null);
  const [orderSuccessAnimating, setOrderSuccessAnimating] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Real-time Order Checkout form states
  const [mobilePhone, setMobilePhone] = useState("");
  const [mobileAddress, setMobileAddress] = useState("");
  const [mobileNotes, setMobileNotes] = useState("");

  // States for Category Filter, Price Alerts, Account Search
  const [selectedCategory, setSelectedCategory] = useState<"All" | "Brand New" | "Mint" | "Pre-owned">("All");
  const [priceAlerts, setPriceAlerts] = useState<{ [productName: string]: number }>({});
  const [showPriceAlertModal, setShowPriceAlertModal] = useState(false);
  const [priceAlertInput, setPriceAlertInput] = useState("");
  const [accountSearchQuery, setAccountSearchQuery] = useState("");

  // Simulated haptic feedback utility
  const triggerHaptic = (type: "light" | "medium" | "heavy" | "double") => {
    if (!navigator.vibrate) return;
    try {
      if (type === "light") {
        navigator.vibrate(15);
      } else if (type === "medium") {
        navigator.vibrate(40);
      } else if (type === "heavy") {
        navigator.vibrate(80);
      } else if (type === "double") {
        navigator.vibrate([20, 40, 20]);
      }
    } catch (e) {
      console.warn("Haptic feedback not supported on this device/browser:", e);
    }
  };

  // Prefill phone from authenticated identifier
  useEffect(() => {
    if (userProfile?.identifier) {
      const id = userProfile.identifier.trim();
      if (/^\+?[0-9\s-]{7,15}$/.test(id)) {
        setMobilePhone(id);
      } else {
        setMobilePhone("");
      }
    }
  }, [userProfile]);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      content: "Hello! I am Bright Tach's Automated Sales Bot. Ask me anything about our phones, pricing, specs, or where our Shop B33 is located in Lusaka! 📱",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Push notifications state
  const [notification, setNotification] = useState<string | null>(null);
  const lastLoggedStatusRef = useRef<{ [key: string]: string }>({});

  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      // Synthesis of double chime (ding-ding) for native app notifications
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(587.33, now); // D5
      gain1.gain.setValueAtTime(0.08, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(880, now + 0.12); // A5
      gain2.gain.setValueAtTime(0.08, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.45);
    } catch (err) {
      console.warn("Audio Context could not play notification sound (gesture required):", err);
    }
  };

  const playSuccessSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;

      // Ascending major chord success chime (C5 -> E5 -> G5 -> C6)
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0.06, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } catch (err) {
      console.warn("Audio Context success sound failed:", err);
    }
  };

  // Monitor order status changes to trigger simulated mobile push notifications with sound
  useEffect(() => {
    orders.forEach(order => {
      const prevStatus = lastLoggedStatusRef.current[order.id];
      if (prevStatus && prevStatus !== order.status) {
        setNotification(`Bright Tach: Your order ${order.id} is now ${order.status}! 🚀`);
        triggerHaptic("double");
        if (order.status === "Shipped" || order.status === "Delivered") {
          playNotificationSound();
        }
        setTimeout(() => setNotification(null), 6000);
      }
      lastLoggedStatusRef.current[order.id] = order.status;
    });
  }, [orders]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authInput) return;
    triggerHaptic("medium");
    setUserProfile({ identifier: authInput });
    setScreen("catalog");
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || chatLoading) return;

    if (!customText) {
      setChatInput("");
    }

    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatLoading(true);

    try {
      // Assemble history format from messages
      const history = chatMessages
        .filter(m => m.id !== "welcome")
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history,
          userMessage: textToSend
        })
      });

      const data = await res.json();
      
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "model",
        content: data.text || "Sorry, I had trouble parsing that. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Chat API error:", err);
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "model",
        content: "Oops! I experienced a connection issue with our server. Please ensure your Express dev server is running and key is configured.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  const toggleSaved = (itemName: string) => {
    setSavedItems(prev => 
      prev.includes(itemName) 
        ? prev.filter(name => name !== itemName) 
        : [...prev, itemName]
    );
  };

  const handleShare = (item: InventoryItem) => {
    const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const link = `https://brighttach.com/products/${slug}`;
    try {
      navigator.clipboard.writeText(link);
    } catch (err) {
      console.warn("Clipboard access limited, using fallback");
    }
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2200);
  };

  const addToMCart = (product: InventoryItem) => {
    triggerHaptic("light");
    const existingIndex = mCart.findIndex(item => item.product.name === product.name);
    if (existingIndex > -1) {
      const updated = [...mCart];
      updated[existingIndex].quantity += 1;
      setMCart(updated);
    } else {
      setMCart([...mCart, { product, quantity: 1 }]);
    }
  };

  const handleMobileCheckout = async () => {
    if (mCart.length === 0) return;
    
    const primary = mCart[0];
    const summary = mCart.length === 1 
      ? primary.product.name 
      : `${primary.product.name} + ${mCart.length - 1} other item(s)`;
    const subtotal = mCart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const totalQty = mCart.reduce((acc, item) => acc + item.quantity, 0);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: userProfile?.identifier || "Mobile App Customer",
          phone: mobilePhone || "0979762983",
          product: summary,
          quantity: totalQty,
          totalAmount: subtotal,
          deliveryAddress: mobileAddress || "Shop B33, Simon Mwewa Lane, Lusaka",
          paymentMethod: "Mobile Money (Airtel)",
          orderNotes: mobileNotes || "Ordered directly from the Bright Tach Companion App"
        })
      });

      if (response.ok) {
        triggerHaptic("heavy");
        const orderData = await response.json();
        const finalId = orderData.id || `RECEIPT-${Math.floor(1000 + Math.random() * 9000)}`;
        setLastGeneratedOrderId(finalId);
        setSelectedOrderIdForTracking(finalId);
        
        // Play satisfying ascending major success chime
        playSuccessSound();
        
        // Trigger parent state update so admin/CRM dashboard gets synced instantly
        onOrderPlaced(orderData);
        
        // Clear cart and form
        setMCart([]);
        setMobilePhone("");
        setMobileAddress("");
        setMobileNotes("");

        // Trigger order success animation overlay
        setOrderSuccessAnimating(true);
        setTimeout(() => {
          setOrderSuccessAnimating(false);
          setScreen("thank_you");
        }, 2200);
      }
    } catch (err) {
      console.error("Mobile checkout failed:", err);
    }
  };

  // Filter products by search query and category/device condition
  const filteredProducts = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    
    if (selectedCategory === "All") return true;
    if (selectedCategory === "Brand New") {
      return item.name.toLowerCase().includes("brand new");
    }
    if (selectedCategory === "Mint") {
      return item.name.toLowerCase().includes("mint");
    }
    if (selectedCategory === "Pre-owned") {
      return item.name.toLowerCase().includes("pristine") || item.name.toLowerCase().includes("pre-owned") || item.name.toLowerCase().includes("refurbished");
    }
    return true;
  });

  return (
    <div className="flex flex-col items-center justify-center py-6 min-h-screen bg-slate-100">
      <div className="max-w-md w-full px-4 mb-4 text-center">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">System 3: Interactive Mobile App</h3>
        <p className="text-xs text-slate-600 mt-1">
          Simulates a native Android/iOS mobile build. Log in, test shopping, watch push notifications trigger when statuses change, and chat directly with the Gemini AI.
        </p>
      </div>

      {/* Smartphone Outer Shell */}
      <div className="relative w-[360px] h-[720px] bg-slate-950 rounded-[40px] shadow-2xl border-[12px] border-slate-900 overflow-hidden flex flex-col">
        {/* Notch/Speaker Earpiece */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
          <div className="w-2.5 h-2.5 bg-slate-900 rounded-full ml-3 border border-slate-800"></div>
        </div>

        {/* Live Notification Popup (Push Alerts) */}
        {notification && (
          <div className="absolute top-10 left-3 right-3 bg-slate-900/95 backdrop-blur-md text-white rounded-xl p-3 shadow-lg z-50 border border-slate-800 flex items-start space-x-2.5 animate-slide-in">
            <Bell className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-orange-400">Order Progress Update</p>
              <p className="text-[11px] text-slate-100 mt-0.5 font-medium leading-tight">{notification}</p>
            </div>
          </div>
        )}

        {copiedText && (
          <div className="absolute top-10 left-3 right-3 bg-slate-900/95 backdrop-blur-md text-white rounded-xl p-3 shadow-lg z-50 border border-slate-800 flex items-start space-x-2.5 animate-slide-in">
            <Share2 className="h-4 w-4 text-green-400 mt-0.5 shrink-0 animate-pulse" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-green-400">Product Deep Link</p>
              <p className="text-[11px] text-slate-100 mt-0.5 font-medium leading-tight">Simulated link copied: {copiedText}</p>
            </div>
          </div>
        )}

        {/* Mobile Screen Internal Area */}
        <div className="flex-1 bg-white pt-8 flex flex-col relative overflow-hidden text-slate-800 select-none">
          {/* Order Success Full Screen Overlay */}
          {orderSuccessAnimating && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center text-center p-6"
            >
              <div className="relative mb-6">
                {/* Glowing Background Radial */}
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-24 w-24 bg-green-500/20 blur-xl rounded-full mx-auto"></div>

                {/* Checkmark Circle Pulse */}
                <motion.div 
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 11, stiffness: 120 }}
                  className="relative bg-green-500 text-white p-5 rounded-full shadow-lg border-2 border-green-400 z-10"
                >
                  <Check className="h-10 w-10 stroke-[4.5]" />
                </motion.div>
                
                {/* Confetti Explosion Particles */}
                {CONFETTI_PARTICLES.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                    animate={{ 
                      x: p.x, 
                      y: p.y, 
                      scale: p.scale, 
                      opacity: [1, 1, 0],
                      rotate: p.rotate + 360
                    }}
                    transition={{ 
                      duration: 1.8, 
                      ease: "easeOut",
                      delay: p.delay 
                    }}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: "10px",
                      height: "10px",
                      borderRadius: p.borderRadius,
                      backgroundColor: p.color,
                      transform: "translate(-50%, -50%)"
                    }}
                  />
                ))}
              </div>

              <motion.h5 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-white text-base font-black tracking-tight"
              >
                Order Confirmed!
              </motion.h5>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-orange-200 text-[10px] mt-2 font-medium max-w-[200px] leading-relaxed font-mono"
              >
                Payment validated via Mobile Money. Metadata logged to CRM sheets.
              </motion.p>
            </motion.div>
          )}
          {/* Mobile Top Bar (Simulated Status) */}
          <div className="bg-slate-50 border-b border-slate-100 px-5 py-2 flex items-center justify-between text-[10px] font-semibold text-slate-400 font-mono">
            <span>10:42 AM</span>
            <div className="flex items-center space-x-1.5">
              <span>5G</span>
              <div className="w-4 h-2.5 border border-slate-400 rounded-xs relative p-0.5">
                <div className="bg-slate-500 h-full w-4/5 rounded-2xs"></div>
              </div>
            </div>
          </div>

          {/* Core Mobile Screens */}
          <div className="flex-1 flex flex-col overflow-y-auto">
            {screen === "auth" && (
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-center py-8">
                    <Smartphone className="h-12 w-12 text-orange-500 mx-auto" />
                    <h4 className="text-xl font-bold text-slate-900 mt-3">Bright Tach</h4>
                    <p className="text-xs text-slate-500 mt-1">Mobile Companion Application</p>
                  </div>

                  <div className="flex border-b border-slate-100 mb-6">
                    <button 
                      onClick={() => { setAuthMode("phone"); setAuthInput(""); }}
                      className={`flex-1 pb-2 text-xs font-semibold text-center ${authMode === "phone" ? "text-orange-500 border-b-2 border-orange-500" : "text-slate-400"}`}
                    >
                      Phone Number
                    </button>
                    <button 
                      onClick={() => { setAuthMode("email"); setAuthInput(""); }}
                      className={`flex-1 pb-2 text-xs font-semibold text-center ${authMode === "email" ? "text-orange-500 border-b-2 border-orange-500" : "text-slate-400"}`}
                    >
                      Email Address
                    </button>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                        {authMode === "phone" ? "Zambian Phone Number" : "Email Address"}
                      </label>
                      <input 
                        type={authMode === "phone" ? "tel" : "email"}
                        value={authInput}
                        onChange={(e) => setAuthInput(e.target.value)}
                        placeholder={authMode === "phone" ? "e.g. 0979762983" : "e.g. borniface@gmail.com"}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">Password</label>
                      <div className="relative">
                        <input 
                          type={showPassword ? "text" : "password"}
                          value={authPass}
                          onChange={(e) => setAuthPass(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-3 pr-10 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(p => !p)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center space-x-1.5"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Firebase Secure Login</span>
                    </button>
                  </form>
                </div>

                <p className="text-[9px] text-center text-slate-400 leading-normal">
                  Protected by Firebase Auth. Account credentials stored securely in the cloud database.
                </p>
              </div>
            )}

            {screen === "catalog" && (
              <div className="flex-1 flex flex-col p-4">
                <div className="mb-4">
                  <h4 className="text-base font-bold text-slate-900">Explore Products</h4>
                  <p className="text-[10px] text-slate-400">Shop B33 physical stock catalog</p>
                </div>

                <div className="relative mb-3">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search phones..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                {/* Category condition filter pills */}
                <div className="flex space-x-1.5 mb-3.5 overflow-x-auto scrollbar-none shrink-0">
                  {(["All", "Brand New", "Mint", "Pre-owned"] as const).map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          triggerHaptic("light");
                          setSelectedCategory(cat);
                        }}
                        className={`px-3 py-1 text-[9px] font-bold rounded-full border transition-all whitespace-nowrap uppercase tracking-wider
                          ${isActive 
                            ? "bg-orange-500 text-white border-orange-500 shadow-sm" 
                            : "bg-white text-slate-500 border-slate-200 hover:text-slate-700 hover:bg-slate-50"
                          }
                        `}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto">
                  {filteredProducts.map((item) => {
                    const isSaved = savedItems.includes(item.name);
                    return (
                      <div 
                        key={item.name}
                        onClick={() => { setSelectedItem(item); setScreen("product"); }}
                        className="relative border border-slate-100 rounded-lg p-3 flex items-start space-x-3 hover:bg-slate-50 cursor-pointer transition-colors bg-white shadow-xs"
                      >
                        <div className="p-2.5 bg-slate-900 text-orange-400 rounded-md">
                          <Smartphone className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0 pr-6">
                          <h5 className="font-semibold text-slate-800 text-xs truncate">{item.name}</h5>
                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">IMEI: {item.imei}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-xs text-slate-900 font-mono">K {item.price.toLocaleString()}</span>
                            <span className="text-[8px] bg-green-50 text-green-700 border border-green-100 px-1.5 py-0.5 rounded-xs font-bold uppercase">
                              In Stock
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaved(item.name);
                          }}
                          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
                          title={isSaved ? "Remove from Saved" : "Save to wishlist"}
                        >
                          <Heart className={`h-4 w-4 transition-transform active:scale-125 ${isSaved ? "text-red-500 fill-red-500" : "text-slate-400 hover:text-slate-600"}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {screen === "product" && selectedItem && (
              <div className="flex-1 flex flex-col p-4 justify-between bg-slate-50">
                <div>
                  <button 
                    onClick={() => { setScreen("catalog"); setSelectedItem(null); }}
                    className="text-slate-500 text-xs flex items-center space-x-1 mb-4"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>

                  <div className="bg-slate-900 rounded-xl p-5 text-white aspect-video flex flex-col justify-between mb-4">
                    <Smartphone className="h-10 w-10 text-orange-400" />
                    <div>
                      <span className="text-[8px] uppercase tracking-widest text-slate-400 font-mono">Bright Tach mobile catalog</span>
                      <h5 className="font-bold text-sm leading-tight">{selectedItem.name}</h5>
                    </div>
                  </div>

                  <h5 className="font-bold text-slate-900 text-sm mb-1">{selectedItem.name}</h5>
                  <div className="flex items-baseline space-x-1.5 mb-3">
                    <span className="text-lg font-black text-slate-950 font-mono">K {selectedItem.price.toLocaleString()}</span>
                  </div>

                  <p className="text-slate-600 text-[11px] leading-relaxed mb-4">{selectedItem.desc}</p>
                  
                  <div className="bg-white rounded-lg p-3 border border-slate-100 text-[10px] space-y-1 text-slate-500">
                    <p className="font-semibold text-slate-800">IMEI Security Verification</p>
                    <p className="font-mono text-slate-400">ID CODE: {selectedItem.imei}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 mt-4 flex space-x-2 relative">
                  <button 
                    onClick={() => handleShare(selectedItem)}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1 transition-all active:scale-95"
                    title="Share Product Link"
                  >
                    <Share2 className="h-3.5 w-3.5 text-slate-600" />
                    <span>Share</span>
                  </button>
                  
                  <button 
                    onClick={() => {
                      triggerHaptic("light");
                      setPriceAlertInput((selectedItem.price - 200).toString());
                      setShowPriceAlertModal(true);
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1 transition-all active:scale-95 border
                      ${priceAlerts[selectedItem.name] 
                        ? "bg-orange-50 text-orange-600 border-orange-200" 
                        : "bg-slate-200 hover:bg-slate-300 text-slate-700 border-transparent"
                      }
                    `}
                    title="Set Price Alert"
                  >
                    <Bell className={`h-3.5 w-3.5 ${priceAlerts[selectedItem.name] ? "text-orange-500 fill-orange-500" : "text-slate-600"}`} />
                    <span>{priceAlerts[selectedItem.name] ? `Alert: K${priceAlerts[selectedItem.name]}` : "Alert"}</span>
                  </button>

                  <button 
                    onClick={() => { addToMCart(selectedItem); setScreen("cart"); }}
                    className="flex-1 py-2 bg-orange-500 text-white text-xs font-semibold rounded-lg hover:bg-orange-600 flex items-center justify-center space-x-1"
                  >
                    <ShoppingBag className="h-3 w-3" />
                    <span>Add & View</span>
                  </button>
                </div>

                {/* Price Alert Modal Overlay inside smartphone container boundary */}
                {showPriceAlertModal && (
                  <div className="absolute inset-0 bg-slate-950/85 z-50 flex items-end justify-center p-0">
                    <motion.div 
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      className="bg-white rounded-t-2xl w-full p-4 space-y-3.5 shadow-2xl text-left border-t border-slate-100"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-1.5 text-slate-900 font-bold text-xs">
                          <Bell className="h-3.5 w-3.5 text-orange-500 fill-orange-100" />
                          <span>Set Price Alert</span>
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            triggerHaptic("light");
                            setShowPriceAlertModal(false);
                          }}
                          className="text-slate-400 hover:text-slate-600 text-xs font-semibold px-2 py-0.5"
                        >
                          Close
                        </button>
                      </div>
                      
                      <p className="text-[10px] text-slate-500 leading-normal">
                        We'll alert you instantly if the price of <strong>{selectedItem.name}</strong> drops below your target.
                      </p>

                      <div className="space-y-1.5">
                        <label className="block text-[8px] font-bold uppercase text-slate-400">Target Price (ZMW)</label>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1.5 text-slate-400 font-bold text-xs font-mono">K</span>
                          <input 
                            type="number"
                            value={priceAlertInput}
                            onChange={(e) => setPriceAlertInput(e.target.value)}
                            placeholder={`${selectedItem.price - 100}`}
                            className="w-full pl-6 pr-3 py-1 bg-slate-50 rounded border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono font-bold"
                          />
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          const target = parseFloat(priceAlertInput);
                          if (!isNaN(target)) {
                            triggerHaptic("medium");
                            setPriceAlerts(prev => ({ ...prev, [selectedItem.name]: target }));
                            setShowPriceAlertModal(false);
                            
                            // Trigger instant feedback
                            setNotification(`Price alert active at K${target}! 🔔`);
                            playNotificationSound();
                            
                            // Simulate drops/alerts
                            setTimeout(() => {
                              setNotification(`🔔 Price Drop Match: ${selectedItem.name} is now K${target - 150}!`);
                              triggerHaptic("double");
                              playNotificationSound();
                            }, 5000);
                          }
                        }}
                        className="w-full py-2 bg-orange-500 text-white font-bold text-xs rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        Activate Alert
                      </button>
                    </motion.div>
                  </div>
                )}
              </div>
            )}

            {screen === "cart" && (
              <div className="flex-1 flex flex-col p-4 justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h4 className="text-sm font-bold text-slate-900">Your App Cart</h4>
                    <span className="text-[10px] font-mono text-slate-400">{mCart.length} item types</span>
                  </div>

                  {mCart.length === 0 ? (
                    <div className="text-center py-20 text-slate-400">
                      <ShoppingBag className="h-8 w-8 mx-auto text-slate-200 mb-2" />
                      <p className="text-xs">Cart is currently empty.</p>
                      <button 
                        onClick={() => setScreen("catalog")}
                        className="mt-3 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-[10px] font-semibold text-slate-600"
                      >
                        Browse Products
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mCart.map(item => (
                        <div key={item.product.name} className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100 text-xs">
                          <div className="min-w-0 flex-1 pr-3">
                            <p className="font-semibold text-slate-800 truncate">{item.product.name}</p>
                            <p className="font-mono text-[9px] text-slate-400 mt-0.5">K {item.product.price.toLocaleString()} x{item.quantity}</p>
                          </div>
                          <button 
                            onClick={() => setMCart(mCart.filter(c => c.product.name !== item.product.name))}
                            className="text-red-500 hover:text-red-600 text-[10px]"
                          >
                            Remove
                          </button>
                        </div>
                      ))}

                      {/* Custom Delivery Fields Form */}
                      <div className="mt-4 space-y-2.5 pt-3 border-t border-slate-100 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                        <h5 className="text-[9px] font-bold uppercase text-slate-500 tracking-wider">Delivery Details</h5>
                        
                        <div>
                          <label className="block text-[8px] font-bold uppercase text-slate-400 mb-0.5">Contact Phone</label>
                          <input
                            type="tel"
                            value={mobilePhone}
                            onChange={(e) => setMobilePhone(e.target.value)}
                            placeholder="e.g. 0979762983"
                            className="w-full px-2 py-1 text-[11px] bg-white rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[8px] font-bold uppercase text-slate-400 mb-0.5">Delivery Address</label>
                          <input
                            type="text"
                            value={mobileAddress}
                            onChange={(e) => setMobileAddress(e.target.value)}
                            placeholder="e.g. Simon Mwewa Lane, Shop B33, Lusaka"
                            className="w-full px-2 py-1 text-[11px] bg-white rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[8px] font-bold uppercase text-slate-400 mb-0.5">Order Notes</label>
                          <textarea
                            value={mobileNotes}
                            onChange={(e) => setMobileNotes(e.target.value)}
                            placeholder="Any special notes or IMEI request..."
                            className="w-full px-2 py-1 text-[11px] bg-white rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-500 h-9 resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {mCart.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex justify-between items-baseline mb-2.5">
                      <span className="text-xs text-slate-500">Cart Subtotal:</span>
                      <span className="text-sm font-bold text-slate-900 font-mono">
                        K {mCart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0).toLocaleString()}
                      </span>
                    </div>
                    <button 
                      onClick={handleMobileCheckout}
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px] rounded-lg flex items-center justify-center space-x-1.5 transition-all active:scale-[0.98]"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                      <span>Place Secure Mobile Order</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {screen === "chat" && (
              <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden h-full">
                {/* Embedded Gemini AI Chat Header */}
                <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <div className="p-1 bg-orange-500/10 text-orange-400 rounded-lg">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold leading-tight">Bright AI Assistant</h5>
                      <p className="text-[8px] text-slate-400 font-mono">Powered by Gemini 3.5 Flash</p>
                    </div>
                  </div>
                </div>

                {/* Chat Log messages area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                  {chatMessages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col max-w-[85%] ${msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
                    >
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-xs
                        ${msg.role === "user" 
                          ? "bg-orange-500 text-white rounded-tr-xs" 
                          : "bg-white text-slate-800 rounded-tl-xs border border-slate-200"
                        }
                      `}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <span className="text-[8px] text-slate-400 font-mono mt-1 px-1">{msg.timestamp}</span>
                    </div>
                  ))}

                  {chatLoading && (
                    <div className="mr-auto max-w-[85%] flex flex-col items-start">
                      <div className="bg-white text-slate-500 border border-slate-200 p-3 rounded-2xl rounded-tl-xs text-xs">
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                      </div>
                    </div>
                  )}

                  <div ref={chatBottomRef}></div>
                </div>

                {/* Preset Fast Actions */}
                <div className="p-2 border-t border-slate-100 bg-white flex flex-nowrap overflow-x-auto gap-1.5 whitespace-nowrap scrollbar-none">
                  <button 
                    onClick={() => handleSendMessage("Do you have the Pixel 6 in stock?")}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-[9px] font-medium text-slate-700 shrink-0"
                  >
                    Pixel 6 stock?
                  </button>
                  <button 
                    onClick={() => handleSendMessage("Which phone has the best camera for under K5,000?")}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-[9px] font-medium text-slate-700 shrink-0"
                  >
                    Best camera under K5,000?
                  </button>
                  <button 
                    onClick={() => handleSendMessage("How do I pay with Mobile Money?")}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-[9px] font-medium text-slate-700 shrink-0"
                  >
                    MoMo Payment?
                  </button>
                  <button 
                    onClick={() => handleSendMessage("Where is Shop B33 located?")}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-[9px] font-medium text-slate-700 shrink-0"
                  >
                    Physical address?
                  </button>
                </div>

                {/* Chat Input form bar */}
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="p-3 bg-white border-t border-slate-100 flex items-center space-x-2 shrink-0"
                >
                  <input 
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask our Sales Bot..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                    disabled={chatLoading}
                  />
                  <button 
                    type="submit"
                    disabled={!chatInput.trim() || chatLoading}
                    className="p-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 shrink-0"
                  >
                    <Send className="h-3 w-3" />
                  </button>
                </form>
              </div>
            )}

            {screen === "profile" && (() => {
              const activeOrderForTracking = orders.find(o => o.id === selectedOrderIdForTracking) || (orders.length > 0 ? orders[0] : null);
              
              const filteredOrders = orders.filter(o => {
                if (!accountSearchQuery.trim()) return true;
                const query = accountSearchQuery.toLowerCase();
                return (
                  o.id.toLowerCase().includes(query) ||
                  (o.product && o.product.toLowerCase().includes(query))
                );
              });

              // Helper to generate dynamic order frequency data based on 6-month window from current date
              const getOrderFrequencyData = () => {
                const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                const currentDate = new Date();
                
                const chartData = [];
                for (let i = 5; i >= 0; i--) {
                  const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
                  const monthName = months[targetDate.getMonth()];
                  const year = targetDate.getFullYear();
                  
                  // Filter out orders that occurred in this specific month and year
                  const count = orders.filter(o => {
                    if (!o.createdAt) return false;
                    const orderDate = new Date(o.createdAt);
                    return orderDate.getMonth() === targetDate.getMonth() && orderDate.getFullYear() === year;
                  }).length;
                  
                  chartData.push({ month: monthName, count });
                }
                return chartData;
              };

              return (
                <div className="flex-1 flex flex-col p-4">
                  <div className="text-center py-3 border-b border-slate-100 mb-3 shrink-0">
                    <div className="h-12 w-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto text-base font-black mb-1.5">
                      {userProfile?.identifier.charAt(0).toUpperCase() || "C"}
                    </div>
                    <h4 className="font-bold text-slate-800 text-xs truncate max-w-[200px] mx-auto">{userProfile?.identifier || "Guest Account"}</h4>
                    <p className="text-[8px] text-slate-400 font-mono">Airtel MoMo Registered Customer</p>
                  </div>

                  <div className="space-y-3.5 flex-1 overflow-y-auto pr-1">
                    {/* Visual Progress Tracker for Selected Order */}
                    {activeOrderForTracking && (
                      <div className="bg-slate-900 text-white rounded-xl p-3 border border-slate-800 space-y-2.5 shadow-sm shrink-0">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                          <div>
                            <span className="text-[7px] font-bold uppercase tracking-wider text-orange-400 font-mono">Delivery status tracker</span>
                            <h6 className="text-[10px] font-black text-white font-mono mt-0.5">{activeOrderForTracking.id}</h6>
                          </div>
                          <span className="text-[8px] text-slate-400 font-mono truncate max-w-[100px]">{activeOrderForTracking.product.split(" ")[0]}...</span>
                        </div>
                        
                        {/* Status Progress Bar */}
                        <div>
                          <div className="relative w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1 mb-2">
                            <div 
                              className="bg-gradient-to-r from-orange-500 to-green-500 h-full transition-all duration-700"
                              style={{ 
                                width: `${
                                  activeOrderForTracking.status === "Pending" ? 15 :
                                  activeOrderForTracking.status === "Processing" ? 45 :
                                  activeOrderForTracking.status === "Shipped" ? 75 :
                                  activeOrderForTracking.status === "Delivered" ? 100 : 15
                                }%` 
                              }}
                            ></div>
                          </div>
                          
                          <div className="flex justify-between text-[7px] font-semibold text-slate-400 font-mono">
                            <span className={activeOrderForTracking.status === "Pending" ? "text-orange-400 font-bold" : ""}>Pending</span>
                            <span className={activeOrderForTracking.status === "Processing" ? "text-blue-400 font-bold" : ""}>Processing</span>
                            <span className={activeOrderForTracking.status === "Shipped" ? "text-orange-400 font-bold" : ""}>Shipped</span>
                            <span className={activeOrderForTracking.status === "Delivered" ? "text-green-400 font-bold" : ""}>Delivered</span>
                          </div>
                        </div>
                        <p className="text-[8px] text-slate-400 leading-normal text-center bg-slate-950/40 p-1.5 rounded border border-slate-850/60 font-medium">
                          {activeOrderForTracking.status === "Pending" && "⏳ Shop B33 is validating your Mobile Money receipt."}
                          {activeOrderForTracking.status === "Processing" && "⚙️ Staff is preparing IMEI matching & physical packaging."}
                          {activeOrderForTracking.status === "Shipped" && (() => {
                            const matchingDispatch = dispatches?.find(d => d.orderId === activeOrderForTracking.id);
                            if (matchingDispatch) {
                              return `🚚 Shipped via ${matchingDispatch.carrier}. Current Milestone: ${matchingDispatch.status}. Notes: ${matchingDispatch.details}`;
                            }
                            return "🚚 Dispatched to Lusaka courier driver. Secure tracking active.";
                          })()}
                          {activeOrderForTracking.status === "Delivered" && "✅ Package received and signed off at delivery address."}
                        </p>
                      </div>
                    )}

                    {/* Order Frequency Bar Chart */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 space-y-2.5 shrink-0">
                      <div className="flex justify-between items-center">
                        <div>
                          <h6 className="text-[10px] font-bold text-slate-800 tracking-tight">Order Frequency Analyzer</h6>
                          <p className="text-[7.5px] text-slate-400">Order volumes across the last 6 months</p>
                        </div>
                        <span className="text-[7.5px] font-mono font-bold bg-slate-900 text-orange-400 px-1.5 py-0.5 rounded-xs shrink-0">
                          Total: {getOrderFrequencyData().reduce((a, b) => a + b.count, 0)} orders
                        </span>
                      </div>

                      {/* Chart Area */}
                      <div className="h-24 flex items-end justify-between px-1 pt-4 relative select-none">
                        {/* Grid lines */}
                        <div className="absolute inset-x-0 top-4 bottom-0 flex flex-col justify-between pointer-events-none">
                          <div className="border-t border-slate-200/50 w-full h-0"></div>
                          <div className="border-t border-slate-200/50 w-full h-0"></div>
                          <div className="border-t border-slate-200/50 w-full h-0"></div>
                          <div className="border-t border-slate-200/50 w-full h-0"></div>
                        </div>

                        {/* Bars rendering */}
                        {getOrderFrequencyData().map((d, i) => {
                          const maxCount = Math.max(...getOrderFrequencyData().map(x => x.count), 4);
                          const percentHeight = (d.count / maxCount) * 100;
                          return (
                            <div key={i} className="flex-1 flex flex-col items-center group relative z-10">
                              {/* Soft Floating Tooltip */}
                              <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-white text-[7px] font-bold px-1.5 py-0.5 rounded-sm shadow-xs pointer-events-none font-mono z-20 whitespace-nowrap">
                                {d.count} {d.count === 1 ? "order" : "orders"}
                              </div>

                              {/* Bar Pillar */}
                              <div className="w-4.5 bg-slate-100 rounded-t-xs relative flex items-end overflow-hidden h-16 transition-all duration-300 group-hover:bg-slate-200 border border-slate-150/60 shadow-2xs">
                                <div 
                                  className="w-full bg-gradient-to-t from-orange-500 to-orange-400 rounded-t-xs transition-all duration-500 origin-bottom"
                                  style={{ height: `${percentHeight}%` }}
                                >
                                  <div className="h-0.5 w-full bg-orange-200/40"></div>
                                </div>
                              </div>

                              {/* Month label */}
                              <span className="text-[7.5px] font-bold text-slate-400 font-mono mt-1 group-hover:text-slate-800 transition-colors">
                                {d.month}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-1.5 shrink-0">
                      <div className="flex justify-between items-center mb-1.5">
                        <h5 className="font-bold text-[9px] uppercase text-slate-400 font-mono tracking-wider">Your App Order History</h5>
                        {accountSearchQuery && (
                          <button 
                            onClick={() => {
                              triggerHaptic("light");
                              setAccountSearchQuery("");
                            }}
                            className="text-[8px] text-orange-500 hover:text-orange-600 font-bold font-mono"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="relative mb-2">
                        <Search className="absolute left-2 top-2 h-3 w-3 text-slate-400" />
                        <input 
                          type="text"
                          value={accountSearchQuery}
                          onChange={(e) => setAccountSearchQuery(e.target.value)}
                          placeholder="Search orders by ID or product..."
                          className="w-full pl-6 pr-3 py-1 bg-slate-50 border border-slate-200 rounded text-[9px] focus:outline-none focus:ring-1 focus:ring-orange-500 font-medium"
                        />
                      </div>
                    </div>
                    
                    {orders.length === 0 ? (
                      <p className="text-[9px] text-slate-500 italic py-4 text-center shrink-0">No mobile orders recorded yet.</p>
                    ) : filteredOrders.length === 0 ? (
                      <p className="text-[9px] text-slate-400 italic py-4 text-center shrink-0">No orders match "{accountSearchQuery}".</p>
                    ) : (
                      <div className="space-y-2 flex-1 overflow-y-auto max-h-[160px] pr-1">
                        {filteredOrders.map(o => {
                          const isSelectedForTracking = activeOrderForTracking?.id === o.id;
                          return (
                            <div 
                              key={o.id} 
                              onClick={() => {
                                triggerHaptic("light");
                                setSelectedOrderIdForTracking(o.id);
                              }}
                              className={`p-2.5 rounded-lg border text-[10px] space-y-1 cursor-pointer transition-all hover:bg-slate-50
                                ${isSelectedForTracking ? "bg-orange-50/50 border-orange-200 shadow-xs ring-1 ring-orange-100" : "bg-white border-slate-100"}
                              `}
                            >
                              <div className="flex justify-between items-center font-mono">
                                <span className="font-bold text-slate-950">{o.id}</span>
                                <span className={`px-1.5 py-0.5 rounded-xs text-[7px] font-bold uppercase
                                  ${o.status === "Pending" ? "bg-amber-100 text-amber-800" : ""}
                                  ${o.status === "Processing" ? "bg-blue-100 text-blue-800 text-blue-600 font-bold" : ""}
                                  ${o.status === "Shipped" ? "bg-orange-100 text-orange-800" : ""}
                                  ${o.status === "Delivered" ? "bg-green-100 text-green-800" : ""}
                                `}>
                                  {o.status}
                                </span>
                              </div>
                              <div className="flex justify-between text-slate-500">
                                <span className="truncate max-w-[140px]">{o.product}</span>
                                <span className="font-bold text-slate-900">K {o.totalAmount.toLocaleString()}</span>
                              </div>
                              {isSelectedForTracking && (
                                <div className="text-[7px] font-bold uppercase text-orange-500 text-right mt-1 font-mono">
                                  • Currently tracking status
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => { setUserProfile(null); setScreen("auth"); setMCart([]); }}
                    className="mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[10px] rounded-lg transition-colors shrink-0"
                  >
                    Firebase Sign Out
                  </button>
                </div>
              );
            })()}

            {screen === "wishlist" && (
              <div className="flex-1 flex flex-col p-4 bg-slate-50 overflow-hidden">
                <div className="mb-4 shrink-0">
                  <h4 className="text-base font-bold text-slate-900">Your Wishlist</h4>
                  <p className="text-[10px] text-slate-400">Products you saved to buy later</p>
                </div>

                {savedItems.length === 0 ? (
                  <div className="text-center py-20 text-slate-400 flex-1 flex flex-col justify-center items-center">
                    <Heart className="h-10 w-10 text-slate-200 mb-2" />
                    <p className="text-xs font-medium">Your wishlist is empty.</p>
                    <button 
                      onClick={() => setScreen("catalog")}
                      className="mt-3 px-3 py-1.5 bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 rounded-lg text-[10px] font-bold text-slate-600"
                    >
                      Explore Products
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                    {inventory.filter(item => savedItems.includes(item.name)).map((item) => (
                      <div 
                        key={item.name}
                        onClick={() => { setSelectedItem(item); setScreen("product"); }}
                        className="relative border border-slate-150 rounded-lg p-3 flex items-start space-x-3 hover:bg-slate-50 cursor-pointer transition-colors bg-white shadow-xs"
                      >
                        <div className="p-2 bg-slate-950 text-orange-400 rounded-md">
                          <Smartphone className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0 pr-6">
                          <h5 className="font-semibold text-slate-800 text-xs truncate">{item.name}</h5>
                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">IMEI: {item.imei}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-xs text-slate-950 font-mono">K {item.price.toLocaleString()}</span>
                            <span 
                              className="text-[9px] text-red-500 font-bold hover:underline cursor-pointer" 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                toggleSaved(item.name); 
                              }}
                            >
                              Remove
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {screen === "thank_you" && (
              <div className="flex-1 flex flex-col p-5 items-center justify-center text-center bg-white overflow-y-auto">
                <div className="relative flex items-center justify-center mb-4">
                  <div className="absolute inset-0 rounded-full bg-green-500/10 blur-md animate-pulse"></div>
                  <div className="relative bg-green-500 text-white p-3.5 rounded-full shadow-md">
                    <Check className="h-7 w-7 stroke-[3.5]" />
                  </div>
                </div>
                
                <h4 className="text-base font-black text-slate-900 tracking-tight">Thank You For Your Order!</h4>
                <p className="text-slate-500 text-[10px] mt-1.5 max-w-[220px] leading-relaxed">
                  Your payment authorization succeeded. The receipt metadata has been sent to our Google Sheets ledger.
                </p>

                {/* Receipt Box */}
                <div className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3.5 my-4 text-center">
                  <span className="text-[8px] uppercase font-bold text-slate-400 font-mono tracking-wider">Your receipt id</span>
                  <p className="text-base font-black text-slate-900 font-mono mt-0.5 tracking-wider">{lastGeneratedOrderId || "RECEIPT-9481"}</p>
                  <p className="text-[9px] text-slate-400 mt-1.5 leading-normal">Use this code to check delivery milestones inside the Account screen.</p>
                </div>

                <div className="space-y-2 w-full">
                  <button 
                    onClick={() => setScreen("catalog")}
                    className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center space-x-1.5 active:scale-95 shadow-sm"
                  >
                    <span>Back to Shop</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <button 
                    onClick={() => setScreen("profile")}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-colors active:scale-95"
                  >
                    Track Status Now
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Simulated Smartphone Navigation Bar */}
          {screen !== "auth" && (
            <div className="bg-white border-t border-slate-100 px-2 py-2 flex items-center justify-around shrink-0 z-10">
              <button 
                onClick={() => setScreen("catalog")}
                className={`flex flex-col items-center space-y-1 ${screen === "catalog" || screen === "product" ? "text-orange-500" : "text-slate-400 hover:text-slate-600"}`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="text-[8px] font-bold">Shop</span>
              </button>

              <button 
                onClick={() => setScreen("wishlist")}
                className={`flex flex-col items-center space-y-1 relative ${screen === "wishlist" ? "text-orange-500" : "text-slate-400 hover:text-slate-600"}`}
              >
                <Heart className="h-4 w-4" />
                {savedItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 text-white rounded-full text-[7px] flex items-center justify-center font-bold">
                    {savedItems.length}
                  </span>
                )}
                <span className="text-[8px] font-bold">Wishlist</span>
              </button>

              <button 
                onClick={() => setScreen("chat")}
                className={`flex flex-col items-center space-y-1 ${screen === "chat" ? "text-orange-500" : "text-slate-400 hover:text-slate-600"}`}
              >
                <div className="relative">
                  <MessageSquare className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1.5 h-1.5 w-1.5 bg-orange-500 rounded-full animate-ping"></span>
                </div>
                <span className="text-[8px] font-bold">AI Chat</span>
              </button>

              <button 
                onClick={() => setScreen("profile")}
                className={`flex flex-col items-center space-y-1 ${screen === "profile" || screen === "cart" || screen === "thank_you" ? "text-orange-500" : "text-slate-400 hover:text-slate-600"}`}
              >
                <User className="h-4 w-4" />
                <span className="text-[8px] font-bold">Account</span>
              </button>
            </div>
          )}
        </div>

        {/* Simulated Home Indicator bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-800 rounded-full"></div>
      </div>
    </div>
  );
}
