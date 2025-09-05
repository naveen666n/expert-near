export enum ServiceType {
  FIXED_PRICE = 'fixed_price',
  HOURLY_RATE = 'hourly_rate',
  CUSTOM_QUOTE = 'custom_quote'
}

export enum ServiceStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DRAFT = 'draft'
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  imageUrl?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PricingDetails {
  minPrice?: number;
  maxPrice?: number;
  hourlyRate?: number;
  unitType?: string;
  includedItems?: string[];
  excludedItems?: string[];
}

export interface ServiceRequirements {
  equipmentProvided?: boolean;
  materialsIncluded?: boolean;
  homeVisit?: boolean;
  advanceBookingHours?: number;
  cancelationPolicy?: string;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description?: string;
  serviceType: ServiceType;
  basePrice?: number;
  pricingDetails?: PricingDetails;
  estimatedDurationMinutes?: number;
  tags?: string[];
  imageUrl?: string;
  galleryUrls?: string[];
  requirements?: ServiceRequirements;
  status: ServiceStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  category?: ServiceCategory;
}