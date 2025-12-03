import { 
  users, vendors, services, bookings, reviews, banners,
  type User, type InsertUser,
  type Vendor, type InsertVendor,
  type Service, type InsertService,
  type Booking, type InsertBooking,
  type Review, type InsertReview,
  type Banner, type InsertBanner
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
