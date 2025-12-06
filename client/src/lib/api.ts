// API client functions for interacting with the backend

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: "customer" | "vendor" | "admin";
  avatar?: string | null;
}

export interface Vendor {
  id: string;
  userId: string;
  salonName: string;
  address: string;
  city: string;
  description: string;
  image: string | null;
  isFeatured: boolean;
  openingHour: string;
  closingHour: string;
  latitude?: string | null;
  longitude?: string | null;
  rating?: number;
  reviewCount?: number;
  category?: string;
  topServices?: { name: string; price: number }[];
}

export interface Service {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  serviceType: "home" | "instore" | "both";
  discount: number | null;
  image: string | null;
}

export interface Booking {
  id: string;
  customerId: string;
  vendorId: string;
  serviceId: string;
  date: string;
  time: string;
  serviceLocation: "home" | "instore";
  status: "pending" | "confirmed" | "rejected" | "completed";
  price: number;
  serviceName?: string;
  vendorName?: string;
  customerName?: string;
}

export interface Review {
  id: string;
  vendorId: string;
  customerId: string;
  rating: number;
  text: string;
  customerName?: string;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  isActive: boolean;
  link: string;
}

export interface AdminStats {
  totalVendors: number;
  totalUsers: number;
  totalBookings: number;
  completedBookings: number;
  totalRevenue: number;
  totalCommission: number;
  pendingApprovals: number;
}

export interface AdminAnalytics {
  bookingTrends: { date: string; bookings: number; revenue: number }[];
  categoryDistribution: { category: string; count: number; revenue: number }[];
  cityPerformance: { city: string; vendors: number; bookings: number; revenue: number }[];
  statusBreakdown: { status: string; count: number }[];
  revenueByMonth: { month: string; revenue: number; commission: number }[];
  topVendors: { name: string; bookings: number; revenue: number; rating: number }[];
  growthMetrics: {
    weeklyBookings: number;
    weeklyRevenue: number;
    weeklyGrowth: number;
    monthlyGrowth: number;
  };
}

export interface VendorCommissionStats {
  vendorId: string;
  salonName: string;
  totalBookings: number;
  completedBookings: number;
  totalRevenue: number;
  totalCommission: number;
}

export interface Promotion {
  id: string;
  vendorId: string;
  title: string;
  description: string;
  discountType: "flat" | "percent" | "package";
  discountValue: number;
  minBookingValue?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  status: "active" | "paused" | "expired";
  promoCode?: string;
  impressions: number;
  clicks: number;
  redemptions: number;
  vendorName?: string;
  vendorImage?: string;
}

export interface VendorInsights {
  peakHours: string[];
  topServices: { name: string; bookings: number }[];
  retentionScore: number;
  avgBookingValue: number;
  totalBookings: number;
  totalRevenue: number;
  monthlyTrend: { month: string; bookings: number }[];
  totalCustomers: number;
  repeatCustomers: number;
  plan: { planType: string; status?: string };
}

// Auth API
export const authApi = {
  async register(data: { username: string; password: string; name: string; email: string; role?: "customer" | "vendor" | "admin" }) {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<User>;
  },

  async login(username: string, password: string) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<User>;
  },

  async logout() {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async me() {
    const res = await fetch("/api/auth/me", {
      credentials: "include",
    });
    if (!res.ok) return null;
    return res.json() as Promise<User>;
  },
};

