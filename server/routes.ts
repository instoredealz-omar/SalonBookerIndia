import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertVendorSchema, 
  insertServiceSchema, 
  insertBookingSchema, 
  insertReviewSchema,
  insertBannerSchema,
  insertPromotionSchema,
  insertFeaturedSlotSchema,
  insertFeaturedOrderSchema,
  insertVendorPlanSchema,
  insertBlockedSlotSchema,
  insertPaymentSchema
} from "@shared/schema";
import bcrypt from "bcrypt";
import Razorpay from "razorpay";
import crypto from "crypto";

async function geocodeAddress(address: string, city: string): Promise<{ latitude: string; longitude: string } | null> {
  try {
    const query = encodeURIComponent(`${address}, ${city}, India`);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`,
      {
        headers: {
          'User-Agent': 'BeautifyGo/1.0 (beautifygo.app)'
        }
      }
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        latitude: data[0].lat,
        longitude: data[0].lon
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ Auth Routes ============
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Store user in session
      req.session.userId = user.id;

      res.json({ 
        id: user.id, 
        username: user.username, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        avatar: user.avatar 
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;

      res.json({ 
        id: user.id, 
        username: user.username, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        avatar: user.avatar 
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ 
      id: user.id, 
      username: user.username, 
      name: user.name, 
      email: user.email, 
      role: user.role,
      avatar: user.avatar 
    });
  });

  // ============ Vendor Routes ============
  
  app.get("/api/vendors", async (req, res) => {
    try {
      const featured = req.query.featured === "true";
      const vendors = featured 
        ? await storage.getFeaturedVendors() 
        : await storage.getAllVendors();
      
      // Enrich with rating stats, category, and top services
      const enrichedVendors = await Promise.all(
        vendors.map(async (vendor) => {
          const stats = await storage.getVendorRatingStats(vendor.id);
          const categoryAndServices = await storage.getVendorCategoryAndTopServices(vendor.id);
          return { ...vendor, ...stats, ...categoryAndServices };
        })
      );
      
      res.json(enrichedVendors);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendors/new", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 6;
      const newVendors = await storage.getNewVendors(limit);
      
      const vendorsWithRatings = await Promise.all(
        newVendors.map(async (vendor) => {
          const stats = await storage.getVendorRatingStats(vendor.id);
          const categoryAndServices = await storage.getVendorCategoryAndTopServices(vendor.id);
          return { ...vendor, ...stats, ...categoryAndServices };
        })
      );
      
      res.json(vendorsWithRatings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendors/:id", async (req, res) => {
    try {
      const vendor = await storage.getVendor(req.params.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor not found" });
      }
      
      const stats = await storage.getVendorRatingStats(vendor.id);
      const categoryAndServices = await storage.getVendorCategoryAndTopServices(vendor.id);
      res.json({ ...vendor, ...stats, ...categoryAndServices });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/vendors", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const validatedData = insertVendorSchema.parse(req.body);
      
      const coords = await geocodeAddress(validatedData.address, validatedData.city);
      const vendorWithCoords = {
        ...validatedData,
        latitude: coords?.latitude || null,
        longitude: coords?.longitude || null,
      };
      
      const vendor = await storage.createVendor(vendorWithCoords);

      res.status(201).json(vendor);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/vendors/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      let updateData = { ...req.body };
      
      if (req.body.address || req.body.city) {
        const existingVendor = await storage.getVendor(req.params.id);
        if (existingVendor) {
          const address = req.body.address || existingVendor.address;
          const city = req.body.city || existingVendor.city;
          const coords = await geocodeAddress(address, city);
          if (coords) {
            updateData.latitude = coords.latitude;
            updateData.longitude = coords.longitude;
          }
        }
      }

      const vendor = await storage.updateVendor(req.params.id, updateData);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor not found" });
      }

      res.json(vendor);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ============ Service Routes ============
  
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendors/:vendorId/services", async (req, res) => {
    try {
      const services = await storage.getServicesByVendorId(req.params.vendorId);
      res.json(services);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(validatedData);
      res.status(201).json(service);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/services/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const service = await storage.updateService(req.params.id, req.body);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      res.json(service);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      await storage.deleteService(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Booking Routes ============
  
  // Vendor-scoped bookings endpoint
  app.get("/api/vendors/:vendorId/bookings", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Only vendors can access their own bookings through this endpoint
      if (user.role === "vendor") {
        const vendor = await storage.getVendorByUserId(user.id);
        if (!vendor || vendor.id !== req.params.vendorId) {
          return res.status(403).json({ error: "Not authorized to access these bookings" });
        }
      } else if (user.role !== "admin") {
        return res.status(403).json({ error: "Not authorized to access these bookings" });
      }

      const bookings = await storage.getBookingsByVendorId(req.params.vendorId);

      // Enrich bookings with service, vendor, and customer details
      const enrichedBookings = await Promise.all(
        bookings.map(async (booking) => {
          const service = await storage.getService(booking.serviceId);
          const vendorInfo = await storage.getVendor(booking.vendorId);
          const customer = await storage.getUser(booking.customerId);
          
          return {
            ...booking,
            serviceName: service?.name,
            vendorName: vendorInfo?.salonName,
            customerName: customer?.name,
          };
        })
      );

      res.json(enrichedBookings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bookings", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let bookings;
      if (user.role === "vendor") {
        const vendor = await storage.getVendorByUserId(user.id);
        if (!vendor) {
          return res.status(404).json({ error: "Vendor profile not found" });
        }
        bookings = await storage.getBookingsByVendorId(vendor.id);
      } else {
        bookings = await storage.getBookingsByCustomerId(user.id);
      }

      // Enrich bookings with service, vendor, and customer details
      const enrichedBookings = await Promise.all(
        bookings.map(async (booking) => {
          const service = await storage.getService(booking.serviceId);
          const vendor = await storage.getVendor(booking.vendorId);
          const customer = await storage.getUser(booking.customerId);
          
          return {
            ...booking,
            serviceName: service?.name,
            vendorName: vendor?.salonName,
            customerName: customer?.name,
          };
        })
      );

      res.json(enrichedBookings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const validatedData = insertBookingSchema.parse({
        ...req.body,
        customerId: req.session.userId,
      });

      const booking = await storage.createBooking(validatedData);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/bookings/:id/reschedule", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { date, time } = req.body;
      if (!date || !time) {
        return res.status(400).json({ error: "Date and time are required" });
      }

      const existingBooking = await storage.getBooking(req.params.id);
      if (!existingBooking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      // Only customers can reschedule their own bookings
      if (existingBooking.customerId !== req.session.userId) {
        return res.status(403).json({ error: "Not authorized to reschedule this booking" });
      }

      // Can only reschedule pending or confirmed bookings
      if (!["pending", "confirmed"].includes(existingBooking.status)) {
        return res.status(400).json({ error: "Cannot reschedule this booking" });
      }

      const booking = await storage.rescheduleBooking(req.params.id, date, time);
      res.json(booking);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/bookings/:id/status", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { status } = req.body;
      if (!["pending", "confirmed", "rejected", "completed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      // Get the booking to check authorization
      const existingBooking = await storage.getBooking(req.params.id);
      if (!existingBooking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Authorization: customers can cancel their own bookings, vendors can confirm/reject their bookings
      if (user.role === "customer") {
        if (existingBooking.customerId !== user.id) {
          return res.status(403).json({ error: "Not authorized to modify this booking" });
        }
        if (status !== "rejected") {
          return res.status(403).json({ error: "Customers can only cancel bookings" });
        }
      } else if (user.role === "vendor") {
        const vendor = await storage.getVendorByUserId(user.id);
        if (!vendor || existingBooking.vendorId !== vendor.id) {
          return res.status(403).json({ error: "Not authorized to modify this booking" });
        }
      }

      const booking = await storage.updateBookingStatus(req.params.id, status);
      res.json(booking);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ============ Review Routes ============
  
  app.get("/api/vendors/:vendorId/reviews", async (req, res) => {
    try {
      const reviews = await storage.getReviewsByVendorId(req.params.vendorId);
      
      // Enrich with customer details
      const enrichedReviews = await Promise.all(
        reviews.map(async (review) => {
          const customer = await storage.getUser(review.customerId);
          return {
            ...review,
            customerName: customer?.name || "Anonymous",
          };
        })
      );

      res.json(enrichedReviews);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const validatedData = insertReviewSchema.parse({
        ...req.body,
        customerId: req.session.userId,
      });

      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ============ Banner Routes (Admin) ============
  
  app.get("/api/banners", async (req, res) => {
    try {
      const active = req.query.active === "true";
      const banners = active 
        ? await storage.getActiveBanners() 
        : await storage.getAllBanners();
      res.json(banners);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/banners", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const validatedData = insertBannerSchema.parse(req.body);
      const banner = await storage.createBanner(validatedData);
      res.status(201).json(banner);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/banners/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const banner = await storage.updateBanner(req.params.id, req.body);
      if (!banner) {
        return res.status(404).json({ error: "Banner not found" });
      }

      res.json(banner);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/banners/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      await storage.deleteBanner(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Admin Stats Routes ============
  
  app.get("/api/admin/stats", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/vendor-commissions", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const commissions = await storage.getVendorCommissionStats();
      res.json(commissions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Promotions Routes ============
  
  app.get("/api/promotions", async (req, res) => {
    try {
      const city = req.query.city as string | undefined;
      const promotions = await storage.getActivePromotions(city);
      
      const enrichedPromotions = await Promise.all(
        promotions.map(async (promo) => {
          const vendor = await storage.getVendor(promo.vendorId);
          return { ...promo, vendorName: vendor?.salonName, vendorImage: vendor?.image };
        })
      );
      
      res.json(enrichedPromotions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/promotions/:id", async (req, res) => {
    try {
      const promo = await storage.getPromotion(req.params.id);
      if (!promo) {
        return res.status(404).json({ error: "Promotion not found" });
      }
      
      const vendor = await storage.getVendor(promo.vendorId);
      res.json({ ...promo, vendorName: vendor?.salonName, vendorImage: vendor?.image });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendors/:vendorId/promotions", async (req, res) => {
    try {
      const promotions = await storage.getPromotionsByVendorId(req.params.vendorId);
      res.json(promotions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/promotions", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const validatedData = insertPromotionSchema.parse({
        ...req.body,
        vendorId: vendor.id,
      });

      const promo = await storage.createPromotion(validatedData);
      res.status(201).json(promo);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/promotions/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      const promo = await storage.getPromotion(req.params.id);
      
      if (!promo || promo.vendorId !== vendor?.id) {
        return res.status(403).json({ error: "Not authorized to modify this promotion" });
      }

      const updated = await storage.updatePromotion(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/promotions/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      const promo = await storage.getPromotion(req.params.id);
      
      if (!promo || promo.vendorId !== vendor?.id) {
        return res.status(403).json({ error: "Not authorized to delete this promotion" });
      }

      await storage.deletePromotion(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/promotions/:id/track", async (req, res) => {
    try {
      const { action } = req.body;
      if (!["impression", "click", "redemption"].includes(action)) {
        return res.status(400).json({ error: "Invalid action" });
      }

      const field = action === "impression" ? "impressions" : action === "click" ? "clicks" : "redemptions";
      await storage.incrementPromoStats(req.params.id, field);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Featured Placements Routes ============
  
  app.get("/api/featured-placements", async (req, res) => {
    try {
      const { slotType } = req.query;
      const placements = await storage.getActiveFeaturedOrders(slotType as string | undefined);
      
      const enrichedPlacements = await Promise.all(
        placements.map(async (placement) => {
          const vendor = await storage.getVendor(placement.vendorId);
          if (vendor) {
            const stats = await storage.getVendorRatingStats(placement.vendorId);
            return { ...placement, vendor: { ...vendor, ...stats } };
          }
          return { ...placement, vendor: null };
        })
      );
      
      res.json(enrichedPlacements.filter(p => p.vendor));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendor/featured-placements", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const placements = await storage.getFeaturedOrdersByVendorId(vendor.id);
      res.json(placements);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/vendor/featured-placements", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const validatedData = insertFeaturedOrderSchema.parse({
        ...req.body,
        vendorId: vendor.id,
      });

      const order = await storage.createFeaturedOrder(validatedData);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/vendor/featured-placements/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const order = await storage.getFeaturedOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Featured placement not found" });
      }

      if (order.vendorId !== vendor.id) {
        return res.status(403).json({ error: "Not authorized to cancel this placement" });
      }

      await storage.deleteFeaturedOrder(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/featured-slots", async (req, res) => {
    try {
      const slots = await storage.getAllFeaturedSlots();
      res.json(slots);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/featured-vendors", async (req, res) => {
    try {
      const { slotType, city, category } = req.query;
      const vendorIds = await storage.getActiveFeaturedVendors(
        slotType as string || "homepage_top",
        city as string | undefined,
        category as string | undefined
      );
      
      const vendors = await Promise.all(
        vendorIds.map(async (id) => {
          const vendor = await storage.getVendor(id);
          if (vendor) {
            const stats = await storage.getVendorRatingStats(id);
            return { ...vendor, ...stats };
          }
          return null;
        })
      );
      
      res.json(vendors.filter(Boolean));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/featured-slots", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const validatedData = insertFeaturedSlotSchema.parse(req.body);
      const slot = await storage.createFeaturedSlot(validatedData);
      res.status(201).json(slot);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/featured-slots/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const slot = await storage.updateFeaturedSlot(req.params.id, req.body);
      if (!slot) {
        return res.status(404).json({ error: "Slot not found" });
      }

      res.json(slot);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/featured-slots/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      await storage.deleteFeaturedSlot(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendors/:vendorId/featured-orders", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const orders = await storage.getFeaturedOrdersByVendorId(req.params.vendorId);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/featured-orders", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const validatedData = insertFeaturedOrderSchema.parse({
        ...req.body,
        vendorId: vendor.id,
      });

      const order = await storage.createFeaturedOrder(validatedData);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ============ Vendor Insights Routes ============
  
  app.get("/api/vendor/insights", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const insights = await storage.getVendorInsights(vendor.id);
      const plan = await storage.getVendorPlan(vendor.id);
      
      res.json({ ...insights, plan: plan || { planType: "free" } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendor/plan", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const plan = await storage.getVendorPlan(vendor.id);
      res.json(plan || { planType: "free", status: "active" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/vendor/plan", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const validatedData = insertVendorPlanSchema.parse({
        ...req.body,
        vendorId: vendor.id,
        startDate: new Date().toISOString().split('T')[0],
      });

      const plan = await storage.createVendorPlan(validatedData);
      res.status(201).json(plan);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ============ Blocked Slots Routes ============

  app.get("/api/vendor/blocked-slots", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const blockedSlots = await storage.getBlockedSlotsByVendorId(vendor.id);
      res.json(blockedSlots);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vendors/:vendorId/blocked-slots", async (req, res) => {
    try {
      if (req.session.userId) {
        const user = await storage.getUser(req.session.userId);
        if (user?.role === "vendor") {
          const vendor = await storage.getVendorByUserId(user.id);
          if (vendor && vendor.id !== req.params.vendorId) {
            return res.status(403).json({ error: "Not authorized to access other vendors' blocked slots" });
          }
        }
      }

      const { date } = req.query;
      if (date && typeof date === "string") {
        const blockedSlots = await storage.getBlockedSlotsForDate(req.params.vendorId, date);
        res.json(blockedSlots);
      } else {
        const blockedSlots = await storage.getBlockedSlotsByVendorId(req.params.vendorId);
        res.json(blockedSlots);
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/vendor/blocked-slots", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const validatedData = insertBlockedSlotSchema.parse({
        ...req.body,
        vendorId: vendor.id,
      });

      const blockedSlot = await storage.createBlockedSlot(validatedData);
      res.status(201).json(blockedSlot);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/vendor/blocked-slots/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "vendor") {
        return res.status(403).json({ error: "Vendor access required" });
      }

      const vendor = await storage.getVendorByUserId(user.id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }

      const blockedSlot = await storage.getBlockedSlot(req.params.id);
      if (!blockedSlot) {
        return res.status(404).json({ error: "Blocked slot not found" });
      }

      if (blockedSlot.vendorId !== vendor.id) {
        return res.status(403).json({ error: "Not authorized to delete this blocked slot" });
      }

      await storage.deleteBlockedSlot(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Admin Analytics Routes ============

  app.get("/api/admin/analytics", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const analytics = await storage.getAdminAnalytics();
      res.json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Public Stats Routes ============

  app.get("/api/stats/bookings-today", async (req, res) => {
    try {
      const count = await storage.getTodaysBookingCount();
      res.json({ count });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Favorites Routes ============

  app.get("/api/favorites", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const favorites = await storage.getFavoritesByUserId(req.session.userId);
      
      const favoritesWithVendors = await Promise.all(
        favorites.map(async (fav) => {
          const vendor = await storage.getVendor(fav.vendorId);
          if (vendor) {
            const stats = await storage.getVendorRatingStats(vendor.id);
            return { ...fav, vendor: { ...vendor, ...stats } };
          }
          return fav;
        })
      );
      
      res.json(favoritesWithVendors);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/favorites/:vendorId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const favorite = await storage.addFavorite(req.session.userId, req.params.vendorId);
      res.status(201).json(favorite);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/favorites/:vendorId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      await storage.removeFavorite(req.session.userId, req.params.vendorId);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/favorites/:vendorId/check", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.json({ isFavorite: false });
      }

      const isFavorite = await storage.isFavorite(req.session.userId, req.params.vendorId);
      res.json({ isFavorite });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ Payment Routes (Razorpay) ============

  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

  let razorpay: Razorpay | null = null;
  if (razorpayKeyId && razorpayKeySecret) {
    razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });
  }

  app.get("/api/payments/config", async (req, res) => {
    if (!razorpayKeyId) {
      return res.status(500).json({ error: "Razorpay is not configured" });
    }
    res.json({ keyId: razorpayKeyId });
  });

  app.post("/api/payments/create-order", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      if (!razorpay) {
        return res.status(500).json({ error: "Razorpay is not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." });
      }

      const { vendorId, serviceId, date, time, price, serviceLocation } = req.body;

      if (!vendorId || !serviceId || !date || !time || !price) {
        return res.status(400).json({ error: "Missing required booking details" });
      }

      const bookingData = insertBookingSchema.parse({
        customerId: req.session.userId,
        vendorId,
        serviceId,
        date,
        time,
        price,
        serviceLocation: serviceLocation || "instore",
        status: "pending",
      });

      const booking = await storage.createBooking(bookingData);

      const options = {
        amount: price,
        currency: "INR",
        receipt: `booking_${booking.id}`,
        notes: {
          bookingId: booking.id,
          customerId: req.session.userId,
        },
      };

      const order = await razorpay.orders.create(options);

      const paymentData = insertPaymentSchema.parse({
        bookingId: booking.id,
        customerId: req.session.userId,
        razorpayOrderId: order.id,
        amount: price,
        currency: "INR",
        status: "pending",
      });

      await storage.createPayment(paymentData);

      res.status(201).json({
        orderId: order.id,
        bookingId: booking.id,
        amount: order.amount,
        currency: order.currency,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create payment order" });
    }
  });

  app.post("/api/payments/verify", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      if (!razorpayKeySecret) {
        return res.status(500).json({ error: "Razorpay is not configured" });
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
        return res.status(400).json({ error: "Missing payment verification details" });
      }

      const sign = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSign = crypto
        .createHmac("sha256", razorpayKeySecret)
        .update(sign.toString())
        .digest("hex");

      if (razorpay_signature !== expectedSign) {
        const payment = await storage.getPaymentByRazorpayOrderId(razorpay_order_id);
        if (payment) {
          await storage.updatePayment(payment.id, { status: "failed" });
        }
        await storage.updateBookingStatus(bookingId, "rejected");
        return res.status(400).json({ error: "Invalid payment signature" });
      }

      const payment = await storage.getPaymentByRazorpayOrderId(razorpay_order_id);
      if (payment) {
        await storage.updatePayment(payment.id, {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: "completed",
        });
      }

      await storage.updateBookingStatus(bookingId, "confirmed");

      res.json({
        success: true,
        message: "Payment verified successfully",
        bookingId,
        paymentId: razorpay_payment_id,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Payment verification failed" });
    }
  });

  app.get("/api/payments/:bookingId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const payment = await storage.getPaymentByBookingId(req.params.bookingId);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }

      if (payment.customerId !== req.session.userId) {
        const user = await storage.getUser(req.session.userId);
        if (user?.role !== "admin") {
          return res.status(403).json({ error: "Not authorized to view this payment" });
        }
      }

      res.json(payment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
