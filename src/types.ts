export interface Order {
  id: string;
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

export interface LogEntry {
  id: string;
  timestamp: string;
  system: "n8n" | "BackupRobot";
  level: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  message: string;
  details?: any;
}

export interface InventoryItem {
  name: string;
  price: number;
  imei: string;
  stock: number;
  desc: string;
  image?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}
