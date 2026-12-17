import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { SEED_LISTINGS, CATALOG_OWNER_ID } from './src/utils/seedListings.ts';
import type { PropertyListing, PropertyInquiry, ContactSubmission, PropertyPurpose, PropertyType } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveWritableDataDir(): string {
  const preferred = path.resolve(__dirname, 'data');
  try {
    fs.mkdirSync(preferred, { recursive: true });
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path.resolve(os.tmpdir(), 'vendoora-data');
    fs.mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

const DATA_DIR = resolveWritableDataDir();
const DB_FILE = path.resolve(DATA_DIR, 'vendoora-store.json');
if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database file path confinement');
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'vendoora_session';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  passwordHash: string;
  salt: string;
  createdAt: number;
}

interface StoreData {
  users: StoredUser[];
  properties: PropertyListing[];
  inquiries: PropertyInquiry[];
  favoritesByUser: Record<string, string[]>;
  contacts: ContactSubmission[];
}

function loadStore(): StoreData {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const initial: StoreData = {
      users: [],
      properties: [...SEED_LISTINGS],
      inquiries: [],
      favoritesByUser: {},
      contacts: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const existingProps = Array.isArray(parsed.properties) ? parsed.properties : [];
    const existingIds = new Set(existingProps.map((p) => p.id));
    const missingSeeds = SEED_LISTINGS.filter((s) => !existingIds.has(s.id));
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      properties: [...existingProps, ...missingSeeds],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      favoritesByUser: parsed.favoritesByUser && typeof parsed.favoritesByUser === 'object' ? parsed.favoritesByUser : {},
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    };
  } catch {
    return {
      users: [],
      properties: [...SEED_LISTINGS],
      inquiries: [],
      favoritesByUser: {},
      contacts: [],
    };
  }
}

let store: StoreData = loadStore();
let writeChain: Promise<void> = Promise.resolve();

