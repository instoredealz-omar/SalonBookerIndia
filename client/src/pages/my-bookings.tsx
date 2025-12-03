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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingApi, type Booking } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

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

  return (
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
              <Button variant="outline" className="flex-1 md:flex-none">Reschedule</Button>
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
                <Button variant="outline" className="flex-1 md:flex-none">Book Again</Button>
              </Link>
              <Button className="flex-1 md:flex-none">Leave Review</Button>
            </>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>View Invoice</DropdownMenuItem>
              <DropdownMenuItem>Get Support</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
}
