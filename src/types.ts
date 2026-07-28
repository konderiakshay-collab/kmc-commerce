export type ProductCategory =
  | 'Development Boards'
  | 'Sensors'
  | 'Communication'
  | 'Displays'
  | 'Motors'
  | 'Drivers'
  | 'Power'
  | 'Mechanical'
  | 'Tools'
  | 'Accessories'
  | 'STEM Kits';

export type ProductVisibility = 'Published' | 'Draft' | 'Hidden';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  subcategory?: string;
  price: number;
  gstPercent: number; // e.g., 18
  stock: number;
  description: string;
  specifications: Record<string, string>;
  images: string[];
  datasheetUrl?: string;
  manualUrl?: string;
  relatedProductIds?: string[];
  visibility: ProductVisibility;
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface ProjectStage {
  id: string;
  stageNumber: number; // 0, 1, 2, 3...
  title: string;
  price: number;
  isFree?: boolean;
  description: string;
  features: string[]; // e.g. ["Abstract", "Synopsis", "Flowchart", "BOM", "PPT"]
  downloadableFiles?: {
    name: string;
    fileType: 'PDF' | 'ZIP' | 'GERBER' | 'STL' | 'CODE' | 'DOC';
    url: string;
    size?: string;
  }[];
}

export interface Project {
  id: string;
  title: string;
  category: string;
  technology: string[]; // e.g. ["ESP32", "IoT", "C++", "FreeRTOS"]
  difficulty: ProjectDifficulty;
  estimatedBudget: number;
  durationHours: number;
  requiredSkills: string[];
  abstract: string;
  description: string;
  applications: string[];
  componentsRequired: {
    productId?: string;
    name: string;
    quantity: number;
    estimatedCost: number;
  }[];
  demoImages: string[];
  demoVideoUrl?: string;
  stages: ProjectStage[];
  visibility: ProductVisibility;
  isFeatured?: boolean;
  createdAt: string;
}

export interface ElectronicComponent {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  subcategory?: string;
  price: number;
  gstPercent: number;
  stock: number;
  voltageRange: string; // e.g. "3.3V - 5V"
  currentDraw: string; // e.g. "120mA"
  powerDraw: string; // e.g. "0.6W"
  interfaces: string[]; // e.g. ["I2C", "SPI", "UART", "Analog", "GPIO"]
  compatibleBoards: string[]; // e.g. ["ESP32", "Arduino Uno", "Raspberry Pi"]
  compatibleSensors?: string[];
  compatibleMotors?: string[];
  compatibleDrivers?: string[];
  requiredAccessories?: string[]; // e.g. ["USB Cable", "Breadboard", "5V 2A Power Adapter"]
  datasheetUrl?: string;
  imageUrl: string;
}

export interface CompatibilityRule {
  id: string;
  sourceComponentId: string; // e.g. "esp32-wroom"
  targetComponentId: string; // e.g. "oled-096-i2c"
  relationType: 'Compatible' | 'Requires' | 'Incompatible' | 'Recommended';
  notes?: string;
}

export interface StemKitSelection {
  platformId?: string;
  componentIds: string[];
  customName?: string;
}

export interface CartItem {
  id: string; // productId or stageId
  type: 'product' | 'project_stage' | 'stem_kit';
  title: string;
  sku?: string;
  price: number;
  gstPercent: number;
  quantity: number;
  image?: string;
  metadata?: {
    projectId?: string;
    stageNumber?: number;
    kitComponents?: string[];
  };
}

export type OrderStatus =
  | 'Pending'
  | 'Pending Payment'
  | 'Payment Submitted'
  | 'Payment Verified'
  | 'Payment Rejected'
  | 'Packing'
  | 'Completed'
  | 'Cancelled';

export type ProjectProgressStatus =
  | 'Starter Pack Purchased'
  | 'Planning Documents Available'
  | 'Hardware Ordered'
  | 'Packing'
  | 'Completed';

export interface OrderCustomerDetails {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  gstin?: string; // Optional GSTIN for institutional/B2B invoicing
  notes?: string;
}

export interface Order {
  id: string; // e.g. KMC-2026-8942
  createdAt: string;
  customer: OrderCustomerDetails;
  items: CartItem[];
  subtotal: number;
  gstTotal: number;
  shippingCharge: number;
  discount: number;
  grandTotal: number;
  status: OrderStatus;
  projectProgressStatus?: ProjectProgressStatus;
  paymentMethod: string;
  paymentStatus?: 'Pending Payment' | 'Payment Submitted' | 'Payment Verified' | 'Payment Rejected';
  paymentSubmittedAt?: string;
  upiId?: string;
  paymentReference?: string;
  internalNotes?: string;
  timelineLogs: {
    status: string;
    timestamp: string;
    note?: string;
  }[];
}

export interface CategoryInfo {
  id: string;
  name: ProductCategory;
  subcategoryCount: number;
  iconName: string;
  description: string;
  imageUrl: string;
  itemCount: number;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  fileType: 'image' | 'pdf' | 'zip' | 'cad' | 'code';
  fileSize: string;
  url: string;
  uploadedAt: string;
}

export interface PlatformSettings {
  companyName: string;
  gstin: string;
  whatsappNumber: string; // e.g. "919876543210"
  upiId?: string; // e.g. "kapiomind@hdfcbank"
  supportEmail: string;
  supportPhone: string;
  address: string;
  defaultShippingCharge: number;
  freeShippingThreshold: number;
  bannerMessage: string;
  enableWhatsAppCheckout: boolean;
  socialLinks: {
    github?: string;
    linkedin?: string;
    youtube?: string;
    instagram?: string;
  };
}
