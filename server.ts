import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

dotenv.config();

// ----------------------------------------
// 1. JWT Secret & Admin Credentials (from .env)
// ----------------------------------------
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// Admin default credentials (can be overridden in .env)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "chinyantabright98@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const ADMIN_NAME = process.env.ADMIN_NAME || "Bright Chinyanta";

// ----------------------------------------
// 2. Gemini AI setup
// ----------------------------------------
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
} catch (err) {
  console.error("Failed to initialize GoogleGenAI client:", err);
}

// ----------------------------------------
// 3. Data stores
// ----------------------------------------
interface Order {
  id: string;
  userId?: string;
  customerName: string;
  phone: string;
  product: string;
  quantity: number;
  totalAmount: number;
  deliveryAddress: string;
  paymentMethod: string;
  orderNotes?: string;
  status: "Pending" | "Processing" | "Shipped" | "Delivered";
  createdAt: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  system: "n8n" | "BackupRobot";
  level: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  message: string;
  details?: any;
}

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "Admin" | "Customer";
  active: boolean;
}

interface Dispatch {
  orderId: string;
  carrier: string;
  details: string;
  status: string;
  progress: number;
  step: number;
  checkpoints: string[];
}

interface VideoAd {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  createdAt: string;
}

const orders: Order[] = [];
const logs: LogEntry[] = [];
const dispatches: Dispatch[] = [];
let videoAds: VideoAd[] = [
  { id: "v1", title: "Shop B33 Tour", url: "https://www.w3schools.com/html/mov_bbb.mp4", createdAt: new Date().toISOString() },
  { id: "v2", title: "Pixel Unboxing", url: "https://www.w3schools.com/html/movie.mp4", createdAt: new Date().toISOString() },
];

let INVENTORY = [
  { name: "Google Pixel 6 128GB Brand New", price: 4600.0, imei: "351420592476548", stock: 12, desc: "A brand new Google Pixel 6 with 128GB storage, storm gray. Outstanding dual camera with Magic Eraser and Real Tone." },
  { name: "Google Pixel 7 128GB Brand New", price: 6200.0, imei: "351420592476999", stock: 5, desc: "Brand new Google Pixel 7. Powered by Google Tensor G2 for high speed and incredible photo/video features." },
  { name: "Google Pixel 6a 128GB Mint", price: 3800.0, imei: "351420592476111", stock: 8, desc: "A high-performance compact phone with a 12.2MP camera, all-day battery, and sleek design." },
  { name: "Apple iPhone 11 128GB Pristine", price: 4900.0, imei: "351420592476888", stock: 4, desc: "Pristine pre-owned iPhone 11 in excellent cosmetic condition. Liquid Retina HD display, dual 12MP camera system." },
  { name: "Samsung Galaxy S21 128GB Brand New", price: 5500.0, imei: "351420592476222", stock: 6, desc: "Brand new Samsung S21 5G. 64MP high resolution camera, 8K video capture, smooth 120Hz display." },
  { name: "Charger brick 20W Fast USB-C", price: 250.0, stock: 45, desc: "Fast-charging 20W USB-C wall charger adapter. Certified compatible with Pixel and iPhones." },
  { name: "Pixel Buds A-Series", price: 1200.0, stock: 15, desc: "Google Pixel Buds A-Series. Rich sound, clear calls, and flush-to-ear comfortable design." },
];

let reviews = [
  { id: "rev-1", author: "Borniface Lungu", rating: 5, comment: "Excellent service! Got my Pixel 6 brand new and fast delivery in Kalingalinga. Highly recommended!", createdAt: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: "rev-2", author: "Mwansa Tembo", rating: 4, comment: "iPhone 11 looks absolutely pristine, thank you Bright. Will order again.", createdAt: new Date(Date.now() - 24 * 3600000).toISOString() }
];