function persistStore(): Promise<void> {
  writeChain = writeChain.then(async () => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = path.resolve(DATA_DIR, 'vendoora-store.json.tmp');
    await fs.promises.writeFile(tmp, JSON.stringify(store), 'utf8');
    await fs.promises.rename(tmp, DB_FILE);
  });
  return writeChain;
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(userId: string): string {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { uid?: string; exp?: number };
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${30 * 24 * 60 * 60}`,
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', attrs.join('; '));
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

function extractRequestToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[COOKIE_NAME] || null;
}

function getAuthenticatedUser(req: Request): StoredUser | undefined {
  const token = extractRequestToken(req);
  if (!token) return undefined;
  const uid = verifyToken(token);
  if (!uid) return undefined;
  return store.users.find((u) => u.id === uid);
}

function verifyMutationOriginAndHeader(req: Request, res: Response, next: NextFunction): void {
  if (req.headers['x-requested-with'] !== 'Vendoora-Client') {
    res.status(403).json({ error: 'Missing required request header' });
    return;
  }
  const origin = req.headers.origin;
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const candidateHosts = [
        req.headers['x-forwarded-host'],
        req.headers.host,
        process.env.APP_URL ? new URL(process.env.APP_URL).host : '',
      ]
        .filter(Boolean)
        .map((v) => String(v).split(',')[0].trim().toLowerCase());

      const isSameOrigin = candidateHosts.includes(originHost);
      const isAllowedCloudHost =
        originHost.endsWith('.run.app') ||
        originHost.startsWith('localhost') ||
        originHost.startsWith('127.0.0.1');

      if (!isSameOrigin && !isAllowedCloudHost) {
        res.status(403).json({ error: 'Origin mismatch' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid Origin header' });
      return;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.authUser = user;
  next();
}

function sanitizeUser(u: StoredUser) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    country: u.country,
    createdAt: u.createdAt,
  };
}

function isSafeMediaUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length === 0 || url.length > 1_500_000) return false;
  if (url.startsWith('/images/')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

const VALID_PURPOSES = new Set<PropertyPurpose>(['buy', 'rent']);
const VALID_TYPES = new Set<PropertyType>(['House', 'Apartment', 'Plot', 'Commercial', 'Room', 'Penthouse']);

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  // Health check for frontend runtime mode detection (Express server vs GitHub Pages static)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, mode: 'express' });
  });

  // Auth routes
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.json({ user: null, token: null });
      return;
    }
    const token = extractRequestToken(req) || signToken(user.id);
    res.json({ user: sanitizeUser(user), token });
  });

  app.post('/api/auth/register', verifyMutationOriginAndHeader, async (req: Request, res: Response) => {
    const name = sanitizeStr(req.body?.name, 80);
    const email = sanitizeStr(req.body?.email, 120).toLowerCase();
    const phone = sanitizeStr(req.body?.phone, 40);
    const country = sanitizeStr(req.body?.country, 80);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !email || !email.includes('@') || !country || password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Please fill in all required fields (password min 6 characters).' });
      return;
    }

    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr_${crypto.randomBytes(8).toString('hex')}`,
      name,
      email,
      phone,
      country,
      passwordHash: hash,
      salt,
      createdAt: Date.now(),
    };

    store.users.push(newUser);
    await persistStore();

    const token = signToken(newUser.id);
    setSessionCookie(req, res, token);
    res.status(201).json({ user: sanitizeUser(newUser), token });
  });

  app.post('/api/auth/login', verifyMutationOriginAndHeader, (req: Request, res: Response) => {
    const email = sanitizeStr(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken(user.id);
    setSessionCookie(req, res, token);
    res.json({ user: sanitizeUser(user), token });
  });

  app.post('/api/auth/logout', verifyMutationOriginAndHeader, (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Public properties catalog + user-submitted properties
  app.get('/api/properties', (_req: Request, res: Response) => {
    const sorted = [...store.properties].sort((a, b) => b.createdAt - a.createdAt);
    res.json({ properties: sorted });
  });

  app.get('/api/properties/:id', (req: Request, res: Response) => {
    const prop = store.properties.find((p) => p.id === req.params.id);
    if (!prop) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }
    res.json({ property: prop });
  });

  // Create property (authenticated user becomes verified owner)
  app.post('/api/properties', verifyMutationOriginAndHeader, requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const purpose = req.body?.purpose as PropertyPurpose;
    const type = req.body?.type as PropertyType;
    const title = sanitizeStr(req.body?.title, 160);
    const country = sanitizeStr(req.body?.country, 80);
    const city = sanitizeStr(req.body?.city, 80);
    const area = sanitizeStr(req.body?.area, 120);
    const price = Number(req.body?.price);
    const currency = sanitizeStr(req.body?.currency, 10).toUpperCase() || 'USD';
    const beds = Math.max(0, Math.min(50, Number(req.body?.beds) || 0));
    const baths = Math.max(0, Math.min(50, Number(req.body?.baths) || 0));
    const size = sanitizeStr(req.body?.size, 60);
    const desc = sanitizeStr(req.body?.desc, 3000);
    const ownerName = sanitizeStr(req.body?.ownerName, 80) || user.name;
    const ownerPhone = sanitizeStr(req.body?.ownerPhone, 40) || user.phone;
    const ownerEmail = sanitizeStr(req.body?.ownerEmail, 120) || user.email;
    const videoMediaKey = sanitizeStr(req.body?.videoMediaKey, 100) || undefined;
    const rawVideoUrl = sanitizeStr(req.body?.videoUrl, 400);
    const videoUrl = rawVideoUrl && (rawVideoUrl.startsWith('https://') || rawVideoUrl.startsWith('http://')) ? rawVideoUrl : undefined;
    const furnished = Boolean(req.body?.furnished);
    const yearBuilt = req.body?.yearBuilt ? Math.max(1800, Math.min(2035, Number(req.body.yearBuilt))) : undefined;
    const amenities = Array.isArray(req.body?.amenities)
      ? req.body.amenities.filter((a: unknown): a is string => typeof a === 'string').map((a: string) => a.trim().slice(0, 40)).slice(0, 12)
      : [];

    const rawImages = Array.isArray(req.body?.images) ? req.body.images.slice(0, 6) : [];
    const safeImages = rawImages.filter(isSafeMediaUrl);
    if (safeImages.length === 0) {
      safeImages.push('/images/hero.jpg');
    }

    if (!VALID_PURPOSES.has(purpose) || !VALID_TYPES.has(type) || !title || !country || !city || !Number.isFinite(price) || price <= 0 || !ownerPhone) {
      res.status(400).json({ error: 'Please complete all required property fields with valid values.' });
      return;
    }

    const created: PropertyListing = {
      id: `prop_${crypto.randomBytes(6).toString('hex')}`,
      ownerId: user.id,
      ownerName,
      ownerPhone,
      ownerEmail,
      purpose,
      type,
      title,
      country,
      city,
      area,
      price,
      currency,
      beds,
      baths,
      size,
      desc,
      amenities,
      images: safeImages,
      hasVideoBadge: Boolean(videoMediaKey || videoUrl || req.body?.hasVideoBadge),
      videoMediaKey,
      videoUrl,
      yearBuilt,
      furnished,
      createdAt: Date.now(),
      isCatalogListing: false,
    };

    store.properties.unshift(created);
    await persistStore();
    res.status(201).json({ property: created });
  });

  // Update property (STRICT OWNER-ONLY AUTHORIZATION)
  app.put('/api/properties/:id', verifyMutationOriginAndHeader, requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const idx = store.properties.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }
    const existing = store.properties[idx];
    if (existing.ownerId === CATALOG_OWNER_ID || existing.ownerId !== user.id) {
      res.status(403).json({ error: 'Only the verified owner of this listing can edit it.' });
      return;
    }

    const purpose = req.body?.purpose as PropertyPurpose;
    const type = req.body?.type as PropertyType;
    const title = sanitizeStr(req.body?.title, 160);
    const country = sanitizeStr(req.body?.country, 80);
    const city = sanitizeStr(req.body?.city, 80);
    const area = sanitizeStr(req.body?.area, 120);
    const price = Number(req.body?.price);
    const currency = sanitizeStr(req.body?.currency, 10).toUpperCase() || existing.currency;
    const beds = Math.max(0, Math.min(50, Number(req.body?.beds) || 0));
    const baths = Math.max(0, Math.min(50, Number(req.body?.baths) || 0));
    const size = sanitizeStr(req.body?.size, 60);
    const desc = sanitizeStr(req.body?.desc, 3000);
    const ownerName = sanitizeStr(req.body?.ownerName, 80) || existing.ownerName;
    const ownerPhone = sanitizeStr(req.body?.ownerPhone, 40) || existing.ownerPhone;
    const ownerEmail = sanitizeStr(req.body?.ownerEmail, 120) || existing.ownerEmail;
    const videoMediaKey = sanitizeStr(req.body?.videoMediaKey, 100) || existing.videoMediaKey;
    const rawVideoUrl = sanitizeStr(req.body?.videoUrl, 400);
    const videoUrl = rawVideoUrl && (rawVideoUrl.startsWith('https://') || rawVideoUrl.startsWith('http://')) ? rawVideoUrl : undefined;
    const furnished = Boolean(req.body?.furnished);
    const yearBuilt = req.body?.yearBuilt ? Math.max(1800, Math.min(2035, Number(req.body.yearBuilt))) : existing.yearBuilt;
    const amenities = Array.isArray(req.body?.amenities)
      ? req.body.amenities.filter((a: unknown): a is string => typeof a === 'string').map((a: string) => a.trim().slice(0, 40)).slice(0, 12)
      : existing.amenities;

    const rawImages = Array.isArray(req.body?.images) ? req.body.images.slice(0, 6) : existing.images;
    const safeImages = rawImages.filter(isSafeMediaUrl);
    if (safeImages.length === 0) safeImages.push('/images/hero.jpg');

    if (!VALID_PURPOSES.has(purpose) || !VALID_TYPES.has(type) || !title || !country || !city || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Invalid property fields.' });
      return;
    }

    const updated: PropertyListing = {
      ...existing,
      purpose,
      type,
      title,
      country,
      city,
      area,
      price,
      currency,
      beds,
      baths,
      size,
      desc,
      amenities,
      images: safeImages,
      ownerName,
      ownerPhone,
      ownerEmail,
      videoMediaKey,
      videoUrl,
      hasVideoBadge: Boolean(videoMediaKey || videoUrl || existing.hasVideoBadge),
      yearBuilt,
      furnished,
      updatedAt: Date.now(),
    };

    store.properties[idx] = updated;
    await persistStore();
    res.json({ property: updated });
  });

  // Delete property (STRICT OWNER-ONLY AUTHORIZATION)
  app.delete('/api/properties/:id', verifyMutationOriginAndHeader, requireAuth, async (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const idx = store.properties.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }
    const target = store.properties[idx];
    if (target.ownerId === CATALOG_OWNER_ID || target.ownerId !== user.id) {
      res.status(403).json({ error: 'Only the verified owner who posted this listing can delete it.' });
      return;
    }

    store.properties.splice(idx, 1);
    await persistStore();
    res.json({ ok: true, id: req.params.id });
  });

  // Favorites per signed-in user
  app.get('/api/favorites', requireAuth, (req: AuthedRequest, res: Response) => {
    const favs = store.favoritesByUser[req.authUser!.id] || [];
    res.json({ favorites: favs });
  });

  app.post('/api/favorites/:propertyId', verifyMutationOriginAndHeader, requireAuth, async (req: AuthedRequest, res: Response) => {
    const uid = req.authUser!.id;
    const propId = sanitizeStr(req.params.propertyId, 80);
    const current = new Set(store.favoritesByUser[uid] || []);
    let saved = false;
    if (current.has(propId)) {
      current.delete(propId);
      saved = false;
    } else {
      current.add(propId);
      saved = true;
    }
    store.favoritesByUser[uid] = Array.from(current);
    await persistStore();
    res.json({ saved, favorites: store.favoritesByUser[uid] });
  });

  // Inquiries (Visitors can send inquiries; only property owner or sender can view their inbox!)
  app.get('/api/inquiries', requireAuth, (req: AuthedRequest, res: Response) => {
    const uid = req.authUser!.id;
    const mine = store.inquiries
      .filter((inq) => inq.propertyOwnerId === uid || inq.senderId === uid)
      .sort((a, b) => b.createdAt - a.createdAt);
    res.json({ inquiries: mine });
  });

  app.post('/api/inquiries', verifyMutationOriginAndHeader, async (req: Request, res: Response) => {
    const propertyId = sanitizeStr(req.body?.propertyId, 80);
    const senderName = sanitizeStr(req.body?.senderName, 80);
    const senderContact = sanitizeStr(req.body?.senderContact, 120);
    const message = sanitizeStr(req.body?.message, 2000);

    const prop = store.properties.find((p) => p.id === propertyId);
    if (!prop) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }
    if (!senderName || !senderContact || !message) {
      res.status(400).json({ error: 'Please provide your name, contact details, and message.' });
      return;
    }

    const user = getAuthenticatedUser(req);
    const inquiry: PropertyInquiry = {
      id: `inq_${crypto.randomBytes(6).toString('hex')}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      propertyOwnerId: prop.ownerId,
      senderId: user?.id,
      senderName,
      senderContact,
      message,
      createdAt: Date.now(),
    };

    store.inquiries.unshift(inquiry);
    await persistStore();
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  // Global Connect / Contact Us form
  app.post('/api/contact', verifyMutationOriginAndHeader, async (req: Request, res: Response) => {
    const name = sanitizeStr(req.body?.name, 80);
    const email = sanitizeStr(req.body?.email, 120);
    const country = sanitizeStr(req.body?.country, 80);
    const topic = sanitizeStr(req.body?.topic, 80);
    const message = sanitizeStr(req.body?.message, 2500);

    if (!name || !email || !email.includes('@') || !message) {
      res.status(400).json({ error: 'Please enter a valid name, email, and message.' });
      return;
    }

    const submission: ContactSubmission = {
      id: `cnt_${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      country: country || 'Global',
      topic: topic || 'General Inquiry',
      message,
      createdAt: Date.now(),
    };

    store.contacts.unshift(submission);
    await persistStore();
    res.status(201).json({ ok: true, id: submission.id });
  });

  // Mount Vite in dev, or serve built dist/ in production
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist/index.html'));
  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VENDOORA server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
