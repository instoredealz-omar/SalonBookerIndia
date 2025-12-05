import { useAuth } from "@/lib/AuthContext";
import { useBookingReminder } from "@/hooks/use-booking-reminder";

export function BookingReminderProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  
  useBookingReminder(isAuthenticated, user?.role);

  return <>{children}</>;
}
