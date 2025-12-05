import { 
  users, vendors, services, bookings, reviews, banners, promotions, featuredSlots, featuredOrders, vendorPlans, vendorMetrics, blockedSlots, favorites, payments,
  type User, type InsertUser,
  type Vendor, type InsertVendor,
  type Service, type InsertService,
  type Booking, type InsertBooking,
  type Review, type InsertReview,
  type Banner, type InsertBanner,
  type Promotion, type InsertPromotion,
  type FeaturedSlot, type InsertFeaturedSlot,
  type FeaturedOrder, type InsertFeaturedOrder,
  type VendorPlan, type InsertVendorPlan,
  type VendorMetrics, type InsertVendorMetrics,
  type BlockedSlot, type InsertBlockedSlot,
  type Favorite, type InsertFavorite,
  type Payment, type InsertPayment
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, gte, lte, or } from "drizzle-orm";

export interface VendorCommissionStats {
  vendorId: string;
  salonName: string;
  totalBookings: number;
  completedBookings: number;
  totalRevenue: number;
  totalCommission: number;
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

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // Vendors
  getVendor(id: string): Promise<Vendor | undefined>;
  getVendorByUserId(userId: string): Promise<Vendor | undefined>;
  getAllVendors(): Promise<Vendor[]>;
  getFeaturedVendors(): Promise<Vendor[]>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: string, vendor: Partial<InsertVendor>): Promise<Vendor | undefined>;
  
  // Services
  getService(id: string): Promise<Service | undefined>;
  getServicesByVendorId(vendorId: string): Promise<Service[]>;
  getAllCategories(): Promise<string[]>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: string): Promise<void>;
  
  // Bookings
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByCustomerId(customerId: string): Promise<Booking[]>;
  getBookingsByVendorId(vendorId: string): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: string, status: "pending" | "confirmed" | "rejected" | "completed"): Promise<Booking | undefined>;
  rescheduleBooking(id: string, date: string, time: string): Promise<Booking | undefined>;
  
  // Reviews
  getReviewsByVendorId(vendorId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  getVendorRatingStats(vendorId: string): Promise<{ rating: number; reviewCount: number }>;
  
  // Banners
  getActiveBanners(): Promise<Banner[]>;
  getAllBanners(): Promise<Banner[]>;
  createBanner(banner: InsertBanner): Promise<Banner>;
  updateBanner(id: string, banner: Partial<InsertBanner>): Promise<Banner | undefined>;
  deleteBanner(id: string): Promise<void>;
  
  // Admin Stats & Commission
  getAdminStats(): Promise<AdminStats>;
  getVendorCommissionStats(): Promise<VendorCommissionStats[]>;
  getAdminAnalytics(): Promise<AdminAnalytics>;
  
  // Promotions
  getPromotion(id: string): Promise<Promotion | undefined>;
  getPromotionsByVendorId(vendorId: string): Promise<Promotion[]>;
  getActivePromotions(city?: string): Promise<Promotion[]>;
  createPromotion(promo: InsertPromotion): Promise<Promotion>;
  updatePromotion(id: string, promo: Partial<InsertPromotion>): Promise<Promotion | undefined>;
  deletePromotion(id: string): Promise<void>;
  incrementPromoStats(id: string, field: 'impressions' | 'clicks' | 'redemptions'): Promise<void>;
  
  // Featured Placements
  getFeaturedSlot(id: string): Promise<FeaturedSlot | undefined>;
  getAllFeaturedSlots(): Promise<FeaturedSlot[]>;
  getActiveSlotsByType(slotType: string, city?: string, category?: string): Promise<FeaturedSlot[]>;
  createFeaturedSlot(slot: InsertFeaturedSlot): Promise<FeaturedSlot>;
  updateFeaturedSlot(id: string, slot: Partial<InsertFeaturedSlot>): Promise<FeaturedSlot | undefined>;
  deleteFeaturedSlot(id: string): Promise<void>;
  
  // Featured Orders
  getFeaturedOrder(id: string): Promise<FeaturedOrder | undefined>;
  getFeaturedOrdersByVendorId(vendorId: string): Promise<FeaturedOrder[]>;
  getActiveFeaturedOrders(slotType?: string): Promise<FeaturedOrder[]>;
  getActiveFeaturedVendors(slotType: string, city?: string, category?: string): Promise<string[]>;
  createFeaturedOrder(order: InsertFeaturedOrder): Promise<FeaturedOrder>;
  updateFeaturedOrder(id: string, order: Partial<InsertFeaturedOrder>): Promise<FeaturedOrder | undefined>;
  deleteFeaturedOrder(id: string): Promise<void>;
  
  // Vendor Plans & Metrics
  getVendorPlan(vendorId: string): Promise<VendorPlan | undefined>;
  createVendorPlan(plan: InsertVendorPlan): Promise<VendorPlan>;
  updateVendorPlan(id: string, plan: Partial<InsertVendorPlan>): Promise<VendorPlan | undefined>;
  getVendorInsights(vendorId: string): Promise<any>;
  
  // Blocked Slots
  getBlockedSlotsByVendorId(vendorId: string): Promise<BlockedSlot[]>;
  getBlockedSlotsForDate(vendorId: string, date: string): Promise<BlockedSlot[]>;
  getBlockedSlot(id: string): Promise<BlockedSlot | undefined>;
  createBlockedSlot(slot: InsertBlockedSlot): Promise<BlockedSlot>;
  deleteBlockedSlot(id: string): Promise<void>;
  
  // Favorites
  getFavoritesByUserId(userId: string): Promise<Favorite[]>;
  addFavorite(userId: string, vendorId: string): Promise<Favorite>;
  removeFavorite(userId: string, vendorId: string): Promise<void>;
  isFavorite(userId: string, vendorId: string): Promise<boolean>;
  
  // Stats
  getTodaysBookingCount(): Promise<number>;
  getNewVendors(limit?: number): Promise<Vendor[]>;
  getVendorCategoryAndTopServices(vendorId: string): Promise<{ category: string | null; topServices: { name: string; price: number }[] }>;
  
  // Payments
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentByBookingId(bookingId: string): Promise<Payment | undefined>;
  getPaymentByRazorpayOrderId(razorpayOrderId: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // Vendors
  async getVendor(id: string): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.id, id));
    return vendor || undefined;
  }

  async getVendorByUserId(userId: string): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, userId));
    return vendor || undefined;
  }

  async getAllVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors);
  }

  async getFeaturedVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors).where(eq(vendors.isFeatured, true));
  }

  async createVendor(vendor: InsertVendor): Promise<Vendor> {
    const [newVendor] = await db.insert(vendors).values(vendor).returning();
    return newVendor;
  }

  async updateVendor(id: string, vendor: Partial<InsertVendor>): Promise<Vendor | undefined> {
    const [updated] = await db.update(vendors).set(vendor).where(eq(vendors.id, id)).returning();
    return updated || undefined;
  }

  // Services
  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async getServicesByVendorId(vendorId: string): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.vendorId, vendorId));
  }

  async getAllCategories(): Promise<string[]> {
    const result = await db.selectDistinct({ category: services.category }).from(services);
    return result.map(r => r.category);
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined> {
    const [updated] = await db.update(services).set(service).where(eq(services.id, id)).returning();
    return updated || undefined;
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  // Bookings
  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getBookingsByCustomerId(customerId: string): Promise<Booking[]> {
    return await db.select().from(bookings).where(eq(bookings.customerId, customerId)).orderBy(desc(bookings.createdAt));
  }

  async getBookingsByVendorId(vendorId: string): Promise<Booking[]> {
    return await db.select().from(bookings).where(eq(bookings.vendorId, vendorId)).orderBy(desc(bookings.createdAt));
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const commission = Math.round(booking.price * 0.15);
    const [newBooking] = await db.insert(bookings).values({
      ...booking,
      commission,
    }).returning();
    return newBooking;
  }

  async updateBookingStatus(id: string, status: "pending" | "confirmed" | "rejected" | "completed"): Promise<Booking | undefined> {
    const [updated] = await db.update(bookings).set({ status }).where(eq(bookings.id, id)).returning();
    return updated || undefined;
  }

  async rescheduleBooking(id: string, date: string, time: string): Promise<Booking | undefined> {
    const [updated] = await db.update(bookings).set({ date, time, status: "pending" }).where(eq(bookings.id, id)).returning();
    return updated || undefined;
  }

  // Reviews
  async getReviewsByVendorId(vendorId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.vendorId, vendorId)).orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getVendorRatingStats(vendorId: string): Promise<{ rating: number; reviewCount: number }> {
    const result = await db
      .select({
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        count: sql<number>`COUNT(*)`,
      })
      .from(reviews)
      .where(eq(reviews.vendorId, vendorId));
    
    return {
      rating: Math.round((result[0]?.avgRating || 0) * 10) / 10,
      reviewCount: Number(result[0]?.count || 0),
    };
  }

  // Banners
  async getActiveBanners(): Promise<Banner[]> {
    return await db.select().from(banners).where(eq(banners.isActive, true));
  }

  async getAllBanners(): Promise<Banner[]> {
    return await db.select().from(banners);
  }

  async createBanner(banner: InsertBanner): Promise<Banner> {
    const [newBanner] = await db.insert(banners).values(banner).returning();
    return newBanner;
  }

  async updateBanner(id: string, banner: Partial<InsertBanner>): Promise<Banner | undefined> {
    const [updated] = await db.update(banners).set(banner).where(eq(banners.id, id)).returning();
    return updated || undefined;
  }

  async deleteBanner(id: string): Promise<void> {
    await db.delete(banners).where(eq(banners.id, id));
  }

  // Admin Stats & Commission
  async getAdminStats(): Promise<AdminStats> {
    const allVendors = await db.select().from(vendors);
    const allUsers = await db.select().from(users);
    const allBookings = await db.select().from(bookings);
    
    const completedBookings = allBookings.filter(b => b.status === "completed");
    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.price, 0);
    const totalCommission = completedBookings.reduce((sum, b) => sum + b.commission, 0);
    
    return {
      totalVendors: allVendors.length,
      totalUsers: allUsers.filter(u => u.role === "customer").length,
      totalBookings: allBookings.length,
      completedBookings: completedBookings.length,
      totalRevenue,
      totalCommission,
      pendingApprovals: allBookings.filter(b => b.status === "pending").length,
    };
  }

  async getVendorCommissionStats(): Promise<VendorCommissionStats[]> {
    const allVendors = await db.select().from(vendors);
    const allBookings = await db.select().from(bookings);
    
    return allVendors.map(vendor => {
      const vendorBookings = allBookings.filter(b => b.vendorId === vendor.id);
      const completedBookings = vendorBookings.filter(b => b.status === "completed");
      const totalRevenue = completedBookings.reduce((sum, b) => sum + b.price, 0);
      const totalCommission = completedBookings.reduce((sum, b) => sum + b.commission, 0);
      
      return {
        vendorId: vendor.id,
        salonName: vendor.salonName,
        totalBookings: vendorBookings.length,
        completedBookings: completedBookings.length,
        totalRevenue,
        totalCommission,
      };
    });
  }

  async getAdminAnalytics(): Promise<AdminAnalytics> {
    const allBookings = await db.select().from(bookings);
    const allVendors = await db.select().from(vendors);
    const allServices = await db.select().from(services);
    const allReviews = await db.select().from(reviews);

    // Booking trends - last 30 days
    const last30Days: { date: string; bookings: number; revenue: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayBookings = allBookings.filter(b => b.date === dateStr);
      last30Days.push({
        date: dateStr,
        bookings: dayBookings.length,
        revenue: dayBookings.reduce((sum, b) => sum + b.price, 0),
      });
    }

    // Category distribution
    const categoryMap = new Map<string, { count: number; revenue: number }>();
    allBookings.forEach(booking => {
      const service = allServices.find(s => s.id === booking.serviceId);
      if (service) {
        const current = categoryMap.get(service.category) || { count: 0, revenue: 0 };
        categoryMap.set(service.category, {
          count: current.count + 1,
          revenue: current.revenue + booking.price,
        });
      }
    });
    const categoryDistribution = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      count: data.count,
      revenue: data.revenue,
    }));

    // City performance
    const cityMap = new Map<string, { vendors: number; bookings: number; revenue: number }>();
    allVendors.forEach(vendor => {
      const current = cityMap.get(vendor.city) || { vendors: 0, bookings: 0, revenue: 0 };
      const vendorBookings = allBookings.filter(b => b.vendorId === vendor.id);
      cityMap.set(vendor.city, {
        vendors: current.vendors + 1,
        bookings: current.bookings + vendorBookings.length,
        revenue: current.revenue + vendorBookings.reduce((sum, b) => sum + b.price, 0),
      });
    });
    const cityPerformance = Array.from(cityMap.entries()).map(([city, data]) => ({
      city,
      ...data,
    }));

    // Status breakdown
    const statusMap = new Map<string, number>();
    allBookings.forEach(booking => {
      statusMap.set(booking.status, (statusMap.get(booking.status) || 0) + 1);
    });
    const statusBreakdown = Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    }));

    // Revenue by month - last 6 months
    const revenueByMonth: { month: string; revenue: number; commission: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = date.toISOString().substring(0, 7);
      const monthBookings = allBookings.filter(b => b.date.startsWith(monthStr) && b.status === "completed");
      revenueByMonth.push({
        month: monthStr,
        revenue: monthBookings.reduce((sum, b) => sum + b.price, 0),
        commission: monthBookings.reduce((sum, b) => sum + b.commission, 0),
      });
    }

    // Top vendors
    const vendorStats = allVendors.map(vendor => {
      const vendorBookings = allBookings.filter(b => b.vendorId === vendor.id && b.status === "completed");
      const vendorReviews = allReviews.filter(r => r.vendorId === vendor.id);
      const avgRating = vendorReviews.length > 0 
        ? vendorReviews.reduce((sum, r) => sum + r.rating, 0) / vendorReviews.length 
        : 0;
      return {
        name: vendor.salonName,
        bookings: vendorBookings.length,
        revenue: vendorBookings.reduce((sum, b) => sum + b.price, 0),
        rating: Math.round(avgRating * 10) / 10,
      };
    });
    const topVendors = vendorStats.sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    // Growth metrics
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const thisWeekBookings = allBookings.filter(b => new Date(b.date) >= weekAgo);
    const lastWeekBookings = allBookings.filter(b => new Date(b.date) >= twoWeeksAgo && new Date(b.date) < weekAgo);
    const thisMonthBookings = allBookings.filter(b => new Date(b.date) >= monthAgo);
    const lastMonthBookings = allBookings.filter(b => new Date(b.date) >= twoMonthsAgo && new Date(b.date) < monthAgo);

    const weeklyBookings = thisWeekBookings.length;
    const weeklyRevenue = thisWeekBookings.reduce((sum, b) => sum + b.price, 0);
    const weeklyGrowth = lastWeekBookings.length > 0 
      ? Math.round(((thisWeekBookings.length - lastWeekBookings.length) / lastWeekBookings.length) * 100) 
      : 0;
    const monthlyGrowth = lastMonthBookings.length > 0 
      ? Math.round(((thisMonthBookings.length - lastMonthBookings.length) / lastMonthBookings.length) * 100) 
      : 0;

    return {
      bookingTrends: last30Days,
      categoryDistribution,
      cityPerformance,
      statusBreakdown,
      revenueByMonth,
      topVendors,
      growthMetrics: {
        weeklyBookings,
        weeklyRevenue,
        weeklyGrowth,
        monthlyGrowth,
      },
    };
  }

  // Promotions
  async getPromotion(id: string): Promise<Promotion | undefined> {
    const [promo] = await db.select().from(promotions).where(eq(promotions.id, id));
    return promo || undefined;
  }

  async getPromotionsByVendorId(vendorId: string): Promise<Promotion[]> {
    return await db.select().from(promotions).where(eq(promotions.vendorId, vendorId)).orderBy(desc(promotions.createdAt));
  }

  async getActivePromotions(city?: string): Promise<Promotion[]> {
    const today = new Date().toISOString().split('T')[0];
    const allPromos = await db.select().from(promotions).where(
      and(
        eq(promotions.status, "active"),
        lte(promotions.startDate, today),
        gte(promotions.endDate, today)
      )
    );
    
    if (city) {
      const vendorsInCity = await db.select().from(vendors).where(eq(vendors.city, city));
      const vendorIds = vendorsInCity.map(v => v.id);
      return allPromos.filter(p => vendorIds.includes(p.vendorId));
    }
    
    return allPromos;
  }

  async createPromotion(promo: InsertPromotion): Promise<Promotion> {
    const [newPromo] = await db.insert(promotions).values(promo).returning();
    return newPromo;
  }

  async updatePromotion(id: string, promo: Partial<InsertPromotion>): Promise<Promotion | undefined> {
    const [updated] = await db.update(promotions).set(promo).where(eq(promotions.id, id)).returning();
    return updated || undefined;
  }

  async deletePromotion(id: string): Promise<void> {
    await db.delete(promotions).where(eq(promotions.id, id));
  }

  async incrementPromoStats(id: string, field: 'impressions' | 'clicks' | 'redemptions'): Promise<void> {
    const promo = await this.getPromotion(id);
    if (promo) {
      await db.update(promotions).set({
        [field]: (promo[field] || 0) + 1
      }).where(eq(promotions.id, id));
    }
  }

  // Featured Placements
  async getFeaturedSlot(id: string): Promise<FeaturedSlot | undefined> {
    const [slot] = await db.select().from(featuredSlots).where(eq(featuredSlots.id, id));
    return slot || undefined;
  }

  async getAllFeaturedSlots(): Promise<FeaturedSlot[]> {
    return await db.select().from(featuredSlots);
  }

  async getActiveSlotsByType(slotType: string, city?: string, category?: string): Promise<FeaturedSlot[]> {
    let query = db.select().from(featuredSlots).where(
      and(
        eq(featuredSlots.slotType, slotType as any),
        eq(featuredSlots.isActive, true)
      )
    );
    
    const slots = await query;
    return slots.filter(s => {
      if (city && s.city && s.city !== city) return false;
      if (category && s.category && s.category !== category) return false;
      return true;
    });
  }

  async createFeaturedSlot(slot: InsertFeaturedSlot): Promise<FeaturedSlot> {
    const [newSlot] = await db.insert(featuredSlots).values(slot).returning();
    return newSlot;
  }

  async updateFeaturedSlot(id: string, slot: Partial<InsertFeaturedSlot>): Promise<FeaturedSlot | undefined> {
    const [updated] = await db.update(featuredSlots).set(slot).where(eq(featuredSlots.id, id)).returning();
    return updated || undefined;
  }

  async deleteFeaturedSlot(id: string): Promise<void> {
    await db.delete(featuredSlots).where(eq(featuredSlots.id, id));
  }

  // Featured Orders
  async getFeaturedOrder(id: string): Promise<FeaturedOrder | undefined> {
    const [order] = await db.select().from(featuredOrders).where(eq(featuredOrders.id, id));
    return order || undefined;
  }

  async getFeaturedOrdersByVendorId(vendorId: string): Promise<FeaturedOrder[]> {
    return await db.select().from(featuredOrders).where(eq(featuredOrders.vendorId, vendorId)).orderBy(desc(featuredOrders.createdAt));
  }

  async getActiveFeaturedVendors(slotType: string, city?: string, category?: string): Promise<string[]> {
    const today = new Date().toISOString().split('T')[0];
    const slots = await this.getActiveSlotsByType(slotType, city, category);
    const slotIds = slots.map(s => s.id);
    
    if (slotIds.length === 0) return [];
    
    const orders = await db.select().from(featuredOrders).where(
      and(
        eq(featuredOrders.status, "active"),
        lte(featuredOrders.startDate, today),
        gte(featuredOrders.endDate, today)
      )
    );
    
    return orders.filter(o => slotIds.includes(o.slotId)).map(o => o.vendorId);
  }

  async createFeaturedOrder(order: InsertFeaturedOrder): Promise<FeaturedOrder> {
    const [newOrder] = await db.insert(featuredOrders).values(order).returning();
    return newOrder;
  }

  async updateFeaturedOrder(id: string, order: Partial<InsertFeaturedOrder>): Promise<FeaturedOrder | undefined> {
    const [updated] = await db.update(featuredOrders).set(order).where(eq(featuredOrders.id, id)).returning();
    return updated || undefined;
  }

  async deleteFeaturedOrder(id: string): Promise<void> {
    await db.delete(featuredOrders).where(eq(featuredOrders.id, id));
  }

  async getActiveFeaturedOrders(slotType?: string): Promise<FeaturedOrder[]> {
    const today = new Date().toISOString().split('T')[0];
    
    let query = db.select().from(featuredOrders).where(
      and(
        eq(featuredOrders.status, "active"),
        lte(featuredOrders.startDate, today),
        gte(featuredOrders.endDate, today)
      )
    );
    
    if (slotType) {
      const slots = await this.getActiveSlotsByType(slotType);
      const slotIds = slots.map(s => s.id);
      if (slotIds.length === 0) return [];
      const orders = await query;
      return orders.filter(o => slotIds.includes(o.slotId));
    }
    
    return await query;
  }

  // Vendor Plans & Metrics
  async getVendorPlan(vendorId: string): Promise<VendorPlan | undefined> {
    const [plan] = await db.select().from(vendorPlans).where(eq(vendorPlans.vendorId, vendorId)).orderBy(desc(vendorPlans.createdAt));
    return plan || undefined;
  }

  async createVendorPlan(plan: InsertVendorPlan): Promise<VendorPlan> {
    const [newPlan] = await db.insert(vendorPlans).values(plan).returning();
    return newPlan;
  }

  async updateVendorPlan(id: string, plan: Partial<InsertVendorPlan>): Promise<VendorPlan | undefined> {
    const [updated] = await db.update(vendorPlans).set(plan).where(eq(vendorPlans.id, id)).returning();
    return updated || undefined;
  }

  async getVendorInsights(vendorId: string): Promise<any> {
    const vendorBookings = await db.select().from(bookings).where(eq(bookings.vendorId, vendorId));
    const completedBookings = vendorBookings.filter(b => b.status === "completed");
    
    const hourCounts: Record<string, number> = {};
    completedBookings.forEach(b => {
      const hour = b.time.split(':')[0];
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    
    const peakHours = Object.entries(hourCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour]) => `${hour}:00`);
    
    const vendorServices = await db.select().from(services).where(eq(services.vendorId, vendorId));
    const serviceCounts: Record<string, number> = {};
    completedBookings.forEach(b => {
      serviceCounts[b.serviceId] = (serviceCounts[b.serviceId] || 0) + 1;
    });
    
    const topServices = Object.entries(serviceCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([serviceId, count]) => {
        const service = vendorServices.find(s => s.id === serviceId);
        return { name: service?.name || "Unknown", bookings: count };
      });
    
    const customerIds = Array.from(new Set(completedBookings.map(b => b.customerId)));
    const repeatCustomers = customerIds.filter(cid => 
      completedBookings.filter(b => b.customerId === cid).length > 1
    );
    const retentionScore = customerIds.length > 0 
      ? Math.round((repeatCustomers.length / customerIds.length) * 100) 
      : 0;
    
    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.price, 0);
    const avgBookingValue = completedBookings.length > 0 
      ? Math.round(totalRevenue / completedBookings.length) 
      : 0;
    
    const monthlyBookings: Record<string, number> = {};
    completedBookings.forEach(b => {
      const month = b.date.substring(0, 7);
      monthlyBookings[month] = (monthlyBookings[month] || 0) + 1;
    });
    
    return {
      peakHours,
      topServices,
      retentionScore,
      avgBookingValue,
      totalBookings: completedBookings.length,
      totalRevenue,
      monthlyTrend: Object.entries(monthlyBookings).map(([month, count]) => ({ month, bookings: count })),
      totalCustomers: customerIds.length,
      repeatCustomers: repeatCustomers.length,
    };
  }

  // Blocked Slots
  async getBlockedSlotsByVendorId(vendorId: string): Promise<BlockedSlot[]> {
    return await db.select().from(blockedSlots).where(eq(blockedSlots.vendorId, vendorId)).orderBy(desc(blockedSlots.createdAt));
  }

  async getBlockedSlotsForDate(vendorId: string, date: string): Promise<BlockedSlot[]> {
    const dayOfWeek = new Date(date).getDay();
    const allSlots = await db.select().from(blockedSlots).where(eq(blockedSlots.vendorId, vendorId));
    
    return allSlots.filter(slot => {
      if (slot.isRecurring && slot.recurringDay === dayOfWeek) {
        return true;
      }
      if (!slot.isRecurring && slot.date === date) {
        return true;
      }
      return false;
    });
  }

  async getBlockedSlot(id: string): Promise<BlockedSlot | undefined> {
    const [slot] = await db.select().from(blockedSlots).where(eq(blockedSlots.id, id));
    return slot || undefined;
  }

  async createBlockedSlot(slot: InsertBlockedSlot): Promise<BlockedSlot> {
    const [newSlot] = await db.insert(blockedSlots).values(slot).returning();
    return newSlot;
  }

  async deleteBlockedSlot(id: string): Promise<void> {
    await db.delete(blockedSlots).where(eq(blockedSlots.id, id));
  }

  // Favorites
  async getFavoritesByUserId(userId: string): Promise<Favorite[]> {
    return await db.select().from(favorites).where(eq(favorites.userId, userId)).orderBy(desc(favorites.createdAt));
  }

  async addFavorite(userId: string, vendorId: string): Promise<Favorite> {
    const existing = await db.select().from(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.vendorId, vendorId))
    );
    if (existing.length > 0) {
      return existing[0];
    }
    const [newFavorite] = await db.insert(favorites).values({ userId, vendorId }).returning();
    return newFavorite;
  }

  async removeFavorite(userId: string, vendorId: string): Promise<void> {
    await db.delete(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.vendorId, vendorId))
    );
  }

  async isFavorite(userId: string, vendorId: string): Promise<boolean> {
    const result = await db.select().from(favorites).where(
      and(eq(favorites.userId, userId), eq(favorites.vendorId, vendorId))
    );
    return result.length > 0;
  }

  // Stats
  async getTodaysBookingCount(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(bookings)
      .where(eq(bookings.date, today));
    return Number(result[0]?.count || 0);
  }

  async getNewVendors(limit: number = 6): Promise<Vendor[]> {
    return await db.select().from(vendors).orderBy(desc(vendors.createdAt)).limit(limit);
  }

  async getVendorCategoryAndTopServices(vendorId: string): Promise<{ category: string | null; topServices: { name: string; price: number }[] }> {
    const vendorServices = await db.select().from(services).where(eq(services.vendorId, vendorId));
    
    if (vendorServices.length === 0) {
      return { category: null, topServices: [] };
    }
    
    const categoryCounts: Record<string, number> = {};
    vendorServices.forEach(s => {
      categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
    });
    
    const primaryCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    
    const topServices = vendorServices
      .sort((a, b) => b.price - a.price)
      .slice(0, 3)
      .map(s => ({ name: s.name, price: s.price }));
    
    return { category: primaryCategory, topServices };
  }

  // Payments
  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment || undefined;
  }

  async getPaymentByBookingId(bookingId: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.bookingId, bookingId));
    return payment || undefined;
  }

  async getPaymentByRazorpayOrderId(razorpayOrderId: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.razorpayOrderId, razorpayOrderId));
    return payment || undefined;
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined> {
    const [updated] = await db.update(payments).set(payment).where(eq(payments.id, id)).returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
