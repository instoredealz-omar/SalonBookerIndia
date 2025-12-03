import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MoreVertical } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingApi, type Booking } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useState } from "react";

export default function MyBookings() {
  const { data: bookings = [], isLoading, error } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => bookingApi.getAll(),
  });

  const upcomingBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending');
  const pastBookings = bookings.filter(b => b.status === 'completed');
  const cancelledBookings = bookings.filter(b => b.status === 'rejected');

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <h1 className="font-serif text-3xl font-bold mb-6">My Bookings</h1>
          <div className="text-center py-12 border rounded-lg border-dashed">
            <p className="text-muted-foreground mb-4">Please log in to view your bookings</p>
            <Link href="/">
              <Button>Go to Home</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-serif text-3xl font-bold mb-6">My Bookings</h1>

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              Upcoming ({upcomingBookings.length})
            </TabsTrigger>
            <TabsTrigger value="past" data-testid="tab-past">
              Past ({pastBookings.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" data-testid="tab-cancelled">
              Cancelled ({cancelledBookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full" />)}
              </div>
            ) : upcomingBookings.length === 0 ? (
              <div className="text-center py-12 border rounded-lg border-dashed">
                <p className="text-muted-foreground mb-4">No upcoming bookings</p>
                <Link href="/search">
                  <Button data-testid="button-find-salon">Find a Salon</Button>
                </Link>
              </div>
            ) : (
              upcomingBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} isUpcoming={true} />
              ))
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full" />)}
              </div>
            ) : pastBookings.length === 0 ? (
              <div className="text-center py-12 border rounded-lg border-dashed">
                <p className="text-muted-foreground">No past bookings</p>
              </div>
            ) : (
              pastBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>
          
          <TabsContent value="cancelled" className="space-y-4">
            {cancelledBookings.length === 0 ? (
              <div className="text-center py-12 border rounded-lg border-dashed">
                <p className="text-muted-foreground">No cancelled bookings</p>
              </div>
            ) : (
              cancelledBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function BookingCard({ booking, isUpcoming }: { booking: Booking; isUpcoming?: boolean }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [newDate, setNewDate] = useState(booking.date);
  const [newTime, setNewTime] = useState(booking.time);

  const cancelMutation = useMutation({
    mutationFn: () => bookingApi.updateStatus(booking.id, "rejected"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: () => bookingApi.reschedule(booking.id, newDate, newTime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setShowRescheduleDialog(false);
      toast({
        title: "Booking Rescheduled",
        description: "Your booking has been rescheduled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reschedule booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const timeSlots = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
    "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
    "06:00 PM", "06:30 PM", "07:00 PM"
  ];

  return (
    <>
      <Card className="flex flex-col md:flex-row overflow-hidden" data-testid={`booking-${booking.id}`}>
        <div className={`w-full md:w-2 h-2 md:h-auto ${
          booking.status === 'confirmed' ? 'bg-green-500' : 
          booking.status === 'pending' ? 'bg-yellow-500' : 
          booking.status === 'rejected' ? 'bg-red-500' :
          'bg-muted'
        }`} />
        
        <div className="flex-1 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-xl font-bold">{booking.serviceName || "Service"}</h3>
              <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                {booking.status}
              </Badge>
            </div>
            <p className="font-medium text-lg">{booking.vendorName || "Salon"}</p>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {booking.date}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {booking.time}</span>
              <span className="font-medium text-foreground">₹{booking.price}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {isUpcoming ? (
              <>
                <Button 
                  variant="outline" 
                  className="flex-1 md:flex-none"
                  onClick={() => setShowRescheduleDialog(true)}
                  data-testid={`button-reschedule-${booking.id}`}
                >
                  Reschedule
                </Button>
                <Button 
                  variant="destructive" 
                  className="flex-1 md:flex-none"
                  onClick={() => cancelMutation.mutate()}
                  disabled={cancelMutation.isPending}
                  data-testid={`button-cancel-${booking.id}`}
                >
                  {cancelMutation.isPending ? "Cancelling..." : "Cancel"}
                </Button>
              </>
            ) : (
              <>
                <Link href="/search">
                  <Button variant="outline" className="flex-1 md:flex-none" data-testid={`button-book-again-${booking.id}`}>Book Again</Button>
                </Link>
                <Link href={`/reviews/${booking.vendorId}`}>
                  <Button className="flex-1 md:flex-none" data-testid={`button-leave-review-${booking.id}`}>Leave Review</Button>
                </Link>
              </>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid={`button-more-${booking.id}`}><MoreVertical className="w-4 h-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem 
                  onClick={() => toast({
                    title: "Invoice",
                    description: `Invoice #INV-${booking.id.slice(0, 8).toUpperCase()} for ₹${booking.price} has been sent to your email.`,
                  })}
                  data-testid={`menu-view-invoice-${booking.id}`}
                >
                  View Invoice
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => toast({
                    title: "Support",
                    description: "Our support team will contact you within 24 hours. Email: support@glowscout.com",
                  })}
                  data-testid={`menu-get-support-${booking.id}`}
                >
                  Get Support
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Card>

      <Dialog open={showRescheduleDialog} onOpenChange={setShowRescheduleDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Reschedule Booking</DialogTitle>
            <DialogDescription>
              Select a new date and time for your appointment at {booking.vendorName}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="date">New Date</Label>
              <Input
                id="date"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                data-testid="input-reschedule-date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">New Time</Label>
              <Select value={newTime} onValueChange={setNewTime}>
                <SelectTrigger data-testid="select-reschedule-time">
                  <SelectValue placeholder="Select a time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowRescheduleDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => rescheduleMutation.mutate()}
                disabled={rescheduleMutation.isPending}
                data-testid="button-confirm-reschedule"
              >
                {rescheduleMutation.isPending ? "Rescheduling..." : "Confirm Reschedule"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
