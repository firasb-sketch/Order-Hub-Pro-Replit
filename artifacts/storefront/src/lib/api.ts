const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
export const API_BASE = `${BASE}/api`;

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type Tenant = {
  id: number;
  name: string;
  nameAr: string | null;
  slug: string;
  logoUrl: string | null;
  status: string;
  currency: string;
  defaultLanguage: string;
};

export type Branch = {
  id: number;
  tenantId: number;
  name: string;
  nameAr: string | null;
  address: string | null;
  addressAr: string | null;
  phone: string | null;
  isActive: boolean;
  acceptsDelivery: boolean;
  acceptsPickup: boolean;
  acceptsDineIn: boolean;
  latitude: string | null;
  longitude: string | null;
};

export type MenuCategory = {
  id: number;
  tenantId: number;
  name: string;
  nameAr: string | null;
  sortOrder: number;
  items: MenuItem[];
};

export type MenuItem = {
  id: number;
  categoryId: number;
  tenantId: number;
  name: string;
  nameAr: string | null;
  description: string | null;
  descriptionAr: string | null;
  price: string;
  isAvailable: boolean;
  isFeatured: boolean;
  imageUrl: string | null;
  sortOrder: number;
  tags: string[] | null;
  calories: number | null;
};

export type Order = {
  id: number;
  tenantId: number;
  branchId: number | null;
  customerName: string;
  customerPhone: string | null;
  customerAddress: string | null;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: string;
  deliveryFee: string;
  totalAmount: string;
  deliveryZoneId: number | null;
  notes: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};

export type OrderItem = {
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  notes: string | null;
};

export type FeatureFlags = {
  id: number;
  tenantId: number;
  enableApplePay: boolean;
  enableCardPayment: boolean;
  enableCashPayment: boolean;
  enableDelivery: boolean;
  enablePickup: boolean;
  enableDineIn: boolean;
  enableArabic: boolean;
  enableScheduledOrders: boolean;
  enableLoyaltyPoints: boolean;
  enableReviews: boolean;
  enablePromos: boolean;
};

export type TenantTheme = {
  id: number;
  tenantId: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  darkMode: boolean;
};

export type DeliveryZone = {
  id: number;
  branchId: number;
  name: string;
  nameAr: string | null;
  deliveryFee: string;
  minimumOrder: string;
  estimatedMinutes: number;
  isActive: boolean;
};

export type DashboardSummary = {
  totalTenants: number;
  activeTenants: number;
  totalBranches: number;
  totalOrders: number;
  totalRevenue: number;
  ordersToday: number;
  revenueToday: number;
  pendingOrders: number;
};

export type FeatureFlagPreset = {
  id: number;
  name: string;
  description: string | null;
  enableApplePay: boolean;
  enableCardPayment: boolean;
  enableCashPayment: boolean;
  enableDelivery: boolean;
  enablePickup: boolean;
  enableDineIn: boolean;
  enableArabic: boolean;
  enableScheduledOrders: boolean;
  enableLoyaltyPoints: boolean;
  enableReviews: boolean;
  enablePromos: boolean;
};
