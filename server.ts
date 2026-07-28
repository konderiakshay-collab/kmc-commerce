import 'dotenv/config';
import express from 'express';
import path from 'path';
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { Pool } from 'pg';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_COMPONENTS,
  INITIAL_COMPATIBILITY_RULES,
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_MEDIA_ASSETS,
  DEFAULT_SETTINGS,
} from './src/data/initialData';
import {
  Product,
  Project,
  ElectronicComponent,
  CompatibilityRule,
  CategoryInfo,
  Order,
  MediaAsset,
  PlatformSettings,
} from './src/types';

// In-Memory Database Store (Persists during server lifecycle)
let productsData: Product[] = [...INITIAL_PRODUCTS];
let projectsData: Project[] = [...INITIAL_PROJECTS];
let componentsData: ElectronicComponent[] = [...INITIAL_COMPONENTS];
let rulesData: CompatibilityRule[] = [...INITIAL_COMPATIBILITY_RULES];
let categoriesData: CategoryInfo[] = [...INITIAL_CATEGORIES];
let ordersData: Order[] = [...INITIAL_ORDERS];
let mediaData: MediaAsset[] = [...INITIAL_MEDIA_ASSETS];
let settingsData: PlatformSettings = { ...DEFAULT_SETTINGS };

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}

interface AdminAuthRecord {
  email: string;
  emailHash: string;
  hash: string;
  salt: string;
  iterations: number;
  createdAt: string;
}

const customerMemoryStore: CustomerRecord[] = [];
const adminAuthMemoryStore: AdminAuthRecord[] = [];
const customerPool = process.env.DATABASE_URL || process.env.PGHOST ? new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.PGHOST,
  port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
}) : null;

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const derived = scryptSync(password, salt, 64).toString('hex');
  const storedBuffer = Buffer.from(hash, 'hex');
  const derivedBuffer = Buffer.from(derived, 'hex');
  try {
    return timingSafeEqual(storedBuffer, derivedBuffer);
  } catch {
    return false;
  }
}

function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeAdminPasscode(passcode: string): string {
  return passcode.trim();
}

function sha256Hex(value: string): string {
  return require('crypto').createHash('sha256').update(value).digest('hex');
}

function deriveCredentialHash(email: string, passcode: string, salt: string, iterations: number): string {
  const normalizedEmail = normalizeAdminEmail(email);
  const normalizedPasscode = normalizeAdminPasscode(passcode);
  const passwordBuffer = Buffer.from(`${normalizedEmail}:${normalizedPasscode}`, 'utf8');
  const saltBuffer = Buffer.from(salt.match(/.{1,2}/g)?.map((chunk) => parseInt(chunk, 16)) || []);
  return require('crypto').pbkdf2Sync(passwordBuffer, saltBuffer, iterations, 32, 'sha256').toString('hex');
}

function createAdminSalt(): string {
  return randomBytes(16).toString('hex');
}

