import { format, addDays, addHours } from "date-fns";

export type UserRole = "customer" | "vendor" | "admin";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "completed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Service {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  duration: number; // minutes
  category: string;
  image?: string;
}

export interface Vendor {
  id: string;
  name: string;
  salonName: string;
  address: string;
  city: string;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  isFeatured: boolean;
  services: Service[];
}

export interface Booking {
  id: string;
  customerId: string;
  vendorId: string;
  serviceId: string;
  date: string;
  time: string;
  status: BookingStatus;
  price: number;
  serviceName?: string;
  vendorName?: string;
  customerName?: string;
}

export interface Review {
  id: string;
  vendorId: string;
  customerId: string;
  customerName: string;
  rating: number;
  text: string;
  date: string;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  isActive: boolean;
  link: string;
}

// MOCK DATA

export const currentUser: User = {
  id: "u1",
  name: "Priya Sharma",
  email: "priya@example.com",
  role: "customer",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
};

export const mockVendors: Vendor[] = [
  {
    id: "v1",
    name: "Anjali Gupta",
    salonName: "Luxe Aura Spa",
    address: "12 Park Street, Indiranagar",
    city: "Bangalore",
    rating: 4.8,
    reviewCount: 124,
    image: "/attached_assets/salon_interior_1.jpg", 
    description: "Experience ultimate relaxation with our premium spa treatments and organic skincare.",
    isFeatured: true,
    services: [
      { id: "s1", vendorId: "v1", name: "Signature Facial", description: "60 min deep cleansing organic facial", price: 2500, duration: 60, category: "Skincare" },
      { id: "s2", vendorId: "v1", name: "Aromatherapy Massage", description: "Full body massage with essential oils", price: 3000, duration: 90, category: "Massage" },
      { id: "s3", vendorId: "v1", name: "Manicure & Pedicure", description: "Luxury spa mani-pedi combo", price: 1500, duration: 75, category: "Nails" },
    ]
  },
  {
    id: "v2",
    name: "Rahul Verma",
    salonName: "The Gent's Club",
    address: "45 MG Road",
    city: "Bangalore",
    rating: 4.6,
    reviewCount: 89,
    image: "/attached_assets/barber_shop.jpg",
    description: "Classic grooming for the modern gentleman. Haircuts, shaves, and beard styling.",
    isFeatured: true,
    services: [
      { id: "s4", vendorId: "v2", name: "Classic Haircut", description: "Precision cut with wash and style", price: 800, duration: 45, category: "Hair" },
      { id: "s5", vendorId: "v2", name: "Royal Shave", description: "Hot towel shave with straight razor", price: 600, duration: 30, category: "Shaving" },
    ]
  },
  {
    id: "v3",
    name: "Sonia Reddy",
    salonName: "Glamour Studio",
    address: "88 Jubilee Hills",
    city: "Hyderabad",
    rating: 4.5,
    reviewCount: 56,
    image: "/attached_assets/salon_interior_2.jpg",
    description: "Expert hair coloring and bridal makeup services.",
    isFeatured: false,
    services: [
      { id: "s6", vendorId: "v3", name: "Bridal Makeup", description: "HD Bridal makeup with hair styling", price: 15000, duration: 180, category: "Makeup" },
      { id: "s7", vendorId: "v3", name: "Global Hair Color", description: "Ammonia-free global hair coloring", price: 4500, duration: 120, category: "Hair" },
    ]
  }
];

export const mockBookings: Booking[] = [
  {
    id: "b1",
    customerId: "u1",
    vendorId: "v1",
    serviceId: "s1",
    date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    time: "10:00 AM",
    status: "confirmed",
    price: 2500,
    serviceName: "Signature Facial",
    vendorName: "Luxe Aura Spa",
    customerName: "Priya Sharma"
  },
  {
    id: "b2",
    customerId: "u1",
    vendorId: "v2",
    serviceId: "s4",
    date: format(addDays(new Date(), -2), "yyyy-MM-dd"),
    time: "05:00 PM",
    status: "completed",
    price: 800,
    serviceName: "Classic Haircut",
    vendorName: "The Gent's Club",
    customerName: "Priya Sharma" // Just for mock purposes, pretending she booked for someone else or unisex
  }
];

export const mockReviews: Review[] = [
  { id: "r1", vendorId: "v1", customerId: "u2", customerName: "Amit K.", rating: 5, text: "Absolutely amazing experience! The ambiance is top notch.", date: "2023-10-15" },
  { id: "r2", vendorId: "v1", customerId: "u3", customerName: "Sara L.", rating: 4, text: "Great service but a bit pricey.", date: "2023-10-20" }
];

export const mockBanners: Banner[] = [
  {
    id: "bn1",
    imageUrl: "/attached_assets/hero_salon.jpg",
    title: "Summer Glow Sale - 20% Off",
    isActive: true,
    link: "/search?tag=summer-sale"
  },
  {
    id: "bn2",
    imageUrl: "/attached_assets/generated_images/serene_spa_treatment_room_with_candles_and_flowers.png",
    title: "New Spa Treatments Arrived",
    isActive: true,
    link: "/salon/v1"
  }
];
