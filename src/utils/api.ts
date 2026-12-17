import { CATALOG_OWNER_ID, SEED_LISTINGS } from './seedListings';
import type { PropertyInquiry, PropertyListing, PropertyPurpose, PropertyType, User } from '../types';

let inMemoryAuthToken: string | null = null;

export function setApiAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

const STANDALONE_KEYS = {
  DB: 'vendoora_standalone_db_v2',
  SESSION_USER_ID: 'vendoora_standalone_uid_v2',
};

interface LocalUserRecord extends User {
  passwordHash: string;
  salt: string;
}

interface StandaloneStore {
  users: LocalUserRecord[];
  properties: PropertyListing[];
  inquiries: PropertyInquiry[];
  favoritesByUser: Record<string, string[]>;
  contacts: Array<{
    id: string;
    name: string;
    email: string;
    country: string;
    topic: string;
    message: string;
    createdAt: number;
  }>;
}

let expressAvailableCache: boolean | null = null;
let expressProbePromise: Promise<boolean> | null = null;

function isExplicitStaticHost(): boolean {
  const w = window as unknown as { __VENDOORA_STANDALONE__?: boolean };
  const host = (window.location.hostname || '').toLowerCase();
  return (
    Boolean(w.__VENDOORA_STANDALONE__) ||
    window.location.protocol === 'file:' ||
    host.endsWith('.github.io') ||
    host.endsWith('.gitlab.io') ||
    host.endsWith('.pages.dev')
  );
}

async function shouldUseStandaloneMode(): Promise<boolean> {
  if (isExplicitStaticHost()) return true;
  if (expressAvailableCache !== null) return !expressAvailableCache;
  if (!expressProbePromise) {
    expressProbePromise = (async () => {
      try {
        const res = await fetch('/api/health', { method: 'GET', credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          expressAvailableCache = false;
          return false;
        }
        const data = (await res.json()) as { mode?: string };
        expressAvailableCache = data?.mode === 'express';
        return expressAvailableCache;
      } catch {
        expressAvailableCache = false;
        return false;
      }
    })();
  }
  const hasExpress = await expressProbePromise;
  return !hasExpress;
}

function randomHex(len = 12): string {
  const bytes = new Uint8Array(len);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < len; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashLocalPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function loadLocalStore(): StandaloneStore {
  try {
    const raw = localStorage.getItem(STANDALONE_KEYS.DB);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StandaloneStore>;
      const existingProps = Array.isArray(parsed.properties) ? parsed.properties : [];
      const existingIds = new Set(existingProps.map((p) => p.id));
      const missingSeeds = SEED_LISTINGS.filter((s) => !existingIds.has(s.id));
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        properties: [...existingProps, ...missingSeeds],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        favoritesByUser:
          parsed.favoritesByUser && typeof parsed.favoritesByUser === 'object'
            ? parsed.favoritesByUser
            : {},
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      };
    }
  } catch {
    // ignore corrupt storage
  }
  const initial: StandaloneStore = {
    users: [],
    properties: [...SEED_LISTINGS],
    inquiries: [],
    favoritesByUser: {},
    contacts: [],
  };
  saveLocalStore(initial);
  return initial;
}

function saveLocalStore(data: StandaloneStore): void {
  try {
    localStorage.setItem(STANDALONE_KEYS.DB, JSON.stringify(data));
  } catch {
    // ignore storage quota overflow
  }
}

function publicUser(u: LocalUserRecord): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    country: u.country,
    createdAt: u.createdAt,
  };
}

function getStandaloneUser(db: StandaloneStore): LocalUserRecord | undefined {
  try {
    const uid =
      inMemoryAuthToken || localStorage.getItem(STANDALONE_KEYS.SESSION_USER_ID) || '';
    if (!uid) return undefined;
    return db.users.find((u) => u.id === uid);
  } catch {
    return undefined;
  }
}