async function initializeCustomerStore() {
  if (!customerPool) return;
  try {
    await customerPool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await customerPool.query(`
      CREATE TABLE IF NOT EXISTS admin_credentials (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        email_hash TEXT NOT NULL,
        hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        iterations INT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
  } catch {
    // Fall back to in-memory storage if PostgreSQL is unavailable.
  }
}

async function findCustomerByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (customerPool) {
    try {
      const result = await customerPool.query('SELECT id, name, email, password_hash FROM customers WHERE email = $1', [normalizedEmail]);
      if (result.rows[0]) {
        return {
          id: String(result.rows[0].id),
          name: result.rows[0].name,
          email: result.rows[0].email,
          passwordHash: result.rows[0].password_hash,
        } as CustomerRecord;
      }
    } catch {
      // Ignore and fall back to memory store.
    }
  }

  return customerMemoryStore.find((user) => user.email === normalizedEmail) || null;
}

async function saveCustomer(user: CustomerRecord) {
  if (customerPool) {
    try {
      await customerPool.query(
        'INSERT INTO customers (name, email, password_hash) VALUES ($1, $2, $3)',
        [user.name, user.email, user.passwordHash]
      );
      return;
    } catch {
      // Fall back to memory store.
    }
  }

  customerMemoryStore.push(user);
}

async function listCustomers() {
  if (customerPool) {
    try {
      const result = await customerPool.query('SELECT id, name, email, created_at FROM customers ORDER BY created_at DESC');
      return result.rows.map((row) => ({
        id: String(row.id),
        name: row.name,
        email: row.email,
        createdAt: row.created_at,
      }));
    } catch {
      // Fall through to memory store.
    }
  }

  return customerMemoryStore.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: null,
  }));
}

async function loadAdminAuthRecord() {
  if (customerPool) {
    try {
      const result = await customerPool.query('SELECT email, email_hash, hash, salt, iterations, created_at FROM admin_credentials ORDER BY created_at DESC LIMIT 1');
      const row = result.rows[0];
      if (row) {
        return {
          email: row.email,
          emailHash: row.email_hash,
          hash: row.hash,
          salt: row.salt,
          iterations: Number(row.iterations),
          createdAt: row.created_at,
        } as AdminAuthRecord;
      }
    } catch {
      // Fall through to memory store.
    }
  }

  return adminAuthMemoryStore[0] || null;
}

async function saveAdminAuthRecord(record: AdminAuthRecord) {
  if (customerPool) {
    try {
      await customerPool.query(
        `INSERT INTO admin_credentials (email, email_hash, hash, salt, iterations, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO UPDATE SET
           email_hash = EXCLUDED.email_hash,
           hash = EXCLUDED.hash,
           salt = EXCLUDED.salt,
           iterations = EXCLUDED.iterations,
           created_at = EXCLUDED.created_at`,
        [record.email, record.emailHash, record.hash, record.salt, record.iterations, record.createdAt]
      );
      return;
    } catch {
      // Fall through to memory store.
    }
  }

  adminAuthMemoryStore[0] = record;
}

async function verifyAdminAuthRecord(email: string, passcode: string) {
  const stored = await loadAdminAuthRecord();
  if (!stored) return false;

  const normalizedEmail = normalizeAdminEmail(email || '');
  const normalizedPasscode = normalizeAdminPasscode(passcode || '');
  const emailHash = sha256Hex(normalizedEmail);

  if (stored.emailHash !== emailHash) return false;

  const hash = deriveCredentialHash(normalizedEmail, normalizedPasscode, stored.salt, stored.iterations);
  return stored.hash === hash;
}

async function startServer() {
  await initializeCustomerStore();
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ==========================================
  // REST API ENDPOINTS
  // ==========================================

  // Health
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'KMC Commerce Enterprise API' });
  });

  // Customer Authentication
  app.post('/api/customer/auth/register', async (req, res) => {
    const { email, password, name } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedName = String(name || 'Customer').trim();

    const existing = await findCustomerByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const customer: CustomerRecord = {
      id: `cust-${Date.now()}`,
      name: normalizedName,
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
    };

    await saveCustomer(customer);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: { id: customer.id, name: customer.name, email: customer.email },
    });
  });

  app.post('/api/customer/auth/login', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const customer = await findCustomerByEmail(normalizedEmail);
    if (!customer || !verifyPassword(String(password), customer.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    res.json({
      success: true,
      message: 'Login successful.',
      user: { id: customer.id, name: customer.name, email: customer.email },
    });
  });

  app.get('/api/customer/auth/customers', async (req, res) => {
    const customers = await listCustomers();
    res.json({ success: true, customers });
  });

  app.get('/api/admin/auth/record', async (req, res) => {
    const record = await loadAdminAuthRecord();
    res.json({ success: true, record });
  });

  app.put('/api/admin/auth/record', async (req, res) => {
    const record = req.body as AdminAuthRecord;
    if (!record?.email || !record?.hash || !record?.salt) {
      return res.status(400).json({ error: 'Invalid admin credential payload.' });
    }

    await saveAdminAuthRecord(record);
    res.json({ success: true, record });
  });

  app.post('/api/admin/auth/verify', async (req, res) => {
    const { email, passcode } = req.body || {};
    if (!email || !passcode) {
      return res.status(400).json({ error: 'Email and passcode are required.' });
    }

    const valid = await verifyAdminAuthRecord(String(email), String(passcode));
    res.json({ success: true, valid });
  });

  // Settings
  app.get('/api/settings', (req, res) => {
    res.json(settingsData);
  });

  app.put('/api/settings', (req, res) => {
    settingsData = { ...settingsData, ...req.body };
    res.json(settingsData);
  });

  // Products
  app.get('/api/products', (req, res) => {
    const { category, search, visibility } = req.query;
    let list = [...productsData];

    if (category) {
      list = list.filter((p) => p.category === category);
    }
    if (visibility) {
      list = list.filter((p) => p.visibility === visibility);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    res.json(list);
  });

  app.get('/api/products/:id', (req, res) => {
    const prod = productsData.find((p) => p.id === req.params.id);
    if (!prod) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(prod);
  });

  app.post('/api/products', (req, res) => {
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      gstPercent: 18,
      stock: 10,
      specifications: {},
      images: ['https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'],
      visibility: 'Published',
      ...req.body,
    };
    productsData.unshift(newProd);
    res.status(201).json(newProd);
  });

  app.put('/api/products/:id', (req, res) => {
    const index = productsData.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Product not found' });

    productsData[index] = {
      ...productsData[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    res.json(productsData[index]);
  });

  app.delete('/api/products/:id', (req, res) => {
    productsData = productsData.filter((p) => p.id !== req.params.id);
    res.json({ success: true, id: req.params.id });
  });

  app.post('/api/products/:id/duplicate', (req, res) => {
    const source = productsData.find((p) => p.id === req.params.id);
    if (!source) return res.status(404).json({ error: 'Product not found' });

    const dup: Product = {
      ...source,
      id: `prod-${Date.now()}`,
      sku: `${source.sku}-COPY`,
      name: `${source.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    productsData.unshift(dup);
    res.json(dup);
  });

  // Projects
  app.get('/api/projects', (req, res) => {
    const { category, search, difficulty } = req.query;
    let list = [...projectsData];

    if (category) list = list.filter((p) => p.category === category);
    if (difficulty) list = list.filter((p) => p.difficulty === difficulty);
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.abstract.toLowerCase().includes(q) ||
          p.technology.some((t) => t.toLowerCase().includes(q))
      );
    }
    res.json(list);
  });

  app.get('/api/projects/:id', (req, res) => {
    const proj = projectsData.find((p) => p.id === req.params.id);
    if (!proj) return res.status(404).json({ error: 'Project not found' });
    res.json(proj);
  });

  app.post('/api/projects', (req, res) => {
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString(),
      stages: [
        {
          id: `stage-0-${Date.now()}`,
          stageNumber: 0,
          title: 'Free Overview',
          price: 0,
          isFree: true,
          description: 'Free project overview & architecture diagram.',
          features: ['Overview PDF', 'Block Diagram', 'BOM'],
        },
      ],
      visibility: 'Published',
      ...req.body,
    };
    projectsData.unshift(newProj);
    res.status(201).json(newProj);
  });

  app.put('/api/projects/:id', (req, res) => {
    const idx = projectsData.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Project not found' });

    projectsData[idx] = { ...projectsData[idx], ...req.body };
    res.json(projectsData[idx]);
  });

  app.delete('/api/projects/:id', (req, res) => {
    projectsData = projectsData.filter((p) => p.id !== req.params.id);
    res.json({ success: true, id: req.params.id });
  });

  app.post('/api/projects/:id/duplicate', (req, res) => {
    const source = projectsData.find((p) => p.id === req.params.id);
    if (!source) return res.status(404).json({ error: 'Project not found' });

    const dup: Project = {
      ...source,
      id: `proj-${Date.now()}`,
      title: `${source.title} (Duplicate)`,
      createdAt: new Date().toISOString(),
    };
    projectsData.unshift(dup);
    res.json(dup);
  });

  // Project Stage Manager
  app.post('/api/projects/:id/stages', (req, res) => {
    const proj = projectsData.find((p) => p.id === req.params.id);
    if (!proj) return res.status(404).json({ error: 'Project not found' });

    const newStage = {
      id: `stage-${Date.now()}`,
      stageNumber: proj.stages.length,
      title: req.body.title || 'New Project Stage',
      price: req.body.price || 999,
      isFree: req.body.isFree || false,
      description: req.body.description || 'Stage documentation and assets.',
      features: req.body.features || ['Technical Documentation'],
      downloadableFiles: req.body.downloadableFiles || [],
    };
    proj.stages.push(newStage);
    res.status(201).json(proj);
  });

  app.delete('/api/projects/:id/stages/:stageId', (req, res) => {
    const proj = projectsData.find((p) => p.id === req.params.id);
    if (!proj) return res.status(404).json({ error: 'Project not found' });

    proj.stages = proj.stages.filter((s) => s.id !== req.params.stageId);
    res.json(proj);
  });

  // Components & Compatibility
  app.get('/api/components', (req, res) => {
    res.json(componentsData);
  });

  app.post('/api/components', (req, res) => {
    const newComp: ElectronicComponent = {
      id: `comp-${Date.now()}`,
      sku: `KMC-CMP-${Math.floor(100 + Math.random() * 900)}`,
      interfaces: [],
      compatibleBoards: [],
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
      ...req.body,
    };
    componentsData.unshift(newComp);
    res.status(201).json(newComp);
  });

  app.put('/api/components/:id', (req, res) => {
    const idx = componentsData.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Component not found' });
    componentsData[idx] = { ...componentsData[idx], ...req.body };
    res.json(componentsData[idx]);
  });

  app.delete('/api/components/:id', (req, res) => {
    componentsData = componentsData.filter((c) => c.id !== req.params.id);
    res.json({ success: true, id: req.params.id });
  });

  app.get('/api/compatibility-rules', (req, res) => {
    res.json(rulesData);
  });

  app.post('/api/compatibility-rules', (req, res) => {
    const newRule: CompatibilityRule = {
      id: `rule-${Date.now()}`,
      ...req.body,
    };
    rulesData.push(newRule);
    res.status(201).json(newRule);
  });

  app.delete('/api/compatibility-rules/:id', (req, res) => {
    rulesData = rulesData.filter((r) => r.id !== req.params.id);
    res.json({ success: true, id: req.params.id });
  });

  // Categories
  app.get('/api/categories', (req, res) => {
    res.json(categoriesData);
  });

  app.post('/api/categories', (req, res) => {
    const newCat: CategoryInfo = {
      id: `cat-${Date.now()}`,
      subcategoryCount: 1,
      iconName: 'Cpu',
      itemCount: 0,
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
      ...req.body,
    };
    categoriesData.push(newCat);
    res.status(201).json(newCat);
  });

  app.put('/api/categories/:id', (req, res) => {
    const idx = categoriesData.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Category not found' });
    categoriesData[idx] = { ...categoriesData[idx], ...req.body };
    res.json(categoriesData[idx]);
  });

  app.delete('/api/categories/:id', (req, res) => {
    categoriesData = categoriesData.filter((c) => c.id !== req.params.id);
    res.json({ success: true, id: req.params.id });
  });

  // Orders & WhatsApp Workflow
  app.get('/api/orders', (req, res) => {
    res.json(ordersData);
  });

  app.get('/api/orders/:id', (req, res) => {
    const order = ordersData.find((o) => o.id.toLowerCase() === req.params.id.toLowerCase());
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  });

  app.post('/api/orders', (req, res) => {
    const orderId = `KMC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: req.body.status || 'Pending Payment',
      paymentStatus: req.body.paymentStatus || 'Pending Payment',
      projectProgressStatus: 'Starter Pack Purchased',
      paymentMethod: req.body.paymentMethod || 'Dynamic UPI QR',
      upiId: req.body.upiId || settingsData.upiId || 'kapiomind@hdfcbank',
      timelineLogs: [
        {
          status: req.body.status || 'Pending Payment',
          timestamp: new Date().toISOString(),
          note: 'Order created - Awaiting UPI QR Payment',
        },
      ],
      ...req.body,
    };
    ordersData.unshift(newOrder);
    res.status(201).json(newOrder);
  });

  app.put('/api/orders/:id/status', (req, res) => {
    const order = ordersData.find((o) => o.id.toLowerCase() === req.params.id.toLowerCase());
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const { status, paymentStatus, paymentSubmittedAt, paymentReference, projectProgressStatus, note } = req.body;
    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (paymentSubmittedAt) order.paymentSubmittedAt = paymentSubmittedAt;
    if (paymentReference) order.paymentReference = paymentReference;
    if (projectProgressStatus) order.projectProgressStatus = projectProgressStatus;

    order.timelineLogs.push({
      status: status || paymentStatus || projectProgressStatus || 'Updated',
      timestamp: new Date().toISOString(),
      note: note || `Status updated to ${status || paymentStatus || projectProgressStatus}`,
    });

    res.json(order);
  });

  // Media Library
  app.get('/api/media', (req, res) => {
    res.json(mediaData);
  });

  app.post('/api/media', (req, res) => {
    const asset: MediaAsset = {
      id: `asset-${Date.now()}`,
      uploadedAt: new Date().toISOString().split('T')[0],
      ...req.body,
    };
    mediaData.unshift(asset);
    res.status(201).json(asset);
  });

  app.delete('/api/media/:id', (req, res) => {
    mediaData = mediaData.filter((m) => m.id !== req.params.id);
    res.json({ success: true, id: req.params.id });
  });

  // STEM Builder PCPartPicker Compatibility Engine API
  app.post('/api/stem-builder/check-compatibility', (req, res) => {
    const { platformId, selectedComponentIds } = req.body;

    const selectedComponents = componentsData.filter((c) => selectedComponentIds?.includes(c.id));
    const platform = componentsData.find((c) => c.id === platformId) || selectedComponents.find((c) => c.category === 'Development Boards');

    const warnings: string[] = [];
    const suggestions: string[] = [];
    let isFullyCompatible = true;

    if (!platform) {
      warnings.push('No micro-controller / platform board selected yet.');
      isFullyCompatible = false;
    } else {
      // Logic & Voltage Checks
      selectedComponents.forEach((comp) => {
        // Check rule-based relationships
        const specificRules = rulesData.filter(
          (r) => r.sourceComponentId === comp.id || r.targetComponentId === comp.id
        );

        specificRules.forEach((rule) => {
          if (rule.relationType === 'Requires') {
            const requiredCompId = rule.sourceComponentId === comp.id ? rule.targetComponentId : rule.sourceComponentId;
            const hasRequired = selectedComponentIds?.includes(requiredCompId);
            if (!hasRequired) {
              const reqComp = componentsData.find((c) => c.id === requiredCompId);
              warnings.push(
                `⚡ Component "${comp.name}" requires "${reqComp?.name || requiredCompId}". ${rule.notes || ''}`
              );
              isFullyCompatible = false;
            }
          }
        });

        // Current & Power warning
        if (comp.category === 'Motors' && !selectedComponents.some((c) => c.category === 'Drivers')) {
          warnings.push(
            `⚠️ "${comp.name}" is a motor/actuator. Connecting motors directly to microcontrollers will cause voltage brownouts! Add a Motor Driver board.`
          );
          isFullyCompatible = false;
        }

        // Voltage mismatch warning
        if (platform.voltageRange.includes('3.3V') && comp.voltageRange.includes('5V') && !comp.voltageRange.includes('3.3V')) {
          warnings.push(
            `⚠️ Voltage Level Warning: Platform "${platform.name}" runs on 3.3V logic, while "${comp.name}" requires 5V logic. A 3.3V-5V Bidirectional Logic Level Converter is recommended.`
          );
        }
      });

      // Accessory check
      if (selectedComponents.length > 2 && !selectedComponents.some((c) => c.name.toLowerCase().includes('cable') || c.name.toLowerCase().includes('wire'))) {
        suggestions.push('💡 Recommended: Add Jumper Wires Breadboard Kit & MicroUSB/USB-C Debug Cable.');
      }
    }

    // Match with Projects
    const compatibleProjects = projectsData.filter((proj) => {
      if (!selectedComponentIds || selectedComponentIds.length === 0) return false;
      const projCompNames = proj.componentsRequired.map((c) => c.name.toLowerCase());
      const selectedNames = selectedComponents.map((c) => c.name.toLowerCase());

      return selectedNames.some((sn) => projCompNames.some((pn) => pn.includes(sn) || sn.includes(pn)));
    });

    res.json({
      isFullyCompatible,
      warnings,
      suggestions,
      platform,
      selectedComponents,
      compatibleProjects,
    });
  });

  // Vite Integration for dev server
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[KMC Commerce] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
