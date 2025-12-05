import { useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { bookingApi, Booking } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const REMINDER_MINUTES = 30;
const CHECK_INTERVAL_MS = 60000;

function parseBookingDateTime(date: string, time: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  
  const parts = time.split(" ");
  const timePart = parts[0];
  const period = parts[1]?.toUpperCase();
  
  const [hoursStr, minutesStr] = timePart.split(":");
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  
  if (period === "PM" && hours !== 12) {
    hours = hours + 12;
  } else if (period === "AM" && hours === 12) {
    hours = 0;
  }

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

function getMinutesUntilBooking(booking: Booking): number {
  const bookingTime = parseBookingDateTime(booking.date, booking.time);
  const now = new Date();
  const diffMs = bookingTime.getTime() - now.getTime();
  return Math.floor(diffMs / 60000);
}

export function useBookingReminder(isAuthenticated: boolean, userRole?: string) {
  const alertedBookingsRef = useRef<Set<string>>(new Set());

  const { data: bookings = [] } = useQuery({
    queryKey: ["bookings", "reminder"],
    queryFn: () => bookingApi.getAll(),
    enabled: isAuthenticated && (userRole === "customer" || userRole === "vendor"),
    refetchInterval: CHECK_INTERVAL_MS,
    staleTime: CHECK_INTERVAL_MS / 2,
  });

  const checkForUpcomingBookings = useCallback(() => {
    if (!bookings.length) return;

    const upcomingBookings = bookings.filter(
      (b) => b.status === "confirmed"
    );

    upcomingBookings.forEach((booking) => {
      const minutesUntil = getMinutesUntilBooking(booking);
      
      if (
        minutesUntil > 0 &&
        minutesUntil <= REMINDER_MINUTES &&
        !alertedBookingsRef.current.has(booking.id)
      ) {
        alertedBookingsRef.current.add(booking.id);
        
        const serviceName = booking.serviceName || "Appointment";
        const vendorName = booking.vendorName || "Salon";
        const customerName = booking.customerName || "Customer";
        
        const isVendor = userRole === "vendor";
        const title = `Upcoming Appointment in ${minutesUntil} minutes`;
        const description = isVendor
          ? `${serviceName} with ${customerName} at ${booking.time}`
          : `${serviceName} at ${vendorName} scheduled for ${booking.time}`;
        
        toast({
          title,
          description,
          duration: 10000,
        });
      }
    });
  }, [bookings, userRole]);

  useEffect(() => {
    if (!isAuthenticated) return;

    checkForUpcomingBookings();

    const intervalId = setInterval(checkForUpcomingBookings, CHECK_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [isAuthenticated, checkForUpcomingBookings]);

  useEffect(() => {
    const now = new Date();
    const currentBookingIds = new Set(bookings.map((b) => b.id));
    
    alertedBookingsRef.current.forEach((id) => {
      if (!currentBookingIds.has(id)) {
        alertedBookingsRef.current.delete(id);
      }
    });
    
    bookings.forEach((booking) => {
      const minutesUntil = getMinutesUntilBooking(booking);
      if (minutesUntil < 0) {
        alertedBookingsRef.current.delete(booking.id);
      }
    });
  }, [bookings]);
}
