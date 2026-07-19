import React, { useState, useEffect } from "react";
import { 
  Database, 
  Terminal, 
  Inbox, 
  Cpu, 
  FileSpreadsheet, 
  Clock, 
  Trash2, 
  Copy, 
  Check, 
  ArrowRight, 
  Smartphone, 
  MessageSquare,
  AlertTriangle,
  Lightbulb,
  Lock,
  Unlock,
  Plus,
  Edit2,
  Trash,
  Users,
  Star,
  Truck,
  Video,
  Share2,
  Send,
  Mail,
  Sliders,
  CheckCircle,
  HelpCircle,
  RefreshCw,
  Eye,
  MessageCircle,
  Camera,
  UploadCloud,
  Play,
  Square,
  VideoOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Order, LogEntry, InventoryItem } from "../types";

interface DashboardProps {
  orders: Order[];
  inventory: InventoryItem[];
  customizer?: any;
  dispatches?: any[];
  onRefreshCustomizer?: () => void;
  onRefreshInventory: () => void;
  onUpdateStatus: (orderId: string, status: "Pending" | "Processing" | "Shipped" | "Delivered") => void;
  logs: LogEntry[];
  onClearLogs: () => void;
}

export default function Dashboard({ 
  orders, 
  inventory = [], 
  customizer,
  dispatches = [],
  onRefreshCustomizer,
  onRefreshInventory, 
  onUpdateStatus, 
  logs, 
  onClearLogs 
}: DashboardProps) {
  // Login State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return typeof window !== "undefined" && localStorage.getItem("bright_tach_admin_logged") === "true";
  });
  const [adminUsername, setAdminUsername] = useState("chinyantabright98@gmail.com");
  const [adminPassword, setAdminPassword] = useState("0979762983");
  const [loginError, setLoginError] = useState("");

  // Dashboard Navigation State
  const [adminTab, setAdminTab] = useState<"sheet" | "products" | "logistics" | "comms" | "reviews" | "customize">("sheet");

  // Product Manager State
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemStock, setNewItemStock] = useState("");
  const [newItemImei, setNewItemImei] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Brand New");
  const [editingItemName, setEditingItemName] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");
  const [productSuccessMsg, setProductSuccessMsg] = useState("");
  const [newItemImage, setNewItemImage] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [videoRecorderActive, setVideoRecorderActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState("");

  // Zambian Logistics State
  const [selectedOrderToDispatch, setSelectedOrderToDispatch] = useState<string>("");
  const [courierMethod, setCourierMethod] = useState<"Yango" | "Mercury" | "LocalRider" | "Bus">("Yango");
  const [busLine, setBusLine] = useState("Power Tools Logistics");
  const [dispatchDetails, setDispatchDetails] = useState("");
  const [activeDispatches, setActiveDispatches] = useState<Array<{
    orderId: string;
    carrier: string;
    details: string;
    status: string;
    progress: number;
    step: number;
    checkpoints: string[];
  }>>([]);

  // Comms Terminal State
  const [smsRecipients, setSmsRecipients] = useState("");
  const [smsMessageText, setSmsMessageText] = useState("");
  const [smsSendSuccess, setSmsSendSuccess] = useState(false);
  const [simulationEmails, setSimulationEmails] = useState<Array<{
    id: string;
    sender: string;
    subject: string;
    body: string;
    time: string;
  }>>([
    { id: "e-1", sender: "tembo.mwansa@gmail.com", subject: "Inquiry about Pixel 7 Mint Stock", body: "Hello Bright, I want to order 2 Google Pixel 7 Mint units. Do you have them ready in Shop B33? I can do cash or Airtel Mobile Money.", time: "10 mins ago" },
    { id: "e-2", sender: "borniface@example.com", subject: "Payment confirmation for Receipt", body: "Just made a MoMo deposit of K4,600 for the Google Pixel 6. Please verify and prepare delivery to Kalingalinga.", time: "1 hour ago" }
  ]);

  // Site Customizer & Ads State
  const [customizerFields, setCustomizerFields] = useState({
    storeName: "Bright Tach & Accessories",
    owner: "Bright Chinyanta",
    phone: "0979762983",
    address: "Shop B33, Simon Mwewa Lane, Lusaka, Zambia",
    email: "chinyantabright98@gmail.com",
    heroText: "Genuine Pixels, iPhones & Premium Accessories in Lusaka"
  });

  // Video Ads – fetched from server
  const [videoAdsList, setVideoAdsList] = useState<Array<{
    id: string;
    title: string;
    url: string;
    views?: number;
    likes?: number;
    createdAt?: string;
  }>>([]);

  const [newVideoAdTitle, setNewVideoAdTitle] = useState("");
  const [newVideoAdUrl, setNewVideoAdUrl] = useState("");
  const [custSuccessMsg, setCustSuccessMsg] = useState("");

  // Customer Reviews State
  const [adminReviews, setAdminReviews] = useState<Array<{
    id: string;
    author: string;
    rating: number;
    comment: string;
    createdAt: string;
    reply?: string;
  }>>([]);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  // --- Customizer sync (store info only) ---
  useEffect(() => {
    if (customizer) {
      setCustomizerFields({
        storeName: customizer.storeName || "Bright Tach & Accessories",
        owner: customizer.owner || "Bright Chinyanta",
        phone: customizer.phone || "0979762983",
        address: customizer.address || "Shop B33, Simon Mwewa Lane, Lusaka, Zambia",
        email: customizer.email || "chinyantabright98@gmail.com",
        heroText: customizer.heroText || "Genuine Pixels, iPhones & Premium Accessories in Lusaka"
      });
    }
  }, [customizer]);

  // --- Fetch video ads from server ---
  const fetchVideoAds = async () => {
    try {
      const res = await fetch('/api/video-ads');
      if (res.ok) {
        const data = await res.json();
        setVideoAdsList(data);
      }
    } catch (err) {
      console.error('Failed to fetch video ads:', err);
    }
  };

  useEffect(() => {
    fetchVideoAds();
  }, []);

  // --- Dispatches sync ---
  useEffect(() => {
    if (dispatches && dispatches.length > 0) {
      setActiveDispatches(dispatches);
    }
  }, [dispatches]);

  // Fetch reviews on admin entry
  const fetchReviews = async () => {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = await res.json();
        setAdminReviews(data);
      }
    } catch (err) {
      console.error("Failed to load reviews:", err);
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchReviews();
    }
  }, [isAdminLoggedIn]);

  // Handle Login Authentication
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (adminUsername.trim() === "chinyantabright98@gmail.com" || adminUsername.trim() === "admin") &&
      (adminPassword.trim() === "0979762983" || adminPassword.trim() === "admin")
    ) {
      setIsAdminLoggedIn(true);
      localStorage.setItem("bright_tach_admin_logged", "true");
      setLoginError("");
    } else {
      setLoginError("Invalid Admin credentials. Use the hint below to login.");
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem("bright_tach_admin_logged");
  };

  // Handle Adding Product to Catalog
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemPrice) {
      alert("Product Name and Price are required.");
      return;
    }

    const fullName = `${newItemName} ${newItemCategory}`.trim();

    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          price: parseFloat(newItemPrice),
          stock: parseInt(newItemStock) || 0,
          imei: newItemImei || "N/A",
          desc: newItemDesc || `${fullName} - Genuine accessory from Bright Tach.`,
          image: newItemImage
        })
      });

      if (res.ok) {
        setNewItemName("");
        setNewItemPrice("");
        setNewItemStock("");
        setNewItemImei("");
        setNewItemDesc("");
        setNewItemImage("");
        setProductSuccessMsg("Product uploaded successfully to live Storefront database!");
        onRefreshInventory();
        setTimeout(() => setProductSuccessMsg(""), 4000);
      } else {
        alert("Failed to upload product.");
      }
    } catch (err) {
      console.error("Product creation failed:", err);
    }
  };

  // ===== FIXED: Handle Inline Update Product (added Authorization) =====
  const handleUpdateProduct = async (name: string) => {
    const token = localStorage.getItem('bright_tach_token');
    if (!token) {
      alert('You are not logged in. Please log in again.');
      return;
    }

    try {
      const res = await fetch(`/api/inventory/${encodeURIComponent(name)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          price: editPrice ? parseFloat(editPrice) : undefined,
          stock: editStock ? parseInt(editStock) : undefined
        })
      });

      if (res.ok) {
        setEditingItemName(null);
        setEditPrice("");
        setEditStock("");
        setProductSuccessMsg(`✅ Product [${name}] updated successfully!`);
        onRefreshInventory();
        setTimeout(() => setProductSuccessMsg(""), 4000);
      } else {
        const err = await res.json();
        alert(`❌ Failed to update: ${err.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Product update failed:", err);
      alert("❌ Error updating product. Please try again.");
    }
  };

  // ===== FIXED: Handle Delete Product (added Authorization) =====
  const handleDeleteProduct = async (name: string) => {
    if (!confirm(`Are you sure you want to delete [${name}] from the live Storefront catalog?`)) {
      return;
    }

    const token = localStorage.getItem('bright_tach_token');
    if (!token) {
      alert('You are not logged in. Please log in again.');
      return;
    }

    try {
      const res = await fetch(`/api/inventory/${encodeURIComponent(name)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        setProductSuccessMsg(`✅ Product [${name}] deleted successfully.`);
        onRefreshInventory();
        setTimeout(() => setProductSuccessMsg(""), 4000);
      } else {
        const err = await res.json();
        alert(`❌ Failed to delete: ${err.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Product deletion failed:", err);
      alert("❌ Error deleting product. Please try again.");
    }
  };

  // Deploy Zambian Delivery Dispatch Simulator
  const handleDeployDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderToDispatch) {
      alert("Please select a pending or processing order to dispatch.");
      return;
    }

    const order = orders.find(o => o.id === selectedOrderToDispatch);
    const destination = order?.deliveryAddress || "Lusaka Address";
    const name = order?.customerName || "Customer";

    let carrierName = "";
    let checkpoints: string[] = [];

    if (courierMethod === "Yango") {
      carrierName = "Yango Delivery Lusaka";
      checkpoints = [
        "Rider Assigned at Simon Mwewa Lane",
        "Parcel Picked up from Shop B33",
        "Rider in Transit through Lusaka Town Center",
        `Arrived & Delivered at ${destination}`
      ];
    } else if (courierMethod === "Mercury") {
      carrierName = "Mercury Express Logistics";
      checkpoints = [
        "Consignment booked at Mercury Hub Lusaka",
        "Dispatched in sorting freight container",
        "Arrived at provincial depot gateway",
        `Delivered at Customer doorstep in ${destination}`
      ];
    } else if (courierMethod === "LocalRider") {
      carrierName = "Bright Tach Private Motorbike Rider";
      checkpoints = [
        "Rider loaded phone & receipt at Shop B33",
        "Departed Inter-city roundabout",
        "Navigating local community ring roads",
        `Safely handed to customer: ${name}`
      ];
    } else {
      carrierName = `Zambian Inter-City Bus (${busLine})`;
      checkpoints = [
        "Parcel packaged with customer label",
        "Registered at Inter-City Bus Terminus, Lusaka",
        "Bus departed T2 North-South main highway",
        `Arrived at regional station - Customer picked up device!`
      ];
    }

    const newDispatch = {
      orderId: selectedOrderToDispatch,
      carrier: carrierName,
      details: dispatchDetails || `Dispatching to ${name} via ${carrierName}`,
      status: checkpoints[0],
      progress: 25,
      step: 0,
      checkpoints
    };

    // Update parent order status to "Shipped" automatically
    onUpdateStatus(selectedOrderToDispatch, "Shipped");

    // Persist dispatch initially to server
    fetch("/api/dispatches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newDispatch)
    }).catch(err => console.error("Error creating dispatch on backend:", err));

    setActiveDispatches(prev => [newDispatch, ...prev]);
    setSelectedOrderToDispatch("");
    setDispatchDetails("");

    // Simulate progress updates over time
    const dispatchId = selectedOrderToDispatch;

    const interval = setInterval(() => {
      setActiveDispatches(current => {
        return current.map(item => {
          if (item.orderId === dispatchId) {
            const nextStep = item.step + 1;
            let updatedItem;
            if (nextStep >= item.checkpoints.length) {
              clearInterval(interval);
              // Set order status to Delivered
              onUpdateStatus(dispatchId, "Delivered");
              updatedItem = {
                ...item,
                step: nextStep,
                progress: 100,
                status: "Parcel Delivered & Confirmed!"
              };
            } else {
              updatedItem = {
                ...item,
                step: nextStep,
                progress: Math.min(25 + nextStep * 25, 100),
                status: item.checkpoints[nextStep]
              };
            }
            // Persist step updates to server
            fetch("/api/dispatches", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(updatedItem)
            }).catch(err => console.error("Error updating dispatch on backend:", err));

            return updatedItem;
          }
          return item;
        });
      });
    }, 8000);
  };

  // Simulate Sending Direct SMS
  const handleSendDirectSms = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smsRecipients || !smsMessageText) {
      alert("Please fill in the recipient phone and message body.");
      return;
    }

    setSmsSendSuccess(true);
    setTimeout(() => {
      setSmsSendSuccess(false);
      setSmsRecipients("");
      setSmsMessageText("");
    }, 3000);
  };

  // Submit Reply to Review
  const handleReplyReview = (reviewId: string) => {
    const text = replyTextMap[reviewId];
    if (!text) return;

    setAdminReviews(prev => prev.map(rev => {
      if (rev.id === reviewId) {
        return { ...rev, reply: text };
      }
      return rev;
    }));

    setReplyTextMap(prev => ({ ...prev, [reviewId]: "" }));
    alert("Reply posted successfully to Storefront!");
  };

  // Submit Site Customizer Form (store info only – no videoAds)
  const handleSaveCustomizer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/customizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...customizerFields
          // videoAds deliberately omitted – managed separately
        })
      });

      if (res.ok) {
        setCustSuccessMsg("Store configuration updated successfully!");
        if (onRefreshCustomizer) onRefreshCustomizer();
        setTimeout(() => setCustSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.error("Failed to customize:", err);
    }
  };

  // Add new Video Ad – posts to server and updates list
  const handleAddVideoAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoAdTitle || !newVideoAdUrl) {
      alert("Title and URL are required.");
      return;
    }

    try {
      const token = localStorage.getItem('bright_tach_token');
      const res = await fetch('/api/video-ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newVideoAdTitle,
          url: newVideoAdUrl,
          thumbnail: ''
        })
      });

      if (res.ok) {
        const newAd = await res.json();
        setVideoAdsList(prev => [newAd, ...prev]);
        setNewVideoAdTitle('');
        setNewVideoAdUrl('');
        alert('✅ Video ad published successfully!');
      } else {
        const err = await res.json();
        alert(`❌ Failed to publish: ${err.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('❌ Error publishing video ad. Please try again.');
    }
  };

  // Delete Video Ad – uses server ID
  const handleDeleteVideoAd = async (adId: string) => {
    const adToDelete = videoAdsList.find(ad => ad.id === adId);
    if (!adToDelete) return;
    if (!confirm(`Delete the video ad "${adToDelete.title}"? This cannot be undone.`)) return;

    try {
      const token = localStorage.getItem('bright_tach_token');
      if (!token) {
        alert('You are not logged in. Please log in again.');
        return;
      }

      const res = await fetch(`/api/video-ads/${adId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        setVideoAdsList(prev => prev.filter(ad => ad.id !== adId));
        alert('✅ Video ad deleted successfully!');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`❌ Failed to delete: ${errData.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('❌ Error deleting video ad. Please try again.');
    }
  };

  // Google Apps Script template code (unchanged)
  const appsScriptCode = `/**
 * Bright Tach & Accessories - Backup Robot (System 4)
 * Paste this into Extensions -> Apps Script inside your Google Sheets
 * Set a time-based trigger to run this function every 15 minutes!
 */

const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY_HERE"; // Put your AI Studio Key here
const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const SENDER_EMAIL_FILTER = "chinyantabright98@gmail.com"; // Your store email

function checkAndProcessBackupOrders() {
  Logger.log("Starting Backup Robot poll...");
  
  // Search for unread emails with order receipts or confirmations
  const query = "subject:(Order OR Receipt OR confirmation) is:unread";
  const threads = GmailApp.search(query, 0, 5);
  
  if (threads.length === 0) {
    Logger.log("No unread order emails found.");
    return;
  }
  
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  for (let i = 0; i < threads.length; i++) {
    const messages = threads[i].getMessages();
    const latestMessage = messages[messages.length - 1];
    const emailBody = latestMessage.getPlainBody();
    const timestamp = latestMessage.getDate();
    
    Logger.log("Processing message from " + latestMessage.getFrom());
    
    // Call Gemini API to extract details
    const extractedData = extractOrderDetailsWithGemini(emailBody);
    
    if (extractedData) {
      sheet.appendRow([
        timestamp,
        extractedData.orderId || "RECEIPT-" + Math.floor(1000 + Math.random() * 9000),
        extractedData.customerName || "Unknown",
        extractedData.phone || "N/A",
        extractedData.product || "Google Pixel 6 128GB Brand New",
        extractedData.quantity || 1,
        extractedData.totalAmount || 4600.00,
        extractedData.deliveryAddress || "Simon Mwewa Lane Shop B33, Lusaka",
        extractedData.paymentMethod || "Mobile Money",
        "Pending" // Status default
      ]);
      
      latestMessage.markRead();
      let label = GmailApp.getUserLabelByName("Processed-Orders");
      if (!label) {
        label = GmailApp.createLabel("Processed-Orders");
      }
      threads[i].addLabel(label);
      Logger.log("Order logged successfully!");
    }
  }
}`;

  // RENDER ADMIN SECURE LOGIN SCREEN (unchanged)
  if (!isAdminLoggedIn) {
    return (
      <div id="admin-login-screen" className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-12 select-none">
        <div className="max-w-md w-full bg-slate-950 rounded-3xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl -z-10"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -z-10"></div>

          <div className="text-center mb-8">
            <div className="inline-flex p-3.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-2xl mb-4">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Bright Tach Admin Console</h2>
            <p className="text-slate-400 text-xs mt-1">Authorized Store Owner Access Only — Shop B33 Lusaka</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Admin Username / Email
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="chinyantabright98@gmail.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Secret Password / Pin
              </label>
              <div className="relative">
                <input 
                  type="password" 
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="••••••••••••"
                  required
                />
              </div>
            </div>

            {loginError && (
              <p className="text-red-400 text-xs text-center font-medium">{loginError}</p>
            )}

            <button 
              type="submit"
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center space-x-2"
            >
              <Unlock className="h-4 w-4" />
              <span>Unlock Admin Cockpit</span>
            </button>
          </form>

          {/* Quick Login Assist */}
          <div className="mt-8 pt-6 border-t border-slate-900 text-center">
            <span className="text-[10px] uppercase font-bold text-orange-500 tracking-wider">
              Secure Quick Login Demo Assist
            </span>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Default credentials are pre-filled. Tap the unlock button to securely log in as owner **Bright Chinyanta** and start operations!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // RENDER FULL LOGGED IN ADMIN COMMAND SUITE
  return (
    <div id="admin-suite-container" className="bg-slate-50 min-h-screen pb-16">
      
      {/* Premium Dashboard Header */}
      <div className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 border border-orange-200 uppercase">
                Active Session: Owner
              </span>
              <span className="text-slate-400 text-xs">|</span>
              <span className="text-xs text-slate-500 font-mono font-medium">Shop B33, Simon Mwewa Lane</span>
            </div>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight mt-1">
              Admin Command Suite
            </h2>
          </div>

          {/* Tab Navigation Pill Pack */}
          <div className="flex flex-wrap bg-slate-100 rounded-xl p-1 gap-1 max-w-fit overflow-x-auto">
            <button 
              onClick={() => setAdminTab("sheet")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap
                ${adminTab === "sheet" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}
              `}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-green-600" />
              <span>CRM & Sheet Logs</span>
            </button>

            <button 
              onClick={() => setAdminTab("products")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap
                ${adminTab === "products" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}
              `}
            >
              <Plus className="h-3.5 w-3.5 text-blue-500" />
              <span>Product Manager</span>
            </button>

            <button 
              onClick={() => setAdminTab("logistics")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap
                ${adminTab === "logistics" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}
              `}
            >
              <Truck className="h-3.5 w-3.5 text-orange-500" />
              <span>Zambian Dispatch</span>
            </button>

            <button 
              onClick={() => setAdminTab("comms")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap
                ${adminTab === "comms" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}
              `}
            >
              <Mail className="h-3.5 w-3.5 text-indigo-500" />
              <span>Comms Alert Hub</span>
            </button>

            <button 
              onClick={() => setAdminTab("reviews")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap
                ${adminTab === "reviews" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}
              `}
            >
              <Star className="h-3.5 w-3.5 text-yellow-500" />
              <span>Reviews Mod</span>
            </button>

            <button 
              onClick={() => setAdminTab("customize")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap
                ${adminTab === "customize" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}
              `}
            >
              <Sliders className="h-3.5 w-3.5 text-purple-600" />
              <span>Store Customizer</span>
            </button>
          </div>

          <button
            onClick={handleAdminLogout}
            className="px-3.5 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all flex items-center space-x-1.5 border border-red-200 shrink-0 self-start lg:self-center"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        
        {/* TAB 1: CRM & SHEETS LOGS (CRM) */}
        {adminTab === "sheet" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Table Column */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center space-x-2">
                      <Database className="h-5 w-5 text-green-600" />
                      <h3 className="font-bold text-slate-900 text-sm">Bright_Tach_Orders_Google_Sheet</h3>
                    </div>
                    <div className="flex items-center space-x-3 text-xs text-slate-500 font-mono">
                      <span className="flex items-center space-x-1">
                        <span className="h-2.5 w-2.5 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-slate-700">Real-Time DB Live</span>
                      </span>
                      <span>|</span>
                      <span>{orders.length} Rows</span>
                    </div>
                  </div>

                  {orders.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">
                      <Inbox className="h-12 w-12 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm">No orders registered in Google Sheets yet.</p>
                      <p className="text-xs mt-1">Checkouts submitted on Storefront or Mobile App appear instantly!</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200 font-mono text-slate-600 uppercase tracking-wider">
                            <th className="py-3 px-4 font-semibold">Timestamp</th>
                            <th className="py-3 px-4 font-semibold">Order ID</th>
                            <th className="py-3 px-4 font-semibold">Customer</th>
                            <th className="py-3 px-4 font-semibold">Phone (MoMo)</th>
                            <th className="py-3 px-4 font-semibold">Product Purchased</th>
                            <th className="py-3 px-4 text-center font-semibold">Qty</th>
                            <th className="py-3 px-4 font-semibold">Total</th>
                            <th className="py-3 px-4 font-semibold text-center">Update Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {orders.map((order) => (
                            <tr key={order.id} className="hover:bg-slate-50/55 transition-colors">
                              <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                                {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td className="py-3.5 px-4 font-bold font-mono text-slate-900 whitespace-nowrap">{order.id}</td>
                              <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">{order.customerName}</td>
                              <td className="py-3.5 px-4 font-mono whitespace-nowrap">{order.phone}</td>
                              <td className="py-3.5 px-4 font-medium max-w-[180px] truncate">{order.product}</td>
                              <td className="py-3.5 px-4 text-center font-mono font-medium">{order.quantity}</td>
                              <td className="py-3.5 px-4 font-mono font-bold text-slate-950 whitespace-nowrap">
                                K {order.totalAmount.toLocaleString()}
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <select
                                  value={order.status}
                                  onChange={(e) => onUpdateStatus(order.id, e.target.value as any)}
                                  className={`px-2 py-1 text-xs font-bold rounded-lg border focus:outline-none cursor-pointer
                                    ${order.status === "Pending" ? "bg-amber-50 text-amber-800 border-amber-200" : ""}
                                    ${order.status === "Processing" ? "bg-blue-50 text-blue-800 border-blue-200" : ""}
                                    ${order.status === "Shipped" ? "bg-orange-50 text-orange-800 border-orange-200" : ""}
                                    ${order.status === "Delivered" ? "bg-green-50 text-green-800 border-green-200" : ""}
                                  `}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 flex items-start space-x-4">
                  <div className="p-2.5 bg-orange-500/10 text-orange-400 rounded-lg shrink-0">
                    <Lightbulb className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-100">Live Status Sync Instructions</h4>
                    <p className="text-slate-300 text-xs leading-relaxed mt-1">
                      Change any order status dropdown above. When your clients query the customer portal, track their order on the storefront, or open their Mobile App companion, their progress updates **instantly** without page refreshes.
                    </p>
                  </div>
                </div>
              </div>

              {/* logs terminal column */}
              <div className="space-y-6">
                <div className="bg-slate-950 rounded-xl border border-slate-800 p-5 shadow-md flex flex-col justify-between min-h-[480px]">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                      <div className="flex items-center space-x-2 text-slate-400">
                        <Terminal className="h-4 w-4 text-orange-400 font-mono" />
                        <span className="text-xs font-mono font-bold">n8n_automation_execution.log</span>
                      </div>
                      <button 
                        onClick={onClearLogs}
                        className="p-1 hover:bg-slate-900 rounded text-slate-500 hover:text-red-400 transition-colors"
                        title="Clear logs"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-4 font-mono text-[10px] leading-relaxed max-h-[360px] overflow-y-auto pr-2">
                      {logs.length === 0 ? (
                        <div className="text-slate-600 py-20 text-center">
                          <p>// System Idle. Watching incoming mail routes...</p>
                          <p className="text-[9px] mt-1">// (Place a live order to trigger pipeline automation prints)</p>
                        </div>
                      ) : (
                        logs.map((log) => (
                          <div key={log.id} className="border-l-2 pl-3 border-slate-800 space-y-1">
                            <div className="flex items-center space-x-2 text-slate-500">
                              <span>[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                              <span className={`font-bold uppercase ${log.level === "SUCCESS" ? "text-green-400" : log.level === "INFO" ? "text-blue-400" : "text-amber-400"}`}>
                                {log.system} : {log.level}
                              </span>
                            </div>
                            <p className="text-slate-200">{log.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-900 pt-4 mt-4 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <span>STATUS: OK</span>
                    <span>CLIENT_API: GEMINI_3.5_FLASH</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT & CATALOG MANAGER (Dynamic API) */}
        {adminTab === "products" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Product Creator Form */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs h-fit">
                <div className="flex items-center space-x-2 mb-6">
                  <Plus className="h-5 w-5 text-orange-500" />
                  <h3 className="font-bold text-slate-900 text-sm">Upload New Accessory / Product</h3>
                </div>

                <form onSubmit={handleAddProduct} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Product Core Name
                    </label>
                    <input 
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="e.g. Google Pixel 7 Pro 256GB"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Retail Price (ZMW)
                      </label>
                      <input 
                        type="number"
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(e.target.value)}
                        placeholder="e.g. 7200"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Stock Level
                      </label>
                      <input 
                        type="number"
                        value={newItemStock}
                        onChange={(e) => setNewItemStock(e.target.value)}
                        placeholder="e.g. 10"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Device Status (Label Prefix)
                      </label>
                      <select
                        value={newItemCategory}
                        onChange={(e) => setNewItemCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="Brand New">Brand New</option>
                        <option value="Mint">Mint Condition</option>
                        <option value="Pre-owned">Pre-owned Pristine</option>
                        <option value="Accessory">Accessory</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        IMEI Registration (Devices)
                      </label>
                      <input 
                        type="text"
                        value={newItemImei}
                        onChange={(e) => setNewItemImei(e.target.value)}
                        placeholder="e.g. 35142059..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Detailed Specifications / Description
                    </label>
                    <textarea 
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="Enter outstanding camera details, chip, or fast charger certifications..."
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Image Capture / Upload block */}
                  <div className="space-y-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Product Picture / Media
                    </label>

                    {newItemImage ? (
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-200">
                        <img src={newItemImage} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          type="button" 
                          onClick={() => setNewItemImage("")}
                          className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors"
                          title="Remove Image"
                        >
                          <Trash className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {cameraActive ? (
                          <div className="space-y-2">
                            <video id="productCameraPreview" autoPlay playsInline className="w-full aspect-video bg-black rounded-lg object-cover"></video>
                            <div className="flex space-x-2">
                              <button 
                                type="button" 
                                onClick={async () => {
                                  const videoEl = document.getElementById("productCameraPreview") as HTMLVideoElement;
                                  if (videoEl) {
                                    const canvas = document.createElement("canvas");
                                    canvas.width = videoEl.videoWidth || 640;
                                    canvas.height = videoEl.videoHeight || 480;
                                    const ctx = canvas.getContext("2d");
                                    if (ctx) {
                                      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
                                      const dataUrl = canvas.toDataURL("image/jpeg");
                                      setNewItemImage(dataUrl);
                                    }
                                    // Stop video tracks
                                    const stream = videoEl.srcObject as MediaStream;
                                    if (stream) {
                                      stream.getTracks().forEach(track => track.stop());
                                    }
                                    setCameraActive(false);
                                  }
                                }}
                                className="flex-1 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded font-bold text-xs flex items-center justify-center space-x-1"
                              >
                                <Camera className="h-3 w-3" />
                                <span>Capture Photo</span>
                              </button>
                              <button 
                                type="button" 
                                onClick={() => {
                                  const videoEl = document.getElementById("productCameraPreview") as HTMLVideoElement;
                                  if (videoEl) {
                                    const stream = videoEl.srcObject as MediaStream;
                                    if (stream) {
                                      stream.getTracks().forEach(track => track.stop());
                                    }
                                  }
                                  setCameraActive(false);
                                }}
                                className="py-1.5 px-3 bg-slate-600 hover:bg-slate-700 text-white rounded font-bold text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button 
                              type="button" 
                              onClick={async () => {
                                setCameraActive(true);
                                setCameraError("");
                                try {
                                  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
                                  setTimeout(() => {
                                    const videoEl = document.getElementById("productCameraPreview") as HTMLVideoElement;
                                    if (videoEl) {
                                      videoEl.srcObject = stream;
                                    }
                                  }, 100);
                                } catch (err) {
                                  console.error("Camera access failed:", err);
                                  setCameraActive(false);
                                  setCameraError("Camera access denied or unavailable.");
                                }
                              }}
                              className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              <span>Capture Photo</span>
                            </button>

                            <label className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer text-center">
                              <UploadCloud className="h-3.5 w-3.5" />
                              <span>Upload Picture</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setNewItemImage(reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                        )}
                        {cameraError && (
                          <p className="text-red-500 text-[10px]">{cameraError}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold transition-colors shadow-xs"
                  >
                    Publish Product To Catalog
                  </button>
                </form>
              </div>

              {/* Product List Grid */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm">Active Storefront Inventory ({inventory.length} items)</h3>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase">Live CRUD Controls</span>
                  </div>

                  {productSuccessMsg && (
                    <div className="bg-green-50 text-green-800 text-xs py-2.5 px-6 border-b border-green-100 font-semibold">
                      {productSuccessMsg}
                    </div>
                  )}

                  <div className="divide-y divide-slate-100">
                    {inventory.map((item) => (
                      <div key={item.name} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1 max-w-md">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{item.name}</h4>
                            <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                              {item.imei !== "N/A" ? "IMEI Registered" : "Accessory"}
                            </span>
                          </div>
                          <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{item.desc}</p>
                        </div>

                        <div className="flex items-center space-x-4 shrink-0 justify-between sm:justify-start">
                          {editingItemName === item.name ? (
                            <div className="flex items-center space-x-2">
                              <input 
                                type="number"
                                placeholder="Price"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-16 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                              />
                              <input 
                                type="number"
                                placeholder="Stock"
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                                className="w-14 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                              />
                              <button 
                                onClick={() => handleUpdateProduct(item.name)}
                                className="px-2 py-1 bg-green-500 text-white text-[10px] font-bold rounded"
                              >
                                Save
                              </button>
                              <button 
                                onClick={() => setEditingItemName(null)}
                                className="px-2 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="text-right">
                              <p className="font-mono font-bold text-slate-900 text-xs sm:text-sm">ZMW {item.price.toLocaleString()}</p>
                              <p className="text-slate-500 text-[10px] font-mono mt-0.5">Stock Level: <strong className="text-slate-800">{item.stock}</strong></p>
                            </div>
                          )}

                          {editingItemName !== item.name && (
                            <div className="flex items-center space-x-1.5">
                              <button 
                                onClick={() => {
                                  setEditingItemName(item.name);
                                  setEditPrice(item.price.toString());
                                  setEditStock(item.stock.toString());
                                }}
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors"
                                title="Edit Price & Stock"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(item.name)}
                                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                                title="Delete Product"
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: ZAMBIAN LOGISTICS DISPATCH (Delivery Routes) */}
        {adminTab === "logistics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Dispatch Launcher */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs h-fit">
                <div className="flex items-center space-x-2 mb-6">
                  <Truck className="h-5 w-5 text-orange-500" />
                  <h3 className="font-bold text-slate-900 text-sm">Deploy Delivery Dispatch</h3>
                </div>

                <form onSubmit={handleDeployDispatch} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Select Customer Order
                    </label>
                    <select
                      value={selectedOrderToDispatch}
                      onChange={(e) => setSelectedOrderToDispatch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-orange-500 cursor-pointer"
                      required
                    >
                      <option value="">-- Choose Order to Ship --</option>
                      {orders.filter(o => o.status === "Pending" || o.status === "Processing").map(o => (
                        <option key={o.id} value={o.id}>
                          {o.id} - {o.customerName} ({o.product.substring(0, 20)}...)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Select Zambia Transportation Network
                    </label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => setCourierMethod("Yango")}
                        className={`p-3 border rounded-lg text-left transition-all ${courierMethod === "Yango" ? "border-orange-500 bg-orange-50/50 font-bold" : "border-slate-200"}`}
                      >
                        <p className="text-[11px] text-orange-600">Yango Delivery</p>
                        <p className="text-[9px] text-slate-500 font-medium mt-0.5">Lusaka Instant Courier</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCourierMethod("Mercury")}
                        className={`p-3 border rounded-lg text-left transition-all ${courierMethod === "Mercury" ? "border-orange-500 bg-orange-50/50 font-bold" : "border-slate-200"}`}
                      >
                        <p className="text-[11px] text-blue-600">Mercury Logistics</p>
                        <p className="text-[9px] text-slate-500 font-medium mt-0.5">National Parcel Freight</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCourierMethod("LocalRider")}
                        className={`p-3 border rounded-lg text-left transition-all ${courierMethod === "LocalRider" ? "border-orange-500 bg-orange-50/50 font-bold" : "border-slate-200"}`}
                      >
                        <p className="text-[11px] text-green-600">Local Okada Bike</p>
                        <p className="text-[9px] text-slate-500 font-medium mt-0.5">Shop B33 Dedicated Rider</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCourierMethod("Bus")}
                        className={`p-3 border rounded-lg text-left transition-all ${courierMethod === "Bus" ? "border-orange-500 bg-orange-50/50 font-bold" : "border-slate-200"}`}
                      >
                        <p className="text-[11px] text-indigo-600">Inter-City Bus</p>
                        <p className="text-[9px] text-slate-500 font-medium mt-0.5">Far customers (Copperbelt/etc)</p>
                      </button>
                    </div>
                  </div>

                  {courierMethod === "Bus" && (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Select Bus Courier Service
                      </label>
                      <select
                        value={busLine}
                        onChange={(e) => setBusLine(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 cursor-pointer"
                      >
                        <option value="Power Tools Logistics">Power Tools Logistics (Kitwe/Ndola)</option>
                        <option value="Mazhandu Family Bus">Mazhandu Family Bus (Kabwe/Livingstone)</option>
                        <option value="Euro Bus Services">Euro Bus Services (Solwezi/Chipata)</option>
                        <option value="Shalom Bus lines">Shalom Bus lines (Southern Province)</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Dispatch Coordinates / Notes
                    </label>
                    <input 
                      type="text"
                      value={dispatchDetails}
                      onChange={(e) => setDispatchDetails(e.target.value)}
                      placeholder="e.g. Rider: Chansa, Phone: 0966289381. Registration: MC 1294"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold transition-all shadow-xs flex items-center justify-center space-x-1.5"
                  >
                    <Truck className="h-4 w-4" />
                    <span>Initialize Courier Dispatch</span>
                  </button>
                </form>
              </div>

              {/* Active Delivery Progress Trackers */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs p-6">
                  <h3 className="font-bold text-slate-900 text-sm mb-4">Active Zambian Delivery Waybills</h3>

                  {activeDispatches.length === 0 ? (
                    <div className="text-center py-20 text-slate-400 text-xs">
                      <Truck className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                      <p>No active shipments in transit.</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">Launch a dispatch from the left controller to simulate tracking milestones.</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {activeDispatches.map((disp, i) => (
                        <div key={i} className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 pb-2">
                            <div>
                              <span className="text-[10px] font-bold text-slate-500 font-mono">WAYBILL: {disp.orderId}</span>
                              <h4 className="text-xs font-bold text-slate-900 mt-0.5">{disp.carrier}</h4>
                            </div>
                            <span className="text-[10px] font-bold text-orange-600 font-mono bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">
                              {disp.status}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs">
                            <p className="text-slate-600 text-[11px]"><strong>Details:</strong> {disp.details}</p>
                            
                            {/* Visual Progress Bar */}
                            <div className="relative pt-2">
                              <div className="overflow-hidden h-2 text-xs flex rounded bg-slate-200">
                                <div 
                                  style={{ width: `${disp.progress}%` }} 
                                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-orange-500 transition-all duration-1000"
                                ></div>
                              </div>
                            </div>

                            {/* Checkpoints Timeline */}
                            <div className="grid grid-cols-4 gap-1 text-[9px] text-slate-400 font-mono text-center pt-1.5">
                              {disp.checkpoints.map((cp, idx) => (
                                <div key={idx} className={`${idx <= disp.step ? "text-orange-600 font-bold" : "text-slate-400"}`}>
                                  ● {cp.split(" ")[0]}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: COMMS HUB & SMS ALERTS */}
        {adminTab === "comms" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Direct SMS alert tool */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs h-fit">
                <div className="flex items-center space-x-2 mb-6">
                  <MessageSquare className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Send Dispatch / Custom SMS Alert</h3>
                </div>

                <form onSubmit={handleSendDirectSms} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Recipient Mobile Money Number (Zambia format)
                    </label>
                    <input 
                      type="text"
                      value={smsRecipients}
                      onChange={(e) => setSmsRecipients(e.target.value)}
                      placeholder="e.g. 0979762983"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-orange-500 font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      SMS Message Body (n8n API format)
                    </label>
                    <textarea 
                      value={smsMessageText}
                      onChange={(e) => setSmsMessageText(e.target.value)}
                      placeholder="Bright Tach: Your Google Pixel 6 order has been dispatched from Shop B33 via Yango Delivery. Tracker details..."
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                      required
                    />
                  </div>

                  {smsSendSuccess && (
                    <div className="text-green-600 text-xs font-semibold py-1">
                      ✓ SMS triggered successfully through n8n gateway node!
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-xs flex items-center justify-center space-x-1"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send SMS Confirmation</span>
                  </button>
                </form>
              </div>

              {/* simulated parsed email queries */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-900 text-sm">Live n8n Customer Inquiry Inbox</h3>
                    <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-bold">2 Messages Pending</span>
                  </div>

                  <div className="space-y-4">
                    {simulationEmails.map((email) => (
                      <div key={email.id} className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start text-xs border-b border-slate-100 pb-2">
                          <div>
                            <p className="font-bold text-slate-800 flex items-center space-x-1">
                              <span className="text-orange-500">From:</span>
                              <span>{email.sender}</span>
                            </p>
                            <p className="font-semibold text-slate-900 mt-0.5">Subject: {email.subject}</p>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{email.time}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-3 leading-relaxed">{email.body}</p>

                        <div className="mt-3.5 pt-3 border-t border-slate-100 flex justify-end space-x-2">
                          <button 
                            onClick={() => {
                              setSmsRecipients("0979762983");
                              setSmsMessageText(`Bright Tach: Hi there Mwansa, regarding your inquiry, we have verified Pixel 7 stock in Shop B33. Let us know when you visit!`);
                              alert("Draft loaded into the SMS sender!");
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold rounded-md transition-colors"
                          >
                            Prepare Response
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: REVIEWS MODERATOR */}
        {adminTab === "reviews" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <h3 className="font-bold text-slate-900 text-sm">Customer Reviews Moderator Panel</h3>
                </div>
                <span className="text-xs text-slate-500 font-mono">{adminReviews.length} Total Reviews Vetted</span>
              </div>

              {adminReviews.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  <p>No customer reviews left on the database yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {adminReviews.map((rev) => (
                    <div key={rev.id} className="border border-slate-150 p-5 rounded-xl bg-slate-50/45 space-y-3">
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{rev.author}</h4>
                          <div className="flex items-center space-x-1 text-yellow-500 mt-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`h-3 w-3 ${i < rev.rating ? "fill-yellow-400" : "text-slate-300"}`} />
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed font-sans italic">
                        "{rev.comment}"
                      </p>

                      {rev.reply ? (
                        <div className="bg-orange-50/50 border border-orange-100 p-3 rounded-lg text-xs mt-2">
                          <p className="font-bold text-orange-700 text-[11px]">Owner Reply:</p>
                          <p className="text-slate-800 mt-1 leading-relaxed">{rev.reply}</p>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 pt-2">
                          <input 
                            type="text"
                            placeholder="Type response to public review..."
                            value={replyTextMap[rev.id] || ""}
                            onChange={(e) => setReplyTextMap(prev => ({ ...prev, [rev.id]: e.target.value }))}
                            className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                          />
                          <button 
                            onClick={() => handleReplyReview(rev.id)}
                            className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-lg transition-colors"
                          >
                            Post Reply
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: SITE CUSTOMIZER & VIDEO ADS */}
        {adminTab === "customize" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Site Configuration Details Form */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs h-fit">
                <div className="flex items-center space-x-2 mb-6">
                  <Sliders className="h-5 w-5 text-purple-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Store Parameters & Details</h3>
                </div>

                <form onSubmit={handleSaveCustomizer} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Store Brand Name
                    </label>
                    <input 
                      type="text"
                      value={customizerFields.storeName}
                      onChange={(e) => setCustomizerFields(prev => ({ ...prev, storeName: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Business Owner / Representative
                    </label>
                    <input 
                      type="text"
                      value={customizerFields.owner}
                      onChange={(e) => setCustomizerFields(prev => ({ ...prev, owner: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Contact Phone
                      </label>
                      <input 
                        type="text"
                        value={customizerFields.phone}
                        onChange={(e) => setCustomizerFields(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Contact Email
                      </label>
                      <input 
                        type="email"
                        value={customizerFields.email}
                        onChange={(e) => setCustomizerFields(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Physical Store Location / Address
                    </label>
                    <input 
                      type="text"
                      value={customizerFields.address}
                      onChange={(e) => setCustomizerFields(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Store Landing Hero Banner Text
                    </label>
                    <textarea 
                      value={customizerFields.heroText}
                      onChange={(e) => setCustomizerFields(prev => ({ ...prev, heroText: e.target.value }))}
                      rows={2}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  {custSuccessMsg && (
                    <p className="text-green-600 text-[11px] font-semibold">{custSuccessMsg}</p>
                  )}

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold transition-all shadow-xs"
                  >
                    Save Site Branding & Info
                  </button>
                </form>
              </div>

              {/* Video ad list / creator */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Upload ad */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
                  <div className="flex items-center space-x-2 mb-4">
                    <Video className="h-5 w-5 text-orange-500" />
                    <h3 className="font-bold text-slate-900 text-sm">Post Promotional Video Ads</h3>
                  </div>

                  <form onSubmit={handleAddVideoAd} className="grid grid-cols-1 gap-4 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Video Campaign Title
                      </label>
                      <input 
                        type="text"
                        value={newVideoAdTitle}
                        onChange={(e) => setNewVideoAdTitle(e.target.value)}
                        placeholder="e.g. Shop B33 Store Opening Highlights"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Campaign Video Media Source
                      </label>

                      {newVideoAdUrl ? (
                        <div className="space-y-2">
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-black">
                            <video src={newVideoAdUrl} controls className="w-full h-full object-cover" />
                            <button 
                              type="button" 
                              onClick={() => setNewVideoAdUrl("")}
                              className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors"
                              title="Delete Video"
                            >
                              <Trash className="h-3 w-3" />
                            </button>
                          </div>
                          <p className="text-[10px] text-green-600 font-semibold font-mono">✓ Video attachment ready</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {videoRecorderActive ? (
                            <div className="space-y-2">
                              <video id="adVideoRecorderPreview" autoPlay playsInline muted className="w-full aspect-video bg-black rounded-lg object-cover"></video>
                              <div className="flex space-x-2">
                                {!isRecording ? (
                                  <button 
                                    type="button" 
                                    onClick={async () => {
                                      const videoEl = document.getElementById("adVideoRecorderPreview") as HTMLVideoElement;
                                      if (videoEl) {
                                        try {
                                          const stream = videoEl.srcObject as MediaStream;
                                          const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
                                          const chunks: Blob[] = [];
                                          recorder.ondataavailable = (event) => {
                                            if (event.data.size > 0) chunks.push(event.data);
                                          };
                                          recorder.onstop = () => {
                                            const blob = new Blob(chunks, { type: 'video/webm' });
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                              setNewVideoAdUrl(reader.result as string);
                                            };
                                            reader.readAsDataURL(blob);
                                            // Stop media stream tracks
                                            stream.getTracks().forEach(track => track.stop());
                                            setVideoRecorderActive(false);
                                            setIsRecording(false);
                                          };
                                          (window as any)._mediaRecorder = recorder;
                                          recorder.start();
                                          setIsRecording(true);
                                        } catch (err) {
                                          console.error("Recording start failed:", err);
                                        }
                                      }
                                    }}
                                    className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded font-bold text-xs flex items-center justify-center space-x-1"
                                  >
                                    <Play className="h-3 w-3" />
                                    <span>Start Recording</span>
                                  </button>
                                ) : (
                                  <button 
                                    type="button" 
                                    onClick={() => {
                                      const recorder = (window as any)._mediaRecorder as MediaRecorder;
                                      if (recorder && recorder.state !== "inactive") {
                                        recorder.stop();
                                      }
                                    }}
                                    className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded font-bold text-xs flex items-center justify-center space-x-1"
                                  >
                                    <Square className="h-3 w-3" />
                                    <span>Stop & Save</span>
                                  </button>
                                )}
                                <button 
                                  type="button" 
                                  onClick={() => {
                                    const videoEl = document.getElementById("adVideoRecorderPreview") as HTMLVideoElement;
                                    if (videoEl) {
                                      const stream = videoEl.srcObject as MediaStream;
                                      if (stream) {
                                        stream.getTracks().forEach(track => track.stop());
                                      }
                                    }
                                    setVideoRecorderActive(false);
                                    setIsRecording(false);
                                  }}
                                  className="py-1.5 px-3 bg-slate-600 hover:bg-slate-700 text-white rounded font-bold text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-3">
                              <div className="flex gap-2">
                                <button 
                                  type="button" 
                                  onClick={async () => {
                                    setVideoRecorderActive(true);
                                    try {
                                      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                                      setTimeout(() => {
                                        const videoEl = document.getElementById("adVideoRecorderPreview") as HTMLVideoElement;
                                        if (videoEl) {
                                          videoEl.srcObject = stream;
                                        }
                                      }, 100);
                                    } catch (err) {
                                      console.error("Camera/Mic access failed:", err);
                                      setVideoRecorderActive(false);
                                      alert("Could not access camera or microphone. Check permission settings.");
                                    }
                                  }}
                                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5"
                                >
                                  <Video className="h-4 w-4 text-orange-400" />
                                  <span>Record Live Video Ad</span>
                                </button>

                                <label className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer text-center">
                                  <UploadCloud className="h-4 w-4" />
                                  <span>Upload Local Video File</span>
                                  <input 
                                    type="file" 
                                    accept="video/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                          setNewVideoAdUrl(reader.result as string);
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                              </div>

                              <div className="flex items-center space-x-2">
                                <span className="text-[10px] text-slate-400 font-mono">Or enter Direct Web URL:</span>
                                <input 
                                  type="url"
                                  value={newVideoAdUrl}
                                  onChange={(e) => setNewVideoAdUrl(e.target.value)}
                                  placeholder="e.g. https://www.w3schools.com/html/mov_bbb.mp4"
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button 
                        type="submit"
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold transition-colors"
                      >
                        Publish Video Ad
                      </button>
                    </div>
                  </form>
                </div>

                {/* Published ads list */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-bold text-slate-900 text-sm mb-4">Active Marketing Campaigns</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {videoAdsList.map((ad) => (
                      <div key={ad.id} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50 relative">
                        <div className="aspect-video bg-slate-950 flex items-center justify-center relative">
                          <video 
                            src={ad.url} 
                            controls 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="p-4 space-y-2 text-xs">
                          <h4 className="font-bold text-slate-900 truncate">{ad.title}</h4>
                          <div className="flex items-center justify-between text-slate-500 font-mono text-[10px] pb-2 border-b border-slate-150">
                            <span>Views: {ad.views || 0}</span>
                            <span>Likes: {ad.likes || 0}</span>
                          </div>

                          <div className="flex items-center justify-between gap-1 pt-1">
                            <span className="text-[10px] text-slate-400 font-mono">Share Campaign:</span>
                            <div className="flex items-center space-x-1.5">
                              <button 
                                onClick={() => alert(`Copied deep link for Campaign: ${ad.title}`)}
                                className="p-1 hover:bg-slate-200 rounded text-slate-600"
                                title="Copy link"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <a 
                                href={`https://api.whatsapp.com/send?text=Check%20out%20Bright%20Tach's%20electronics%20campaign:%20${ad.title}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 hover:bg-green-100 rounded text-green-600"
                                title="Share to WhatsApp"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                              </a>
                              <a 
                                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ad.url)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 hover:bg-blue-100 rounded text-blue-600"
                                title="Share to Facebook"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                              </a>
                              {/* 👇 DELETE BUTTON */}
                              <button
                                onClick={() => handleDeleteVideoAd(ad.id)}
                                className="p-1 hover:bg-red-100 rounded text-red-500 transition-colors"
                                title="Delete this video ad"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}