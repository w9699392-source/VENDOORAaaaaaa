import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { PageRoute, PropertyInquiry, PropertyListing, SavedSearch, SearchFilters, User } from '../types';
import { LANGUAGES, translate, formatPropertyPrice } from '../utils/worldData';
import { SEED_LISTINGS } from '../utils/seedListings';
import { api, setApiAuthToken } from '../utils/api';

const PREF_KEYS = {
  LANG: 'vendoora_lang_v2',
  CURRENCY: 'vendoora_currency_v2',
  FAVS: 'vendoora_guest_favs_v2',
  COMPARE: 'vendoora_compare_v2',
  RECENT: 'vendoora_recent_v2',
  SAVED_SEARCHES: 'vendoora_saved_searches_v2',
};

const DEFAULT_FILTERS: SearchFilters = {
  purpose: 'all',
  country: '',
  regionName: '',
  regionCountries: [],
  keyword: '',
  type: 'all',
  minPrice: '',
  maxPrice: '',
  minBeds: 0,
  videoOnly: false,
  sort: 'newest',
};

interface ParsedHash {
  route: PageRoute;
  paramId: string | null;
}

function parseHash(): ParsedHash {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  const head = parts[0] || '';
  if (head === 'explore') return { route: 'explore', paramId: null };
  if (head === 'property' && parts[1]) return { route: 'property', paramId: decodeURIComponent(parts[1]) };
  if (head === 'post') return { route: 'post', paramId: null };
  if (head === 'edit' && parts[1]) return { route: 'post', paramId: decodeURIComponent(parts[1]) };
  if (head === 'account') return { route: 'account', paramId: null };
  if (head === 'connect') return { route: 'connect', paramId: null };
  if (head === 'privacy') return { route: 'privacy', paramId: null };
  if (head === 'about') return { route: 'about', paramId: null };
  if (head === 'compare') return { route: 'compare', paramId: null };
  return { route: 'home', paramId: null };
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  properties: PropertyListing[];
  loadingProperties: boolean;
  favorites: Set<string>;
  inquiries: PropertyInquiry[];
  lang: string;
  currency: string;
  dir: 'ltr' | 'rtl';
  route: PageRoute;
  routeParamId: string | null;
  filters: SearchFilters;
  toast: string | null;
  t: (key: string) => string;
  formatPrice: (amount: number, fromCurr: string) => string;
  setLang: (code: string) => void;
  setCurrency: (curr: string) => void;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  resetFilters: () => void;
  navigate: (route: PageRoute, paramId?: string | null) => void;
  showToast: (msg: string) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; phone: string; country: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshProperties: () => Promise<void>;
  refreshInquiries: () => Promise<void>;
  createProperty: (payload: Partial<PropertyListing>) => Promise<PropertyListing>;
  updateProperty: (id: string, payload: Partial<PropertyListing>) => Promise<PropertyListing>;
  deleteProperty: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  sendInquiry: (payload: { propertyId: string; senderName: string; senderContact: string; message: string }) => Promise<void>;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];
  recordPropertyView: (id: string) => void;
  savedSearches: SavedSearch[];
  saveCurrentSearch: () => void;
  applySavedSearch: (search: SavedSearch) => void;
  deleteSavedSearch: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [properties, setProperties] = useState<PropertyListing[]>(SEED_LISTINGS);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEYS.FAVS) || '[]') as string[];
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });
  const [inquiries, setInquiries] = useState<PropertyInquiry[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEYS.COMPARE) || '[]') as string[];
      return Array.isArray(saved) ? saved.slice(0, 3) : [];
    } catch {
      return [];
    }
  });
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEYS.RECENT) || '[]') as string[];
      return Array.isArray(saved) ? saved.slice(0, 6) : [];
    } catch {
      return [];
    }
  });
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEYS.SAVED_SEARCHES) || '[]') as SavedSearch[];
      return Array.isArray(saved) ? saved.slice(0, 12) : [];
    } catch {
      return [];
    }
  });

  const [lang, setLangState] = useState<string>(() => {
    try {
      return localStorage.getItem(PREF_KEYS.LANG) || 'en';
    } catch {
      return 'en';
    }
  });
  const [currency, setCurrencyState] = useState<string>(() => {
    try {
      return localStorage.getItem(PREF_KEYS.CURRENCY) || 'USD';
    } catch {
      return 'USD';
    }
  });

  const initialHash = parseHash();
  const [route, setRoute] = useState<PageRoute>(initialHash.route);
  const [routeParamId, setRouteParamId] = useState<string | null>(initialHash.paramId);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [toast, setToast] = useState<string | null>(null);

  const langMeta = useMemo(() => LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0], [lang]);

  useEffect(() => {
    document.documentElement.lang = langMeta.code;
    document.documentElement.dir = langMeta.dir;
  }, [langMeta]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setRouteParamId(parsed.paramId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const t = useCallback((key: string) => translate(lang, key), [lang]);

  const formatPrice = useCallback(
    (amount: number, fromCurr: string) => formatPropertyPrice(amount, fromCurr, currency),
    [currency]
  );

  const setLang = useCallback((code: string) => {
    setLangState(code);
    try {
      localStorage.setItem(PREF_KEYS.LANG, code);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setCurrency = useCallback((curr: string) => {
    setCurrencyState(curr);
    try {
      localStorage.setItem(PREF_KEYS.CURRENCY, curr);
    } catch {
      // ignore storage errors
    }
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, paramId: string | null = null) => {
    let targetHash = '#/';
    if (nextRoute === 'explore') targetHash = '#/explore';
    else if (nextRoute === 'property' && paramId) targetHash = `#/property/${encodeURIComponent(paramId)}`;
    else if (nextRoute === 'post' && paramId) targetHash = `#/edit/${encodeURIComponent(paramId)}`;
    else if (nextRoute === 'post') targetHash = '#/post';
    else if (nextRoute === 'account') targetHash = '#/account';
    else if (nextRoute === 'connect') targetHash = '#/connect';
    else if (nextRoute === 'privacy') targetHash = '#/privacy';
    else if (nextRoute === 'about') targetHash = '#/about';
    else if (nextRoute === 'compare') targetHash = '#/compare';

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(nextRoute);
      setRouteParamId(paramId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const refreshProperties = useCallback(async () => {
    setLoadingProperties(true);
    try {
      const data = await api.get<{ properties: PropertyListing[] }>('/api/properties');
      setProperties(data.properties);
    } catch {
      // Keep existing catalog if transient error occurs
    } finally {
      setLoadingProperties(false);
    }
  }, []);

  const refreshInquiries = useCallback(async () => {
    try {
      const data = await api.get<{ inquiries: PropertyInquiry[] }>('/api/inquiries');
      setInquiries(data.inquiries);
    } catch {
      setInquiries([]);
    }
  }, []);

  const refreshFavoritesForUser = useCallback(async () => {
    try {
      const data = await api.get<{ favorites: string[] }>('/api/favorites');
      setFavorites(new Set(data.favorites));
    } catch {
      // Keep local guest favorites
    }
  }, []);

  useEffect(() => {
    void refreshProperties();
    (async () => {
      try {
        const res = await api.get<{ user: User | null; token?: string | null }>('/api/auth/me');
        setApiAuthToken(res.token || null);
        setUser(res.user);
        if (res.user) {
          await Promise.all([refreshInquiries(), refreshFavoritesForUser()]);
        }
      } catch {
        setApiAuthToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [refreshProperties, refreshInquiries, refreshFavoritesForUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.post<{ user: User; token?: string }>('/api/auth/login', { email, password });
      setApiAuthToken(res.token || null);
      setUser(res.user);
      await Promise.all([refreshInquiries(), refreshFavoritesForUser()]);
      return res.user;
    },
    [refreshInquiries, refreshFavoritesForUser]
  );

  const register = useCallback(
    async (payload: { name: string; email: string; phone: string; country: string; password: string }) => {
      const res = await api.post<{ user: User; token?: string }>('/api/auth/register', payload);
      setApiAuthToken(res.token || null);
      setUser(res.user);
      await Promise.all([refreshInquiries(), refreshFavoritesForUser()]);
      return res.user;
    },
    [refreshInquiries, refreshFavoritesForUser]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } finally {
      setApiAuthToken(null);
      setUser(null);
      setInquiries([]);
      showToast(t('toastLoggedOut'));
    }
  }, [showToast, t]);

  const createProperty = useCallback(async (payload: Partial<PropertyListing>) => {
    const res = await api.post<{ property: PropertyListing }>('/api/properties', payload);
    setProperties((prev) => [res.property, ...prev]);
    return res.property;
  }, []);

  const updateProperty = useCallback(async (id: string, payload: Partial<PropertyListing>) => {
    const res = await api.put<{ property: PropertyListing }>(`/api/properties/${encodeURIComponent(id)}`, payload);
    setProperties((prev) => prev.map((item) => (item.id === id ? res.property : item)));
    return res.property;
  }, []);

  const deleteProperty = useCallback(async (id: string) => {
    await api.del<{ ok: boolean; id: string }>(`/api/properties/${encodeURIComponent(id)}`);
    setProperties((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleFavorite = useCallback(
    async (id: string) => {
      if (user) {
        const res = await api.post<{ saved: boolean; favorites: string[] }>(`/api/favorites/${encodeURIComponent(id)}`);
        setFavorites(new Set(res.favorites));
        showToast(res.saved ? t('toastSavedFav') : t('toastRemovedFav'));
      } else {
        setFavorites((prev) => {
          const next = new Set(prev);
          const adding = !next.has(id);
          if (adding) next.add(id);
          else next.delete(id);
          try {
            localStorage.setItem(PREF_KEYS.FAVS, JSON.stringify([...next]));
          } catch {
            // ignore
          }
          showToast(adding ? t('toastSavedFav') : t('toastRemovedFav'));
          return next;
        });
      }
    },
    [user, showToast, t]
  );

  const sendInquiry = useCallback(
    async (payload: { propertyId: string; senderName: string; senderContact: string; message: string }) => {
      await api.post('/api/inquiries', payload);
      if (user) {
        await refreshInquiries();
      }
    },
    [user, refreshInquiries]
  );

  const toggleCompare = useCallback(
    (id: string) => {
      setCompareIds((prev) => {
        const exists = prev.includes(id);
        let next: string[];
        if (exists) {
          next = prev.filter((x) => x !== id);
          showToast('Removed from comparison.');
        } else if (prev.length >= 3) {
          showToast('You can compare up to 3 properties at once.');
          return prev;
        } else {
          next = [...prev, id];
          showToast(`Added to comparison (${next.length}/3).`);
        }
        try {
          localStorage.setItem(PREF_KEYS.COMPARE, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.removeItem(PREF_KEYS.COMPARE);
    } catch {
      // ignore
    }
  }, []);

  const recordPropertyView = useCallback((id: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 6);
      try {
        localStorage.setItem(PREF_KEYS.RECENT, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const saveCurrentSearch = useCallback(() => {
    const labelParts = [
      filters.purpose === 'all' ? 'All' : filters.purpose === 'buy' ? 'Buy' : 'Rent',
      filters.regionName || filters.country || 'Worldwide',
      filters.type !== 'all' ? filters.type : null,
      filters.minBeds > 0 ? `${filters.minBeds}+ Beds` : null,
      filters.keyword ? `"${filters.keyword}"` : null,
    ].filter(Boolean);
    const label = labelParts.join(' · ');
    const item: SavedSearch = {
      id: `srch_${Date.now()}`,
      label,
      filters: { ...filters },
      createdAt: Date.now(),
    };
    setSavedSearches((prev) => {
      const next = [item, ...prev].slice(0, 12);
      try {
        localStorage.setItem(PREF_KEYS.SAVED_SEARCHES, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    showToast(`Search saved: ${label}`);
  }, [filters, showToast]);

  const applySavedSearch = useCallback(
    (search: SavedSearch) => {
      setFilters({ ...DEFAULT_FILTERS, ...search.filters });
      navigate('explore');
    },
    [navigate]
  );

  const deleteSavedSearch = useCallback(
    (id: string) => {
      setSavedSearches((prev) => {
        const next = prev.filter((s) => s.id !== id);
        try {
          localStorage.setItem(PREF_KEYS.SAVED_SEARCHES, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      showToast('Saved search removed.');
    },
    [showToast]
  );

  const value: AppContextValue = {
    user,
    authLoading,
    properties,
    loadingProperties,
    favorites,
    inquiries,
    lang,
    currency,
    dir: langMeta.dir,
    route,
    routeParamId,
    filters,
    toast,
    t,
    formatPrice,
    setLang,
    setCurrency,
    setFilters,
    resetFilters,
    navigate,
    showToast,
    login,
    register,
    logout,
    refreshProperties,
    refreshInquiries,
    createProperty,
    updateProperty,
    deleteProperty,
    toggleFavorite,
    sendInquiry,
    compareIds,
    toggleCompare,
    clearCompare,
    recentlyViewedIds,
    recordPropertyView,
    savedSearches,
    saveCurrentSearch,
    applySavedSearch,
    deleteSavedSearch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