// Vendor API
export const vendorApi = {
  async getAll(featured?: boolean) {
    const url = featured ? "/api/vendors?featured=true" : "/api/vendors";
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Vendor[]>;
  },

  async getById(id: string) {
    const res = await fetch(`/api/vendors/${id}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Vendor>;
  },

  async getByUserId(userId: string) {
    const vendors = await vendorApi.getAll();
    return vendors.find(v => v.userId === userId);
  },

  async create(data: { userId: string; salonName: string; address: string; city: string; description: string; image?: string; isFeatured?: boolean }) {
    const res = await fetch("/api/vendors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Vendor>;
  },

  async update(id: string, data: Partial<Vendor>) {
    const res = await fetch(`/api/vendors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Vendor>;
  },
};

// Category API
export const categoryApi = {
  async getAll() {
    const res = await fetch("/api/categories");
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<string[]>;
  },
};

// Service API
export const serviceApi = {
  async getByVendorId(vendorId: string) {
    const res = await fetch(`/api/vendors/${vendorId}/services`);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Service[]>;
  },

  async create(data: { vendorId: string; name: string; description: string; price: number; duration: number; category: string; serviceType?: "home" | "instore" | "both"; image?: string }) {
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Service>;
  },

  async update(id: string, data: Partial<Service>) {
    const res = await fetch(`/api/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Service>;
  },

  async delete(id: string) {
    const res = await fetch(`/api/services/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
  },
};

// Booking API
export const bookingApi = {
  async getAll() {
    const res = await fetch("/api/bookings", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Booking[]>;
  },

  async getByVendorId(vendorId: string) {
    const res = await fetch(`/api/vendors/${vendorId}/bookings`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Booking[]>;
  },

  async create(data: { vendorId: string; serviceId: string; date: string; time: string; price: number; serviceLocation?: "home" | "instore" }) {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Booking>;
  },

  async updateStatus(id: string, status: "pending" | "confirmed" | "rejected" | "completed") {
    const res = await fetch(`/api/bookings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Booking>;
  },

  async reschedule(id: string, date: string, time: string) {
    const res = await fetch(`/api/bookings/${id}/reschedule`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, time }),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Booking>;
  },
};

// Review API
export const reviewApi = {
  async getByVendorId(vendorId: string) {
    const res = await fetch(`/api/vendors/${vendorId}/reviews`);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Review[]>;
  },

  async create(data: { vendorId: string; rating: number; text: string }) {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Review>;
  },
};

// Banner API
export const bannerApi = {
  async getAll(active?: boolean) {
    const url = active ? "/api/banners?active=true" : "/api/banners";
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Banner[]>;
  },

  async create(data: { imageUrl: string; title: string; isActive: boolean; link: string }) {
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Banner>;
  },

  async update(id: string, data: Partial<Banner>) {
    const res = await fetch(`/api/banners/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Banner>;
  },

  async delete(id: string) {
    const res = await fetch(`/api/banners/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
  },
};

// Admin API
export const adminApi = {
  async getStats() {
    const res = await fetch("/api/admin/stats", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<AdminStats>;
  },

  async getVendorCommissions() {
    const res = await fetch("/api/admin/vendor-commissions", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<VendorCommissionStats[]>;
  },

  async getAnalytics() {
    const res = await fetch("/api/admin/analytics", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<AdminAnalytics>;
  },
};

// Promotions API
export const promotionApi = {
  async getAll(city?: string) {
    const url = city ? `/api/promotions?city=${encodeURIComponent(city)}` : "/api/promotions";
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Promotion[]>;
  },

  async getById(id: string) {
    const res = await fetch(`/api/promotions/${id}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Promotion>;
  },

  async getByVendorId(vendorId: string) {
    const res = await fetch(`/api/vendors/${vendorId}/promotions`);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Promotion[]>;
  },

  async create(data: Omit<Promotion, "id" | "vendorId" | "impressions" | "clicks" | "redemptions">) {
    const res = await fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Promotion>;
  },

  async update(id: string, data: Partial<Promotion>) {
    const res = await fetch(`/api/promotions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Promotion>;
  },

  async delete(id: string) {
    const res = await fetch(`/api/promotions/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
  },

  async track(id: string, action: "impression" | "click" | "redemption") {
    const res = await fetch(`/api/promotions/${id}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};

// Vendor Insights API
export const vendorInsightsApi = {
  async getInsights() {
    const res = await fetch("/api/vendor/insights", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<VendorInsights>;
  },

  async getPlan() {
    const res = await fetch("/api/vendor/plan", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async subscribePlan(planType: string, price: number) {
    const res = await fetch("/api/vendor/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planType, price }),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};

export interface FeaturedPlacement {
  id: string;
  vendorId: string;
  slotType: "homepage_top" | "category_featured" | "search_boost";
  startDate: string;
  endDate: string;
  price: number;
  status: "active" | "scheduled" | "expired";
  vendor?: Vendor;
}

export const featuredPlacementApi = {
  async getActive(slotType?: string) {
    const url = slotType 
      ? `/api/featured-placements?slotType=${slotType}` 
      : "/api/featured-placements";
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<FeaturedPlacement[]>;
  },

  async getByVendor() {
    const res = await fetch("/api/vendor/featured-placements", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<FeaturedPlacement[]>;
  },

  async create(data: {
    slotType: string;
    startDate: string;
    endDate: string;
    price: number;
  }) {
    const res = await fetch("/api/vendor/featured-placements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<FeaturedPlacement>;
  },

  async cancel(id: string) {
    const res = await fetch(`/api/vendor/featured-placements/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
  },
};

export interface BlockedSlot {
  id: string;
  vendorId: string;
  date: string;
  time: string;
  reason: string | null;
  isRecurring: boolean;
  recurringDay: number | null;
}

export const blockedSlotApi = {
  async getAll() {
    const res = await fetch("/api/vendor/blocked-slots", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<BlockedSlot[]>;
  },

  async getByVendorId(vendorId: string, date?: string) {
    const url = date 
      ? `/api/vendors/${vendorId}/blocked-slots?date=${encodeURIComponent(date)}`
      : `/api/vendors/${vendorId}/blocked-slots`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<BlockedSlot[]>;
  },

  async create(data: { date: string; time: string; reason?: string; isRecurring?: boolean; recurringDay?: number }) {
    const res = await fetch("/api/vendor/blocked-slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<BlockedSlot>;
  },

  async delete(id: string) {
    const res = await fetch(`/api/vendor/blocked-slots/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
  },
};

export const statsApi = {
  async getBookingsToday() {
    const res = await fetch("/api/stats/bookings-today");
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<{ count: number }>;
  },
  
  async getNewVendors(limit?: number) {
    const url = limit ? `/api/vendors/new?limit=${limit}` : "/api/vendors/new";
    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Vendor[]>;
  },
};

export interface Favorite {
  id: string;
  userId: string;
  vendorId: string;
  vendor?: Vendor;
}

export const favoritesApi = {
  async getAll() {
    const res = await fetch("/api/favorites", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Favorite[]>;
  },
  
  async add(vendorId: string) {
    const res = await fetch(`/api/favorites/${vendorId}`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<Favorite>;
  },
  
  async remove(vendorId: string) {
    const res = await fetch(`/api/favorites/${vendorId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
  },
  
  async check(vendorId: string) {
    const res = await fetch(`/api/favorites/${vendorId}/check`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<{ isFavorite: boolean }>;
  },
};

// Payment API (Razorpay)
export interface PaymentConfig {
  keyId: string;
}

export interface PaymentOrder {
  orderId: string;
  bookingId: string;
  amount: number;
  currency: string;
}

export interface PaymentVerification {
  success: boolean;
  message: string;
  bookingId: string;
  paymentId: string;
}

export const paymentApi = {
  async getConfig() {
    const res = await fetch("/api/payments/config", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<PaymentConfig>;
  },

  async createOrder(data: {
    vendorId: string;
    serviceId: string;
    date: string;
    time: string;
    price: number;
    serviceLocation?: "home" | "instore";
  }) {
    const res = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<PaymentOrder>;
  },

  async verifyPayment(data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    bookingId: string;
  }) {
    const res = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<PaymentVerification>;
  },
};
