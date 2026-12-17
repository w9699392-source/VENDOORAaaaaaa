export type PropertyPurpose = 'buy' | 'rent';

export type PropertyType =
  | 'House'
  | 'Apartment'
  | 'Plot'
  | 'Commercial'
  | 'Room'
  | 'Penthouse';

export type PageRoute =
  | 'home'
  | 'explore'
  | 'property'
  | 'post'
  | 'account'
  | 'connect'
  | 'privacy'
  | 'about'
  | 'compare';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  createdAt: number;
}

export interface PropertyListing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  title: string;
  country: string;
  city: string;
  area: string;
  price: number;
  currency: string;
  beds: number;
  baths: number;
  size: string;
  desc: string;
  amenities: string[];
  images: string[];
  hasVideoBadge?: boolean;
  videoMediaKey?: string;
  videoUrl?: string;
  yearBuilt?: number;
  furnished?: boolean;
  createdAt: number;
  updatedAt?: number;
  isCatalogListing?: boolean;
}

export interface PropertyInquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyOwnerId: string;
  senderId?: string;
  senderName: string;
  senderContact: string;
  message: string;
  createdAt: number;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  country: string;
  topic: string;
  message: string;
  createdAt: number;
}

export interface LanguageOption {
  code: string;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export interface SearchFilters {
  purpose: 'all' | PropertyPurpose;
  country: string;
  regionName?: string;
  regionCountries?: string[];
  keyword: string;
  type: 'all' | PropertyType;
  minPrice: string;
  maxPrice: string;
  minBeds: number;
  videoOnly: boolean;
  sort: 'newest' | 'price-asc' | 'price-desc';
}

export interface SavedSearch {
  id: string;
  label: string;
  filters: SearchFilters;
  createdAt: number;
}
