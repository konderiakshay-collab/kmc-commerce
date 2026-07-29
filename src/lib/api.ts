import { supabase, isSupabaseConfigured } from './supabase';
import {
  Product,
  Project,
  ElectronicComponent,
  CompatibilityRule,
  CategoryInfo,
  Order,
  MediaAsset,
  PlatformSettings,
} from '../types';

function ensureSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase client is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.');
  }
}

function mapSupabaseError(error: any): Error {
  if (!error) return new Error('Unknown Supabase error');
  return new Error(error.message || error.details || 'Supabase request failed');
}

async function queryTable<T>(table: string) {
  ensureSupabase();
  const { data, error } = await supabase.from<T>(table).select('*');
  if (error) throw mapSupabaseError(error);
  return data || [];
}

function normalizeSettingsRow(data: any): PlatformSettings {
  if (!data) {
    throw new Error('Settings record not found');
  }
  return {
    companyName: data.companyName ?? data.companyname ?? '',
    gstin: data.gstin ?? data.gstin ?? '',
    whatsappNumber: data.whatsappNumber ?? data.whatsappnumber ?? '',
    upiId: data.upiId ?? data.upiid ?? undefined,
    supportEmail: data.supportEmail ?? data.supportemail ?? '',
    supportPhone: data.supportPhone ?? data.supportphone ?? '',
    address: data.address ?? data.address ?? '',
    defaultShippingCharge: data.defaultShippingCharge ?? data.defaultshippingcharge ?? 0,
    freeShippingThreshold: data.freeShippingThreshold ?? data.freethreshold ?? 0,
    bannerMessage: data.bannerMessage ?? data.bannermessage ?? '',
    enableWhatsAppCheckout: data.enableWhatsAppCheckout ?? data.enablewhatsappcheckout ?? true,
    socialLinks: data.social_links ?? data.socialLinks ?? {},
  } as PlatformSettings;
}

function normalizeOrderRow(row: any): Order {
  return {
    id: row.orderNumber ?? row.id ?? row.ordernumber,
    createdAt: row.createdAt ?? row.createdat ?? new Date().toISOString(),
    customer: row.customer ?? row.customer_details ?? {},
    items: row.items ?? [],
    subtotal: row.subtotal ?? row.sub_total ?? 0,
    gstTotal: row.gstTotal ?? row.gst_total ?? 0,
    shippingCharge: row.shippingCharge ?? row.shipping_charge ?? 0,
    discount: row.discount ?? 0,
    grandTotal: row.grandTotal ?? row.grand_total ?? 0,
    status: row.status ?? 'Pending',
    paymentMethod: row.paymentMethod ?? row.payment_method ?? 'UPI',
    paymentStatus: row.paymentStatus ?? row.payment_status ?? 'Pending Payment',
    paymentSubmittedAt: row.paymentSubmittedAt ?? row.payment_submitted_at ?? undefined,
    upiId: row.upiId ?? row.upi_id ?? undefined,
    paymentReference: row.paymentReference ?? row.payment_reference ?? undefined,
    internalNotes: row.internalNotes ?? row.internal_notes ?? undefined,
    timelineLogs: row.timelineLogs ?? row.timeline_logs ?? [],
  } as Order;
}

function normalizeCompatibilityRuleRow(row: any): CompatibilityRule {
  return {
    id: row.id,
    sourceComponentId: row.sourceComponentId ?? row.source_component_id ?? '',
    targetComponentId: row.targetComponentId ?? row.target_component_id ?? '',
    relationType: row.relationType ?? row.relation_type ?? 'Compatible',
    notes: row.notes ?? undefined,
  } as CompatibilityRule;
}

