import { db } from "./db";
import { users, vendors, services, reviews, banners } from "@shared/schema";
import bcrypt from "bcrypt";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Clear existing data
    await db.delete(banners);
    await db.delete(reviews);
    await db.delete(services);
    await db.delete(vendors);
    await db.delete(users);

    console.log("Cleared existing data");

    // Create users
    const hashedPassword = await bcrypt.hash("password123", 10);

    const [customer1] = await db.insert(users).values({
      username: "priya",
      password: hashedPassword,
      name: "Priya Sharma",
      email: "priya@example.com",
      role: "customer",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    }).returning();

    const [vendor1User] = await db.insert(users).values({
      username: "anjali",
      password: hashedPassword,
      name: "Anjali Gupta",
      email: "anjali@example.com",
      role: "vendor",
    }).returning();

    const [vendor2User] = await db.insert(users).values({
      username: "rahul",
      password: hashedPassword,
      name: "Rahul Verma",
      email: "rahul@example.com",
      role: "vendor",
    }).returning();

    const [vendor3User] = await db.insert(users).values({
      username: "sonia",
      password: hashedPassword,
      name: "Sonia Reddy",
      email: "sonia@example.com",
      role: "vendor",
    }).returning();

    const [adminUser] = await db.insert(users).values({
      username: "admin",
      password: hashedPassword,
      name: "Admin User",
      email: "admin@example.com",
      role: "admin",
    }).returning();

    console.log("Created users");

    // Create vendors
    const [vendor1] = await db.insert(vendors).values({
      userId: vendor1User.id,
      salonName: "Luxe Aura Spa",
      address: "12 Park Street, Indiranagar",
      city: "Bangalore",
      description: "Experience ultimate relaxation with our premium spa treatments and organic skincare.",
      image: "/attached_assets/salon_interior_1.jpg",
      isFeatured: true,
    }).returning();

    const [vendor2] = await db.insert(vendors).values({
      userId: vendor2User.id,
      salonName: "The Gent's Club",
      address: "45 MG Road",
      city: "Bangalore",
      description: "Classic grooming for the modern gentleman. Haircuts, shaves, and beard styling.",
      image: "/attached_assets/barber_shop.jpg",
      isFeatured: true,
    }).returning();

    const [vendor3] = await db.insert(vendors).values({
      userId: vendor3User.id,
      salonName: "Glamour Studio",
      address: "88 Jubilee Hills",
      city: "Hyderabad",
      description: "Expert hair coloring and bridal makeup services.",
      image: "/attached_assets/salon_interior_2.jpg",
      isFeatured: false,
    }).returning();

    console.log("Created vendors");

    // Create services
    await db.insert(services).values([
      {
        vendorId: vendor1.id,
        name: "Signature Facial",
        description: "60 min deep cleansing organic facial",
        price: 2500,
        duration: 60,
        category: "Skincare",
      },
      {
        vendorId: vendor1.id,
        name: "Aromatherapy Massage",
        description: "Full body massage with essential oils",
        price: 3000,
        duration: 90,
        category: "Massage",
      },
      {
        vendorId: vendor1.id,
        name: "Manicure & Pedicure",
        description: "Luxury spa mani-pedi combo",
        price: 1500,
        duration: 75,
        category: "Nails",
      },
      {
        vendorId: vendor2.id,
        name: "Classic Haircut",
        description: "Precision cut with wash and style",
        price: 800,
        duration: 45,
        category: "Hair",
      },
      {
        vendorId: vendor2.id,
        name: "Royal Shave",
        description: "Hot towel shave with straight razor",
        price: 600,
        duration: 30,
        category: "Shaving",
      },
      {
        vendorId: vendor3.id,
        name: "Bridal Makeup",
        description: "HD Bridal makeup with hair styling",
        price: 15000,
        duration: 180,
        category: "Makeup",
      },
      {
        vendorId: vendor3.id,
        name: "Global Hair Color",
        description: "Ammonia-free global hair coloring",
        price: 4500,
        duration: 120,
        category: "Hair",
      },
    ]);

    console.log("Created services");

    // Create reviews
    await db.insert(reviews).values([
      {
        vendorId: vendor1.id,
        customerId: customer1.id,
        rating: 5,
        text: "Absolutely amazing experience! The ambiance is top notch.",
      },
      {
        vendorId: vendor1.id,
        customerId: customer1.id,
        rating: 4,
        text: "Great service but a bit pricey.",
      },
      {
        vendorId: vendor2.id,
        customerId: customer1.id,
        rating: 5,
        text: "Best haircut I've had in years! Rahul is a true professional.",
      },
      {
        vendorId: vendor3.id,
        customerId: customer1.id,
        rating: 4,
        text: "Beautiful makeup, very happy with the result!",
      },
    ]);

    console.log("Created reviews");

    // Create banners
    await db.insert(banners).values([
      {
        imageUrl: "/attached_assets/hero_salon.jpg",
        title: "Summer Glow Sale - 20% Off",
        isActive: true,
        link: "/search?tag=summer-sale",
      },
      {
        imageUrl: "/attached_assets/generated_images/serene_spa_treatment_room_with_candles_and_flowers.png",
        title: "New Spa Treatments Arrived",
        isActive: true,
        link: `/salon/${vendor1.id}`,
      },
    ]);

    console.log("Created banners");

    console.log("✅ Database seeded successfully!");
    console.log("\nTest Credentials:");
    console.log("Customer - username: priya, password: password123");
    console.log("Vendor - username: anjali, password: password123");
    console.log("Admin - username: admin, password: password123");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => {
    console.log("Seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
