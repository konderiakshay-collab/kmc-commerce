import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import {
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_COMPONENTS,
  INITIAL_COMPATIBILITY_RULES,
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_MEDIA_ASSETS,
  DEFAULT_SETTINGS,
} from '../src/data/initialData';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment before running this script.');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function migrate() {
  console.log('Migrating initial KMC Commerce data to Supabase...');

  await supabase.from('platform_settings').upsert({
    id: '00000000-0000-0000-0000-000000000001',
    companyName: DEFAULT_SETTINGS.companyName,
    gstin: DEFAULT_SETTINGS.gstin,
    whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
    upiId: DEFAULT_SETTINGS.upiId,
    supportEmail: DEFAULT_SETTINGS.supportEmail,
    supportPhone: DEFAULT_SETTINGS.supportPhone,
    address: DEFAULT_SETTINGS.address,
    defaultShippingCharge: DEFAULT_SETTINGS.defaultShippingCharge,
    freeShippingThreshold: DEFAULT_SETTINGS.freeShippingThreshold,
    bannerMessage: DEFAULT_SETTINGS.bannerMessage,
    enableWhatsAppCheckout: DEFAULT_SETTINGS.enableWhatsAppCheckout,
    social_links: DEFAULT_SETTINGS.socialLinks,
  });

  console.log('Migrating products...');
  await supabase.from('products').upsert(INITIAL_PRODUCTS.map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    category: product.category,
    subcategory: product.subcategory,
    price: product.price,
    gstPercent: product.gstPercent,
    stock: product.stock,
    description: product.description,
    specifications: product.specifications,
    images: product.images,
    datasheetUrl: product.datasheetUrl,
    manualUrl: product.manualUrl,
    relatedProductIds: product.relatedProductIds,
    visibility: product.visibility,
    isFeatured: product.isFeatured || false,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  })));

  console.log('Migrating components...');
  await supabase.from('components').upsert(INITIAL_COMPONENTS.map((comp) => ({
    id: comp.id,
    sku: comp.sku,
    name: comp.name,
    category: comp.category,
    subcategory: comp.subcategory,
    price: comp.price,
    gstPercent: comp.gstPercent,
    stock: comp.stock,
    voltageRange: comp.voltageRange,
    currentDraw: comp.currentDraw,
    powerDraw: comp.powerDraw,
    interfaces: comp.interfaces,
    compatibleBoards: comp.compatibleBoards,
    compatibleSensors: comp.compatibleSensors,
    compatibleMotors: comp.compatibleMotors,
    compatibleDrivers: comp.compatibleDrivers,
    requiredAccessories: comp.requiredAccessories,
    datasheetUrl: comp.datasheetUrl,
    imageUrl: comp.imageUrl,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })));

  console.log('Migrating compatibility rules...');
  await supabase.from('compatibility_rules').upsert(INITIAL_COMPATIBILITY_RULES.map((rule) => ({
    id: rule.id,
    source_component_id: rule.sourceComponentId,
    target_component_id: rule.targetComponentId,
    relationType: rule.relationType,
    notes: rule.notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })));

  console.log('Migrating categories...');
  await supabase.from('categories').upsert(INITIAL_CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    subcategoryCount: category.subcategoryCount,
    iconName: category.iconName,
    description: category.description,
    imageUrl: category.imageUrl,
    itemCount: category.itemCount,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })));

  console.log('Migrating projects...');
  await supabase.from('projects').upsert(INITIAL_PROJECTS.map((project) => ({
    id: project.id,
    title: project.title,
    category: project.category,
    technology: project.technology,
    difficulty: project.difficulty,
    estimatedBudget: project.estimatedBudget,
    durationHours: project.durationHours,
    requiredSkills: project.requiredSkills,
    abstract: project.abstract,
    description: project.description,
    applications: project.applications,
    componentsRequired: project.componentsRequired,
    demoImages: project.demoImages,
    demoVideoUrl: project.demoVideoUrl,
    stages: project.stages,
    visibility: project.visibility,
    isFeatured: project.isFeatured || false,
    createdAt: project.createdAt,
    updatedAt: new Date().toISOString(),
  })));

  console.log('Migrating media assets...');
  await supabase.from('media_assets').upsert(INITIAL_MEDIA_ASSETS.map((asset) => ({
    id: asset.id,
    fileName: asset.fileName,
    fileType: asset.fileType,
    fileSize: asset.fileSize,
    url: asset.url,
    uploadedAt: new Date().toISOString(),
  })));

  console.log('Migrating orders...');
  await supabase.from('orders').upsert(INITIAL_ORDERS.map((order) => ({
    id: order.id,
    orderNumber: order.id,
    customerId: null,
    customer: order.customer,
    items: order.items,
    subtotal: order.subtotal,
    gst_total: order.gstTotal,
    shipping_charge: order.shippingCharge,
    discount: order.discount,
    grand_total: order.grandTotal,
    status: order.status,
    project_progress_status: order.projectProgressStatus,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus || 'Pending Payment',
    paymentSubmittedAt: order.paymentSubmittedAt,
    paymentReference: order.paymentReference,
    upiId: order.upiId,
    internal_notes: order.internalNotes,
    timelineLogs: order.timelineLogs,
    createdAt: order.createdAt,
    updatedAt: new Date().toISOString(),
  })));

  console.log('Migration completed.');
}

migrate().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
