import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["customer", "vendor", "admin"]);
export const bookingStatusEnum = pgEnum("booking_status", ["pending", "confirmed", "rejected", "completed"]);
export const promoTypeEnum = pgEnum("promo_type", ["flat", "percent", "package"]);
export const promoStatusEnum = pgEnum("promo_status", ["active", "paused", "expired"]);
export const featuredSlotTypeEnum = pgEnum("featured_slot_type", ["top_picks", "recommended_category", "trending_area", "banner", "homepage_top"]);
export const vendorPlanTypeEnum = pgEnum("vendor_plan_type", ["free", "basic", "pro", "enterprise"]);
export const vendorPlanStatusEnum = pgEnum("vendor_plan_status", ["active", "cancelled", "expired"]);
export const serviceTypeEnum = pgEnum("service_type", ["home", "instore", "both"]);
export const serviceLocationEnum = pgEnum("service_location", ["home", "instore"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "completed", "failed", "refunded"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: userRoleEnum("role").notNull().default("customer"),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  salonName: text("salon_name").notNull(),
  ownerName: text("owner_name"),
  ownerMobile: text("owner_mobile"),
  mobileVerified: boolean("mobile_verified").notNull().default(false),
  gstin: text("gstin"),
  address: text("address").notNull(),
  area: text("area"),
  city: text("city").notNull(),
  pincode: text("pincode"),
  description: text("description").notNull(),
  image: text("image"),
  photos: text("photos").array(),
  license: text("license"),
  isFeatured: boolean("is_featured").notNull().default(false),
  openingHour: text("opening_hour").notNull().default("08:00"),
  closingHour: text("closing_hour").notNull().default("23:00"),
  weeklyOff: text("weekly_off"),
  offersHomeService: boolean("offers_home_service").notNull().default(false),
  homeServiceCharge: integer("home_service_charge"),
  homeServiceRadius: integer("home_service_radius"),
  upiId: text("upi_id"),
  bankAccount: text("bank_account"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // stored in smallest currency unit (paise)
  duration: integer("duration").notNull(), // minutes
  category: text("category").notNull(),
  serviceType: serviceTypeEnum("service_type").notNull().default("instore"),
  discount: integer("discount"), // optional discount percentage (0-100)
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  serviceId: varchar("service_id").notNull().references(() => services.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // YYYY-MM-DD format
  time: text("time").notNull(), // HH:MM AM/PM format
  serviceLocation: serviceLocationEnum("service_location").notNull().default("instore"),
  status: bookingStatusEnum("status").notNull().default("pending"),
  price: integer("price").notNull(),
  commission: integer("commission").notNull().default(0), // 15% commission stored in smallest currency unit
  promotionId: varchar("promotion_id"),
  discountAmount: integer("discount_amount").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5
  text: text("text").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const banners = pgTable("banners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageUrl: text("image_url").notNull(),
  title: text("title").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  link: text("link").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const promotions = pgTable("promotions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  discountType: promoTypeEnum("discount_type").notNull(),
  discountValue: integer("discount_value").notNull(),
  minBookingValue: integer("min_booking_value").default(0),
  maxDiscount: integer("max_discount").default(0),
  promoCode: text("promo_code"),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  status: promoStatusEnum("status").notNull().default("active"),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  redemptions: integer("redemptions").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const featuredSlots = pgTable("featured_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slotType: featuredSlotTypeEnum("slot_type").notNull(),
  city: text("city"),
  category: text("category"),
  price: integer("price").notNull(),
  maxVendors: integer("max_vendors").notNull().default(5),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const featuredOrders = pgTable("featured_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  slotId: varchar("slot_id").notNull().references(() => featuredSlots.id, { onDelete: "cascade" }),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  amount: integer("amount").notNull(),
  status: text("status").notNull().default("active"),
  priorityWeight: integer("priority_weight").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const vendorPlans = pgTable("vendor_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  planType: vendorPlanTypeEnum("plan_type").notNull().default("free"),
  status: vendorPlanStatusEnum("status").notNull().default("active"),
  price: integer("price").notNull().default(0),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const vendorMetrics = pgTable("vendor_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  period: text("period").notNull(),
  peakHours: text("peak_hours"),
  topServices: text("top_services"),
  retentionScore: integer("retention_score"),
  avgBookingValue: integer("avg_booking_value"),
  totalBookings: integer("total_bookings").default(0),
  totalRevenue: integer("total_revenue").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const blockedSlots = pgTable("blocked_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  time: text("time").notNull(),
  reason: text("reason"),
  isRecurring: boolean("is_recurring").notNull().default(false),
  recurringDay: integer("recurring_day"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  customerId: varchar("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  razorpayOrderId: text("razorpay_order_id").notNull(),
  razorpayPaymentId: text("razorpay_payment_id"),
  razorpaySignature: text("razorpay_signature"),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("INR"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  commission: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertBannerSchema = createInsertSchema(banners).omit({
  id: true,
  createdAt: true,
});

export const insertPromotionSchema = createInsertSchema(promotions).omit({
  id: true,
  createdAt: true,
  impressions: true,
  clicks: true,
  redemptions: true,
});

export const insertFeaturedSlotSchema = createInsertSchema(featuredSlots).omit({
  id: true,
  createdAt: true,
});

export const insertFeaturedOrderSchema = createInsertSchema(featuredOrders).omit({
  id: true,
  createdAt: true,
});

export const insertVendorPlanSchema = createInsertSchema(vendorPlans).omit({
  id: true,
  createdAt: true,
});

export const insertVendorMetricsSchema = createInsertSchema(vendorMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertBlockedSlotSchema = createInsertSchema(blockedSlots).omit({
  id: true,
  createdAt: true,
});

export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;

export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertBanner = z.infer<typeof insertBannerSchema>;
export type Banner = typeof banners.$inferSelect;

export type InsertPromotion = z.infer<typeof insertPromotionSchema>;
export type Promotion = typeof promotions.$inferSelect;

export type InsertFeaturedSlot = z.infer<typeof insertFeaturedSlotSchema>;
export type FeaturedSlot = typeof featuredSlots.$inferSelect;

export type InsertFeaturedOrder = z.infer<typeof insertFeaturedOrderSchema>;
export type FeaturedOrder = typeof featuredOrders.$inferSelect;

export type InsertVendorPlan = z.infer<typeof insertVendorPlanSchema>;
export type VendorPlan = typeof vendorPlans.$inferSelect;

export type InsertVendorMetrics = z.infer<typeof insertVendorMetricsSchema>;
export type VendorMetrics = typeof vendorMetrics.$inferSelect;

export type InsertBlockedSlot = z.infer<typeof insertBlockedSlotSchema>;
export type BlockedSlot = typeof blockedSlots.$inferSelect;

export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;