export const api = {
  customerAuthRegister: async (payload: { email: string; password: string; name?: string }) => {
    ensureSupabase();
    const { data, error } = await supabase.auth.signUp(
      {
        email: payload.email,
        password: payload.password,
      },
      {
        data: {
          full_name: payload.name || payload.email,
        },
      }
    );

    if (error) throw mapSupabaseError(error);
    if (!data.user) throw new Error('Registration failed');

    await supabase.from('customers').upsert(
      {
        id: data.user.id,
        full_name: payload.name || data.user.email || 'Customer',
        emailVerified: false,
        metadata: {},
      },
      { onConflict: 'id' }
    );

    return {
      success: true,
      user: {
        id: data.user.id,
        name: payload.name || data.user.email || 'Customer',
        email: data.user.email || payload.email,
      },
      message: 'Registration successful. Check your email if verification is required.',
      session: data.session,
      requiresVerification: !data.session,
    };
  },
  customerAuthLogin: async (payload: { email: string; password: string }) => {
    ensureSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (error) throw mapSupabaseError(error);
    if (!data.user) throw new Error('Login failed');

    return {
      success: true,
      user: {
        id: data.user.id,
        name: data.user.user_metadata?.full_name || data.user.email || 'Customer',
        email: data.user.email || payload.email,
      },
      message: 'Login successful.',
      session: data.session,
    };
  },
  customerAuthRequestVerification: async (payload: { email: string }) => {
    ensureSupabase();
    const { error } = await supabase.auth.signInWithOtp({
      email: payload.email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw mapSupabaseError(error);
    return {
      success: true,
      message: 'Verification email sent. Please check your inbox.',
    };
  },
  customerAuthVerifyEmail: async () => {
    return {
      success: true,
      message: 'Email verification is handled by Supabase via the magic link sent to your inbox.',
    };
  },
  customerAuthForgotPassword: async (payload: { email: string }) => {
    ensureSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(payload.email, {
      redirectTo: window.location.origin,
    });
    if (error) throw mapSupabaseError(error);
    return {
      success: true,
      message: 'Password reset email sent. Follow the instructions in your inbox.',
    };
  },
  customerAuthLogout: async () => {
    ensureSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw mapSupabaseError(error);
    return { success: true };
  },
  customerAuthResetPassword: async () => {
    return {
      success: false,
      message: 'Password reset is handled through the reset link sent by email. Please use the email link to complete the flow.',
    };
  },
  getCustomerProfile: async (customerId: string) => {
    ensureSupabase();
    const { data, error } = await supabase.from('customers').select('*').eq('id', customerId).single();
    if (error) throw mapSupabaseError(error);
    return { customer: data };
  },
  updateCustomerProfile: async (payload: { customerId: string; [key: string]: any }) => {
    ensureSupabase();
    const customerId = payload.customerId;
    const updatePayload = { ...payload };
    delete updatePayload.customerId;

    const { data, error } = await supabase.from('customers').update(updatePayload).eq('id', customerId).select().single();
    if (error) throw mapSupabaseError(error);
    return { customer: data };
  },
  getCustomerOrders: async (customerId: string) => {
    ensureSupabase();
    const { data, error } = await supabase.from('orders').select('*').eq('customerId', customerId).order('createdAt', { ascending: false });
    if (error) throw mapSupabaseError(error);
    const orders = (data || []).map(normalizeOrderRow);
    return { orders };
  },

  getSettings: async () => {
    ensureSupabase();
    const { data, error } = await supabase.from('platform_settings').select('*').limit(1).single();
    if (error) throw mapSupabaseError(error);
    return normalizeSettingsRow(data);
  },
  updateSettings: async (settings: Partial<PlatformSettings>) => {
    ensureSupabase();
    const payload = {
      id: settings.id || '00000000-0000-0000-0000-000000000001',
      companyName: settings.companyName,
      gstin: settings.gstin,
      whatsappNumber: settings.whatsappNumber,
      upiId: settings.upiId,
      supportEmail: settings.supportEmail,
      supportPhone: settings.supportPhone,
      address: settings.address,
      defaultShippingCharge: settings.defaultShippingCharge,
      freeShippingThreshold: settings.freeShippingThreshold,
      bannerMessage: settings.bannerMessage,
      enableWhatsAppCheckout: settings.enableWhatsAppCheckout,
      social_links: settings.socialLinks,
    };
    const { data, error } = await supabase.from('platform_settings').upsert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return normalizeSettingsRow(data);
  },

  // Products
  getProducts: async (params?: { category?: string; search?: string; visibility?: string }) => {
    ensureSupabase();
    let query = supabase.from<Product>('products').select('*');
    if (params?.category) query = query.eq('category', params.category);
    if (params?.visibility) query = query.eq('visibility', params.visibility);
    if (params?.search) query = query.ilike('name', `%${params.search}%`);
    const { data, error } = await query.order('createdAt', { ascending: false });
    if (error) throw mapSupabaseError(error);
    return data || [];
  },
  getProductById: async (id: string) => {
    ensureSupabase();
    const { data, error } = await supabase.from<Product>('products').select('*').eq('id', id).single();
    if (error) throw mapSupabaseError(error);
    return data as Product;
  },
  createProduct: async (data: Partial<Product>) => {
    ensureSupabase();
    const payload: Product = {
      id: data.id || `prod-${Date.now()}`,
      sku: data.sku || `SKU-${Date.now()}`,
      name: data.name || 'New Product',
      category: data.category || 'Accessories',
      subcategory: data.subcategory || undefined,
      price: data.price || 0,
      gstPercent: data.gstPercent || 18,
      stock: data.stock || 0,
      description: data.description || '',
      specifications: data.specifications || {},
      images: data.images || [],
      datasheetUrl: data.datasheetUrl || undefined,
      manualUrl: data.manualUrl || undefined,
      relatedProductIds: data.relatedProductIds || [],
      visibility: data.visibility || 'Draft',
      isFeatured: data.isFeatured || false,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString(),
    };
    const { data: created, error } = await supabase.from<Product>('products').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return created as Product;
  },
  updateProduct: async (id: string, data: Partial<Product>) => {
    ensureSupabase();
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
    } as Partial<Product>;
    const { data: updated, error } = await supabase.from<Product>('products').update(payload).eq('id', id).select().single();
    if (error) throw mapSupabaseError(error);
    return updated as Product;
  },
  deleteProduct: async (id: string) => {
    ensureSupabase();
    const { error } = await supabase.from<Product>('products').delete().eq('id', id);
    if (error) throw mapSupabaseError(error);
    return { success: true, id };
  },
  duplicateProduct: async (id: string) => {
    const product = await api.getProductById(id);
    return api.createProduct({
      ...product,
      id: `prod-${Date.now()}`,
      sku: `${product.sku}-COPY`,
      name: `${product.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  },

  // Projects
  getProjects: async (params?: { category?: string; search?: string; difficulty?: string }) => {
    ensureSupabase();
    let query = supabase.from<Project>('projects').select('*');
    if (params?.category) query = query.eq('category', params.category);
    if (params?.difficulty) query = query.eq('difficulty', params.difficulty);
    if (params?.search) query = query.ilike('title', `%${params.search}%`);
    const { data, error } = await query.order('createdAt', { ascending: false });
    if (error) throw mapSupabaseError(error);
    return data || [];
  },
  getProjectById: async (id: string) => {
    ensureSupabase();
    const { data, error } = await supabase.from<Project>('projects').select('*').eq('id', id).single();
    if (error) throw mapSupabaseError(error);
    return data as Project;
  },
  createProject: async (data: Partial<Project>) => {
    ensureSupabase();
    const payload: Project = {
      id: data.id || `proj-${Date.now()}`,
      title: data.title || 'New Project',
      category: data.category || 'Accessories',
      technology: data.technology || [],
      difficulty: data.difficulty || 'Beginner',
      estimatedBudget: data.estimatedBudget || 0,
      durationHours: data.durationHours || 0,
      requiredSkills: data.requiredSkills || [],
      abstract: data.abstract || '',
      description: data.description || '',
      applications: data.applications || [],
      componentsRequired: data.componentsRequired || [],
      demoImages: data.demoImages || [],
      demoVideoUrl: data.demoVideoUrl || undefined,
      stages: data.stages || [],
      visibility: data.visibility || 'Draft',
      isFeatured: data.isFeatured || false,
      createdAt: data.createdAt || new Date().toISOString(),
    };
    const { data: created, error } = await supabase.from<Project>('projects').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return created as Project;
  },
  updateProject: async (id: string, data: Partial<Project>) => {
    ensureSupabase();
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
    } as Partial<Project>;
    const { data: updated, error } = await supabase.from<Project>('projects').update(payload).eq('id', id).select().single();
    if (error) throw mapSupabaseError(error);
    return updated as Project;
  },
  deleteProject: async (id: string) => {
    ensureSupabase();
    const { error } = await supabase.from<Project>('projects').delete().eq('id', id);
    if (error) throw mapSupabaseError(error);
    return { success: true, id };
  },
  duplicateProject: async (id: string) => {
    const project = await api.getProjectById(id);
    return api.createProject({
      ...project,
      id: `proj-${Date.now()}`,
      title: `${project.title} (Copy)`,
      createdAt: new Date().toISOString(),
    });
  },

  // Project Stage Manager
  addProjectStage: async (projectId: string, stageData: any) => {
    const project = await api.getProjectById(projectId);
    const stages = [...(project.stages || [])];
    const newStage = {
      id: stageData.id || `stage-${Date.now()}`,
      stageNumber: stages.length,
      title: stageData.title || 'New Stage',
      price: stageData.price || 0,
      isFree: stageData.isFree || false,
      description: stageData.description || '',
      features: stageData.features || [],
      downloadableFiles: stageData.downloadableFiles || [],
    };
    return api.updateProject(projectId, { stages: [...stages, newStage] });
  },
  deleteProjectStage: async (projectId: string, stageId: string) => {
    const project = await api.getProjectById(projectId);
    const stages = (project.stages || []).filter((stage) => stage.id !== stageId).map((stage, index) => ({
      ...stage,
      stageNumber: index,
    }));
    return api.updateProject(projectId, { stages });
  },

  // Components & Compatibility
  getComponents: async () => queryTable<ElectronicComponent>('components'),
  createComponent: async (data: Partial<ElectronicComponent>) => {
    ensureSupabase();
    const payload: ElectronicComponent = {
      id: data.id || `comp-${Date.now()}`,
      sku: data.sku || `SKU-${Date.now()}`,
      name: data.name || 'New Component',
      category: data.category || 'Accessories',
      subcategory: data.subcategory || undefined,
      price: data.price || 0,
      gstPercent: data.gstPercent || 18,
      stock: data.stock || 0,
      voltageRange: data.voltageRange || '',
      currentDraw: data.currentDraw || '',
      powerDraw: data.powerDraw || '',
      interfaces: data.interfaces || [],
      compatibleBoards: data.compatibleBoards || [],
      compatibleSensors: data.compatibleSensors || [],
      compatibleMotors: data.compatibleMotors || [],
      compatibleDrivers: data.compatibleDrivers || [],
      requiredAccessories: data.requiredAccessories || [],
      datasheetUrl: data.datasheetUrl || undefined,
      imageUrl: data.imageUrl || '',
    };
    const { data: created, error } = await supabase.from<ElectronicComponent>('components').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return created as ElectronicComponent;
  },
  updateComponent: async (id: string, data: Partial<ElectronicComponent>) => {
    ensureSupabase();
    const { data: updated, error } = await supabase.from<ElectronicComponent>('components').update(data).eq('id', id).select().single();
    if (error) throw mapSupabaseError(error);
    return updated as ElectronicComponent;
  },
  deleteComponent: async (id: string) => {
    ensureSupabase();
    const { error } = await supabase.from<ElectronicComponent>('components').delete().eq('id', id);
    if (error) throw mapSupabaseError(error);
    return { success: true, id };
  },

  getCompatibilityRules: async () => {
    ensureSupabase();
    const rows = await queryTable<any>('compatibility_rules');
    return rows.map(normalizeCompatibilityRuleRow);
  },
  createCompatibilityRule: async (data: Partial<CompatibilityRule>) => {
    ensureSupabase();
    const payload: CompatibilityRule = {
      id: data.id || `rule-${Date.now()}`,
      sourceComponentId: data.sourceComponentId || '',
      targetComponentId: data.targetComponentId || '',
      relationType: data.relationType || 'Compatible',
      notes: data.notes || undefined,
    };
    const { data: created, error } = await supabase.from<CompatibilityRule>('compatibility_rules').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return normalizeCompatibilityRuleRow(created as any);
  },
  deleteCompatibilityRule: async (id: string) => {
    ensureSupabase();
    const { error } = await supabase.from<CompatibilityRule>('compatibility_rules').delete().eq('id', id);
    if (error) throw mapSupabaseError(error);
    return { success: true, id };
  },

  getCategories: async () => queryTable<CategoryInfo>('categories'),
  createCategory: async (data: Partial<CategoryInfo>) => {
    ensureSupabase();
    const payload: CategoryInfo = {
      id: data.id || `cat-${Date.now()}`,
      name: data.name || 'New Category',
      subcategoryCount: data.subcategoryCount || 0,
      iconName: data.iconName || '',
      description: data.description || '',
      imageUrl: data.imageUrl || '',
      itemCount: data.itemCount || 0,
    };
    const { data: created, error } = await supabase.from<CategoryInfo>('categories').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return created as CategoryInfo;
  },
  updateCategory: async (id: string, data: Partial<CategoryInfo>) => {
    ensureSupabase();
    const { data: updated, error } = await supabase.from<CategoryInfo>('categories').update(data).eq('id', id).select().single();
    if (error) throw mapSupabaseError(error);
    return updated as CategoryInfo;
  },
  deleteCategory: async (id: string) => {
    ensureSupabase();
    const { error } = await supabase.from<CategoryInfo>('categories').delete().eq('id', id);
    if (error) throw mapSupabaseError(error);
    return { success: true, id };
  },

  // Orders
  getOrders: async () => {
    ensureSupabase();
    const rows = await queryTable<any>('orders');
    return rows.map(normalizeOrderRow);
  },
  getOrderById: async (id: string, customerId?: string) => {
    ensureSupabase();
    const { data, error } = await supabase.from<any>('orders').select('*').eq('id', id).single();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new Error('Order not found');
    const order = normalizeOrderRow(data);
    if (customerId && order.customer?.id !== customerId) {
      throw new Error('Order not found for customer');
    }
    return order;
  },
  createOrder: async (orderData: Partial<Order>) => {
    ensureSupabase();
    const payload: Order = {
      id: orderData.id || `KMC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: orderData.createdAt || new Date().toISOString(),
      customer: orderData.customer as any,
      items: orderData.items || [],
      subtotal: orderData.subtotal || 0,
      gstTotal: orderData.gstTotal || 0,
      shippingCharge: orderData.shippingCharge || 0,
      discount: orderData.discount || 0,
      grandTotal: orderData.grandTotal || 0,
      status: orderData.status || 'Pending',
      paymentMethod: orderData.paymentMethod || 'UPI',
      paymentStatus: orderData.paymentStatus || 'Pending Payment',
      paymentSubmittedAt: orderData.paymentSubmittedAt || undefined,
      upiId: orderData.upiId || undefined,
      paymentReference: orderData.paymentReference || undefined,
      internalNotes: orderData.internalNotes || undefined,
      timelineLogs: orderData.timelineLogs || [],
    };
    const { data: created, error } = await supabase.from<Order>('orders').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return created as Order;
  },
  updateOrderStatus: async (
    id: string,
    statusData: {
      status?: string;
      paymentStatus?: string;
      paymentSubmittedAt?: string;
      paymentReference?: string;
      projectProgressStatus?: string;
      note?: string;
    }
  ) => {
    ensureSupabase();
    const existing = await api.getOrderById(id);
    const updatedPayload = {
      ...existing,
      ...statusData,
      updatedAt: new Date().toISOString(),
    } as Partial<Order>;
    const { data: updated, error } = await supabase.from<Order>('orders').update(updatedPayload).eq('id', id).select().single();
    if (error) throw mapSupabaseError(error);
    return updated as Order;
  },

  // Media Library
  getMediaAssets: async () => queryTable<MediaAsset>('media_assets'),
  uploadMediaAsset: async (data: Partial<MediaAsset>) => {
    ensureSupabase();
    const payload: MediaAsset = {
      id: data.id || `media-${Date.now()}`,
      fileName: data.fileName || 'uploaded-file',
      fileType: data.fileType || 'image',
      fileSize: data.fileSize || '0 KB',
      url: data.url || '',
      uploadedAt: data.uploadedAt || new Date().toISOString(),
    };
    const { data: created, error } = await supabase.from<MediaAsset>('media_assets').insert(payload).select().single();
    if (error) throw mapSupabaseError(error);
    return created as MediaAsset;
  },
  deleteMediaAsset: async (id: string) => {
    ensureSupabase();
    const { error } = await supabase.from<MediaAsset>('media_assets').delete().eq('id', id);
    if (error) throw mapSupabaseError(error);
    return { success: true, id };
  },

  checkStemCompatibility: async (platformId?: string, selectedComponentIds?: string[]) => {
    ensureSupabase();
    const [componentsRes, rulesRes, projectsRes] = await Promise.all([
      supabase.from<ElectronicComponent>('components').select('*'),
      supabase.from<any>('compatibility_rules').select('*'),
      supabase.from<Project>('projects').select('*'),
    ]);

    if (componentsRes.error) throw mapSupabaseError(componentsRes.error);
    if (rulesRes.error) throw mapSupabaseError(rulesRes.error);
    if (projectsRes.error) throw mapSupabaseError(projectsRes.error);

    const allComponents = componentsRes.data || [];
    const allRules = (rulesRes.data || []).map(normalizeCompatibilityRuleRow);
    const allProjects = projectsRes.data || [];

    const selectedPlatform = platformId
      ? allComponents.find((comp) => comp.id === platformId)
      : allComponents.find((comp) => comp.category === 'Development Boards');

    const selectedComponents = selectedComponentIds && selectedComponentIds.length > 0
      ? allComponents.filter((comp) => selectedComponentIds.includes(comp.id))
      : [];

    const warnings: string[] = [];
    const suggestions: string[] = [];
    let isFullyCompatible = true;

    if (!selectedPlatform) {
      warnings.push('No micro-controller / platform board selected yet.');
      isFullyCompatible = false;
    } else {
      selectedComponents.forEach((comp) => {
        const specificRules = allRules.filter(
          (rule) => rule.sourceComponentId === comp.id || rule.targetComponentId === comp.id
        );

        specificRules.forEach((rule) => {
          if (rule.relationType === 'Requires') {
            const requiredCompId = rule.sourceComponentId === comp.id ? rule.targetComponentId : rule.sourceComponentId;
            const hasRequired = selectedComponentIds?.includes(requiredCompId);
            if (!hasRequired) {
              const reqComp = allComponents.find((c) => c.id === requiredCompId);
              warnings.push(
                `⚡ Component "${comp.name}" requires "${reqComp?.name || requiredCompId}". ${rule.notes || ''}`
              );
              isFullyCompatible = false;
            }
          }
        });

        if (comp.category === 'Motors' && !selectedComponents.some((c) => c.category === 'Drivers')) {
          warnings.push(
            `⚠️ "${comp.name}" is a motor/actuator. Connecting motors directly to microcontrollers will cause voltage brownouts! Add a Motor Driver board.`
          );
          isFullyCompatible = false;
        }

        if (
          selectedPlatform?.voltageRange?.includes('3.3V') &&
          comp.voltageRange?.includes('5V') &&
          !comp.voltageRange?.includes('3.3V')
        ) {
          warnings.push(
            `⚠️ Voltage Level Warning: Platform "${selectedPlatform.name}" runs on 3.3V logic, while "${comp.name}" requires 5V logic. A 3.3V-5V Bidirectional Logic Level Converter is recommended.`
          );
        }
      });

      if (selectedComponents.length > 2 && !selectedComponents.some((c) => c.name.toLowerCase().includes('cable') || c.name.toLowerCase().includes('wire'))) {
        suggestions.push('💡 Recommended: Add Jumper Wires Breadboard Kit & MicroUSB/USB-C Debug Cable.');
      }
    }

    const compatibleProjects = allProjects.filter((proj) => {
      if (!selectedComponentIds || selectedComponentIds.length === 0) return false;
      const projCompNames = proj.componentsRequired.map((c) => c.name.toLowerCase());
      const selectedNames = selectedComponents.map((c) => c.name.toLowerCase());
      return selectedNames.some((sn) => projCompNames.some((pn) => pn.includes(sn) || sn.includes(pn)));
    });

    return {
      isFullyCompatible,
      warnings,
      suggestions,
      platform: selectedPlatform,
      selectedComponents,
      compatibleProjects,
    };
  },
};