async function handleStandaloneRequest<T>(
  method: string,
  url: string,
  rawBody?: string
): Promise<T> {
  const db = loadLocalStore();
  const body = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
  const path = url.split('?')[0];

  if (method === 'GET' && path === '/api/auth/me') {
    const u = getStandaloneUser(db);
    return { user: u ? publicUser(u) : null, token: u ? u.id : null } as T;
  }

  if (method === 'POST' && path === '/api/auth/register') {
    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const country = String(body.country || '').trim().slice(0, 80);
    const password = String(body.password || '');
    if (!name || !email.includes('@') || !country || password.length < 6) {
      throw new Error('Please fill in all required fields (password min 6 characters).');
    }
    if (db.users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const salt = randomHex(8);
    const passwordHash = await hashLocalPassword(password, salt);
    const created: LocalUserRecord = {
      id: `usr_${randomHex(6)}`,
      name,
      email,
      phone,
      country,
      passwordHash,
      salt,
      createdAt: Date.now(),
    };
    db.users.push(created);
    saveLocalStore(db);
    localStorage.setItem(STANDALONE_KEYS.SESSION_USER_ID, created.id);
    return { user: publicUser(created), token: created.id } as T;
  }

  if (method === 'POST' && path === '/api/auth/login') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = db.users.find((u) => u.email === email);
    if (!user) throw new Error('Invalid email or password.');
    const check = await hashLocalPassword(password, user.salt);
    if (check !== user.passwordHash) throw new Error('Invalid email or password.');
    localStorage.setItem(STANDALONE_KEYS.SESSION_USER_ID, user.id);
    return { user: publicUser(user), token: user.id } as T;
  }

  if (method === 'POST' && path === '/api/auth/logout') {
    localStorage.removeItem(STANDALONE_KEYS.SESSION_USER_ID);
    return { ok: true } as T;
  }

  if (method === 'GET' && path === '/api/properties') {
    const sorted = [...db.properties].sort((a, b) => b.createdAt - a.createdAt);
    return { properties: sorted } as T;
  }

  if (method === 'POST' && path === '/api/properties') {
    const user = getStandaloneUser(db);
    if (!user) throw new Error('Authentication required');
    const title = String(body.title || '').trim();
    const country = String(body.country || '').trim();
    const city = String(body.city || '').trim();
    const price = Number(body.price);
    const ownerPhone = String(body.ownerPhone || user.phone || '').trim();
    if (!title || !country || !city || !Number.isFinite(price) || price <= 0 || !ownerPhone) {
      throw new Error('Please complete all required property fields with valid values.');
    }
    const imgs = Array.isArray(body.images) && body.images.length > 0
      ? (body.images as string[]).slice(0, 6)
      : ['/images/hero.jpg'];
    const created: PropertyListing = {
      id: `prop_${randomHex(6)}`,
      ownerId: user.id,
      ownerName: String(body.ownerName || user.name).trim(),
      ownerPhone,
      ownerEmail: String(body.ownerEmail || user.email).trim(),
      purpose: (body.purpose as PropertyPurpose) || 'buy',
      type: (body.type as PropertyType) || 'House',
      title,
      country,
      city,
      area: String(body.area || '').trim(),
      price,
      currency: String(body.currency || 'USD').toUpperCase(),
      beds: Math.max(0, Number(body.beds) || 0),
      baths: Math.max(0, Number(body.baths) || 0),
      size: String(body.size || '').trim(),
      desc: String(body.desc || '').trim(),
      amenities: Array.isArray(body.amenities) ? (body.amenities as string[]) : [],
      images: imgs,
      hasVideoBadge: Boolean(body.videoMediaKey || body.videoUrl || body.hasVideoBadge),
      videoMediaKey: body.videoMediaKey ? String(body.videoMediaKey) : undefined,
      videoUrl: body.videoUrl ? String(body.videoUrl) : undefined,
      yearBuilt: body.yearBuilt ? Number(body.yearBuilt) : undefined,
      furnished: Boolean(body.furnished),
      createdAt: Date.now(),
      isCatalogListing: false,
    };
    db.properties.unshift(created);
    saveLocalStore(db);
    return { property: created } as T;
  }

  if (method === 'PUT' && path.startsWith('/api/properties/')) {
    const id = decodeURIComponent(path.replace('/api/properties/', ''));
    const user = getStandaloneUser(db);
    if (!user) throw new Error('Authentication required');
    const idx = db.properties.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Property not found');
    const existing = db.properties[idx];
    if (existing.ownerId === CATALOG_OWNER_ID || existing.ownerId !== user.id) {
      throw new Error('Only the verified owner of this listing can edit it.');
    }
    const updated: PropertyListing = {
      ...existing,
      purpose: (body.purpose as PropertyPurpose) || existing.purpose,
      type: (body.type as PropertyType) || existing.type,
      title: String(body.title || existing.title).trim(),
      country: String(body.country || existing.country).trim(),
      city: String(body.city || existing.city).trim(),
      area: String(body.area ?? existing.area).trim(),
      price: Number(body.price) || existing.price,
      currency: String(body.currency || existing.currency).toUpperCase(),
      beds: Math.max(0, Number(body.beds) || 0),
      baths: Math.max(0, Number(body.baths) || 0),
      size: String(body.size ?? existing.size).trim(),
      desc: String(body.desc ?? existing.desc).trim(),
      amenities: Array.isArray(body.amenities) ? (body.amenities as string[]) : existing.amenities,
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? (body.images as string[]).slice(0, 6)
          : existing.images,
      ownerName: String(body.ownerName || existing.ownerName).trim(),
      ownerPhone: String(body.ownerPhone || existing.ownerPhone).trim(),
      ownerEmail: String(body.ownerEmail || existing.ownerEmail || '').trim(),
      videoMediaKey: body.videoMediaKey ? String(body.videoMediaKey) : existing.videoMediaKey,
      videoUrl: body.videoUrl ? String(body.videoUrl) : undefined,
      hasVideoBadge: Boolean(body.videoMediaKey || body.videoUrl || existing.hasVideoBadge),
      yearBuilt: body.yearBuilt ? Number(body.yearBuilt) : existing.yearBuilt,
      furnished: Boolean(body.furnished),
      updatedAt: Date.now(),
    };
    db.properties[idx] = updated;
    saveLocalStore(db);
    return { property: updated } as T;
  }

  if (method === 'DELETE' && path.startsWith('/api/properties/')) {
    const id = decodeURIComponent(path.replace('/api/properties/', ''));
    const user = getStandaloneUser(db);
    if (!user) throw new Error('Authentication required');
    const idx = db.properties.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Property not found');
    const target = db.properties[idx];
    if (target.ownerId === CATALOG_OWNER_ID || target.ownerId !== user.id) {
      throw new Error('Only the verified owner who posted this listing can delete it.');
    }
    db.properties.splice(idx, 1);
    saveLocalStore(db);
    return { ok: true, id } as T;
  }

  if (method === 'GET' && path === '/api/favorites') {
    const user = getStandaloneUser(db);
    if (!user) throw new Error('Authentication required');
    return { favorites: db.favoritesByUser[user.id] || [] } as T;
  }

  if (method === 'POST' && path.startsWith('/api/favorites/')) {
    const propId = decodeURIComponent(path.replace('/api/favorites/', ''));
    const user = getStandaloneUser(db);
    if (!user) throw new Error('Authentication required');
    const set = new Set(db.favoritesByUser[user.id] || []);
    let saved = false;
    if (set.has(propId)) {
      set.delete(propId);
      saved = false;
    } else {
      set.add(propId);
      saved = true;
    }
    db.favoritesByUser[user.id] = Array.from(set);
    saveLocalStore(db);
    return { saved, favorites: db.favoritesByUser[user.id] } as T;
  }

  if (method === 'GET' && path === '/api/inquiries') {
    const user = getStandaloneUser(db);
    if (!user) throw new Error('Authentication required');
    const mine = db.inquiries
      .filter((inq) => inq.propertyOwnerId === user.id || inq.senderId === user.id)
      .sort((a, b) => b.createdAt - a.createdAt);
    return { inquiries: mine } as T;
  }

  if (method === 'POST' && path === '/api/inquiries') {
    const prop = db.properties.find((p) => p.id === body.propertyId);
    if (!prop) throw new Error('Property not found');
    const user = getStandaloneUser(db);
    const inquiry: PropertyInquiry = {
      id: `inq_${randomHex(6)}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      propertyOwnerId: prop.ownerId,
      senderId: user?.id,
      senderName: String(body.senderName || '').trim(),
      senderContact: String(body.senderContact || '').trim(),
      message: String(body.message || '').trim(),
      createdAt: Date.now(),
    };
    db.inquiries.unshift(inquiry);
    saveLocalStore(db);
    return { ok: true, id: inquiry.id } as T;
  }

  if (method === 'POST' && path === '/api/contact') {
    const submission = {
      id: `cnt_${randomHex(6)}`,
      name: String(body.name || '').trim(),
      email: String(body.email || '').trim(),
      country: String(body.country || 'Global').trim(),
      topic: String(body.topic || 'General Inquiry').trim(),
      message: String(body.message || '').trim(),
      createdAt: Date.now(),
    };
    db.contacts.unshift(submission);
    saveLocalStore(db);
    return { ok: true, id: submission.id } as T;
  }

  throw new Error(`Unsupported endpoint: ${path}`);
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  if (await shouldUseStandaloneMode()) {
    return handleStandaloneRequest<T>(
      method,
      url,
      typeof options.body === 'string' ? options.body : undefined
    );
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (method !== 'GET' && method !== 'HEAD') {
    headers['X-Requested-With'] = 'Vendoora-Client';
  }
  if (inMemoryAuthToken && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  get: <T>(url: string) => request<T>(url, { method: 'GET' }),
  post: <T>(url: string, body?: unknown) =>
    request<T>(url, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  put: <T>(url: string, body: unknown) =>
    request<T>(url, { method: 'PUT', body: JSON.stringify(body) }),
  del: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
};
