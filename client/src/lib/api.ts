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
  rating?: number;
  reviewCount?: number;
}

export interface Service {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  image: string | null;
}

export interface Booking {
  id: string;
  customerId: string;
  vendorId: string;
  serviceId: string;
  date: string;
  time: string;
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

export interface VendorCommissionStats {
  vendorId: string;
  salonName: string;
  totalBookings: number;
  completedBookings: number;
  totalRevenue: number;
  totalCommission: number;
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

  async create(data: { vendorId: string; name: string; description: string; price: number; duration: number; category: string; image?: string }) {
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

  async create(data: { vendorId: string; serviceId: string; date: string; time: string; price: number }) {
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
};
