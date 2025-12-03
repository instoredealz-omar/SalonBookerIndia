import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertVendorSchema, 
  insertServiceSchema, 
  insertBookingSchema, 
  insertReviewSchema,
  insertBannerSchema 
} from "@shared/schema";
import bcrypt from "bcrypt";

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
      
      // Enrich with rating stats
      const enrichedVendors = await Promise.all(
        vendors.map(async (vendor) => {
          const stats = await storage.getVendorRatingStats(vendor.id);
          return { ...vendor, ...stats };
        })
      );
      
      res.json(enrichedVendors);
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
      res.json({ ...vendor, ...stats });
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
      const vendor = await storage.createVendor(validatedData);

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

      const vendor = await storage.updateVendor(req.params.id, req.body);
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

  return httpServer;
}