let customizerConfig = {
  storeName: "Bright Tach & Accessories",
  owner: "Bright Chinyanta",
  phone: "0979762983",
  address: "Shop B33, Simon Mwewa Lane, Lusaka, Zambia",
  email: "chinyantabright98@gmail.com",
  heroText: "Genuine Pixels, iPhones & Premium Accessories in Lusaka",
};

// Users – admin created from environment variables
let users: User[] = [
  {
    id: "u-1",
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: bcrypt.hashSync(ADMIN_PASSWORD, 10),
    phone: "0979762983",
    role: "Admin",
    active: true,
  },
  {
    id: "u-2",
    name: "Borniface Lungu",
    email: "borniface@example.com",
    password: bcrypt.hashSync("customer123", 10),
    role: "Customer",
    active: true,
  },
  {
    id: "u-3",
    name: "Mwansa Tembo",
    email: "tembo.mwansa@gmail.com",
    password: bcrypt.hashSync("customer123", 10),
    role: "Customer",
    active: true,
  },
];

// ----------------------------------------
// 4. Authentication Helpers
// ----------------------------------------
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: "Missing token" });
  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
}

function requireAdmin(req: any, res: any, next: any) {
  if (req.user?.role !== 'Admin') {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

// ----------------------------------------
// 5. Notification placeholders (SMS/Email)
// ----------------------------------------
async function sendSMS(to: string, message: string) {
  console.log(`📱 SMS to ${to}: ${message}`);
}

async function sendEmail(to: string, subject: string, body: string) {
  console.log(`📧 Email to ${to}: ${subject} - ${body}`);
}

// ----------------------------------------
// 6. Express App
// ----------------------------------------
async function startServer() {
  const app = express();
  const PORT = 3000;
  app.use(express.json());

  // ===== AUTH ENDPOINTS =====
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password, phone } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    if (users.find(u => u.email === email)) return res.status(409).json({ error: "Email already exists" });
    const hashed = bcrypt.hashSync(password, 10);
    const newUser: User = {
      id: `u-${Date.now()}`,
      name: name || "Customer",
      email,
      password: hashed,
      phone: phone || "",
      role: "Customer",
      active: true,
    };
    users.push(newUser);
    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.active);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });

  app.get("/api/auth/me", authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });

  // ===== USER MANAGEMENT (Admin only) =====
  app.get("/api/users", authenticateToken, requireAdmin, (req, res) => {
    res.json(users.map(({ password, ...rest }) => rest));
  });

  app.patch("/api/users/:id", authenticateToken, requireAdmin, (req, res) => {
    const { role, active } = req.body;
    const user = users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (role) user.role = role;
    if (active !== undefined) user.active = active;
    res.json({ id: user.id, role: user.role, active: user.active });
  });

  app.delete("/api/users/:id", authenticateToken, requireAdmin, (req, res) => {
    const idx = users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "User not found" });
    users.splice(idx, 1);
    res.json({ success: true });
  });

  // ===== ORDERS =====
  app.get("/api/orders", authenticateToken, requireAdmin, (req, res) => {
    res.json(orders);
  });

  app.get("/api/my-orders", authenticateToken, (req, res) => {
    const userOrders = orders.filter(o => o.userId === req.user.id);
    res.json(userOrders);
  });

  app.post("/api/orders", authenticateToken, (req, res) => {
    const { customerName, phone, product, quantity, totalAmount, deliveryAddress, paymentMethod, orderNotes } = req.body;
    if (!customerName || !phone || !product || !totalAmount) {
      return res.status(400).json({ error: "Missing required order fields" });
    }
    const randId = Math.floor(1000 + Math.random() * 9000);
    const orderId = `RECEIPT-${randId}`;
    const newOrder: Order = {
      id: orderId,
      userId: req.user.id,
      customerName,
      phone,
      product,
      quantity: quantity || 1,
      totalAmount,
      deliveryAddress: deliveryAddress || "Shop Pickup",
      paymentMethod: paymentMethod || "Mobile Money",
      orderNotes: orderNotes || "",
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    orders.unshift(newOrder);

    const system = Math.random() > 0.8 ? "BackupRobot" : "n8n";
    logs.unshift({
      id: `log-${Date.now()}-1`,
      timestamp: new Date().toISOString(),
      system,
      level: "INFO",
      message: `New Order ${orderId} from ${customerName}`,
    });

    sendSMS(phone, `Thank you for your order ${orderId}! We'll process it soon.`);
    sendEmail(req.user.email, "Order Confirmation", `Your order ${orderId} has been placed.`);

    res.status(201).json(newOrder);
  });

  app.patch("/api/orders/:id", authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const order = orders.find(o => o.id === id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (status) {
      order.status = status;
      logs.unshift({
        id: `log-${Date.now()}-update`,
        timestamp: new Date().toISOString(),
        system: "n8n",
        level: "INFO",
        message: `Order ${id} status updated to ${status}`,
      });
      const user = users.find(u => u.id === order.userId);
      if (user) {
        sendSMS(user.phone || order.phone, `Your order ${id} is now ${status}.`);
      }
    }
    res.json(order);
  });

  // ===== LOGS (admin only) =====
  app.get("/api/logs", authenticateToken, requireAdmin, (req, res) => res.json(logs));
  app.post("/api/logs/clear", authenticateToken, requireAdmin, (req, res) => { logs.length = 0; res.json({ success: true }); });

  // ===== INVENTORY =====
  app.get("/api/inventory", (req, res) => res.json(INVENTORY));

  app.post("/api/inventory", authenticateToken, requireAdmin, (req, res) => {
    const { name, price, imei, stock, desc, image } = req.body;
    if (!name || isNaN(parseFloat(price))) return res.status(400).json({ error: "Name and price required" });
    const newItem = { name, price: parseFloat(price), imei: imei || "N/A", stock: parseInt(stock) || 0, desc: desc || "", image: image || "" };
    INVENTORY.push(newItem);
    logs.unshift({ id: `log-item-${Date.now()}`, timestamp: new Date().toISOString(), system: "n8n", level: "SUCCESS", message: `Admin added product: ${name}` });
    res.status(201).json(newItem);
  });

  app.put("/api/inventory/:name", authenticateToken, requireAdmin, (req, res) => {
    const { name } = req.params;
    const item = INVENTORY.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (!item) return res.status(404).json({ error: "Product not found" });
    const { price, imei, stock, desc, image } = req.body;
    if (price !== undefined) item.price = parseFloat(price);
    if (imei !== undefined) item.imei = imei;
    if (stock !== undefined) item.stock = parseInt(stock);
    if (desc !== undefined) item.desc = desc;
    if (image !== undefined) (item as any).image = image;
    res.json(item);
  });

  app.delete("/api/inventory/:name", authenticateToken, requireAdmin, (req, res) => {
    const { name } = req.params;
    const initialLen = INVENTORY.length;
    INVENTORY = INVENTORY.filter(i => i.name.toLowerCase() !== name.toLowerCase());
    if (INVENTORY.length === initialLen) return res.status(404).json({ error: "Product not found" });
    res.json({ success: true });
  });

  // ===== REVIEWS =====
  app.get("/api/reviews", (req, res) => res.json(reviews));
  app.post("/api/reviews", (req, res) => {
    const { author, rating, comment } = req.body;
    if (!author || !rating || !comment) return res.status(400).json({ error: "Missing fields" });
    const newReview = { id: `rev-${Date.now()}`, author, rating: parseInt(rating), comment, createdAt: new Date().toISOString() };
    reviews.unshift(newReview);
    res.status(201).json(newReview);
  });

  // ===== CUSTOMIZER =====
  app.get("/api/customizer", (req, res) => res.json(customizerConfig));
  app.post("/api/customizer", authenticateToken, requireAdmin, (req, res) => {
    const { storeName, owner, phone, address, email, heroText } = req.body;
    if (storeName) customizerConfig.storeName = storeName;
    if (owner) customizerConfig.owner = owner;
    if (phone) customizerConfig.phone = phone;
    if (address) customizerConfig.address = address;
    if (email) customizerConfig.email = email;
    if (heroText) customizerConfig.heroText = heroText;
    res.json(customizerConfig);
  });

  // ===== VIDEO ADS =====
  app.get("/api/video-ads", (req, res) => res.json(videoAds));

  app.post("/api/video-ads", authenticateToken, requireAdmin, (req, res) => {
    const { title, url, thumbnail } = req.body;
    if (!title || !url) return res.status(400).json({ error: "Title and URL required" });
    const newAd: VideoAd = { id: `v-${Date.now()}`, title, url, thumbnail, createdAt: new Date().toISOString() };
    videoAds.push(newAd);
    res.status(201).json(newAd);
  });

  app.delete("/api/video-ads/:id", authenticateToken, requireAdmin, (req, res) => {
    const idx = videoAds.findIndex(v => v.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Ad not found" });
    videoAds.splice(idx, 1);
    res.json({ success: true });
  });

  // ===== DISPATCH =====
  app.get("/api/dispatches", authenticateToken, requireAdmin, (req, res) => res.json(dispatches));

  app.post("/api/dispatches", authenticateToken, requireAdmin, (req, res) => {
    const { orderId, carrier, details, status, progress, step, checkpoints } = req.body;
    if (!orderId) return res.status(400).json({ error: "orderId required" });
    const existingIdx = dispatches.findIndex(d => d.orderId === orderId);
    const newDispatch = {
      orderId,
      carrier: carrier || "Yango Delivery",
      details: details || "",
      status: status || "Pending",
      progress: progress || 25,
      step: step || 0,
      checkpoints: checkpoints || [],
    };
    if (existingIdx > -1) dispatches[existingIdx] = newDispatch;
    else dispatches.unshift(newDispatch);
    res.status(201).json(newDispatch);
  });

  // ===== CONFIG =====
  app.get("/api/config", (req, res) => res.json({ hasGeminiKey: !!process.env.GEMINI_API_KEY }));

  // ===== GEMINI CHAT =====
  app.post("/api/chat", async (req, res) => {
    const { history, userMessage } = req.body;
    if (!userMessage) return res.status(400).json({ error: "Message required" });

    if (!ai) {
      return res.json({ text: "AI is offline. Please set GEMINI_API_KEY." });
    }

    try {
      const systemInstruction = `
You are the AI Chatbot assistant for Bright Tach & Accessories, a leading electronics store in Lusaka, Zambia.
Owner: Bright Chinyanta
Address: Simon Mwewa Lane New Market, Shop B33, Lusaka
Phone/Mobile Money: 0979762983
Email: chinyantabright98@gmail.com

Our inventory:
${JSON.stringify(INVENTORY, null, 2)}

Instructions:
1. Be extremely helpful, professional, polite, and use local Zambian context.
2. Quotes should always be in Zambian Kwacha (ZMW, or abbreviated as K).
3. If a customer asks about a phone recommendation under K5,000, recommend:
   - Google Pixel 6 128GB (ZMW 4,600)
   - Google Pixel 6a 128GB (ZMW 3,800)
   - Apple iPhone 11 128GB (ZMW 4,900)
4. Highlight IMEI numbers for phones when confirming specific availability.
5. Direct customers on how to pay: Send Mobile Money to 0979762983 (Bright Chinyanta).
6. Keep answers concise, neat, and highly readable. Use bullet points and bold styling.
Do not fabricate products we do not have. Always answer in character.
      `;

      const contents: any[] = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({ role: msg.role === "user" ? "user" : "model", parts: [{ text: msg.content }] });
        }
      }
      contents.push({ role: "user", parts: [{ text: userMessage }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: { systemInstruction, temperature: 0.7 },
      });
      res.json({ text: response.text });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: "Gemini error", details: err.message });
    }
  });

  // ===== VITE MIDDLEWARE =====
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => console.log(`Server running on http://localhost:${PORT}`));
}

startServer();