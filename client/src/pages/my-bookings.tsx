import { Layout } from "@/components/layout/Layout";
import { mockBookings } from "@/lib/mockData";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, MoreVertical } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

export default function MyBookings() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="font-serif text-3xl font-bold mb-6">My Bookings</h1>

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {mockBookings.filter(b => b.status === 'confirmed' || b.status === 'pending').map((booking) => (
              <BookingCard key={booking.id} booking={booking} isUpcoming={true} />
            ))}
             {mockBookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length === 0 && (
              <div className="text-center py-12 border rounded-lg border-dashed">
                <p className="text-muted-foreground mb-4">No upcoming bookings</p>
                <Button>Find a Salon</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {mockBookings.filter(b => b.status === 'completed').map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </TabsContent>
          
           <TabsContent value="cancelled" className="space-y-4">
             <div className="text-center py-12 border rounded-lg border-dashed">
                <p className="text-muted-foreground">No cancelled bookings</p>
              </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function BookingCard({ booking, isUpcoming }: { booking: any, isUpcoming?: boolean }) {
  return (
    <Card className="flex flex-col md:flex-row overflow-hidden">
       {/* Status Strip */}
       <div className={`w-full md:w-2 h-2 md:h-auto ${
         booking.status === 'confirmed' ? 'bg-green-500' : 
         booking.status === 'pending' ? 'bg-yellow-500' : 
         'bg-muted'
       }`} />
       
       <div className="flex-1 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-xl font-bold">{booking.serviceName}</h3>
              <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                {booking.status}
              </Badge>
            </div>
            <p className="font-medium text-lg">{booking.vendorName}</p>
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
                <Button variant="destructive" className="flex-1 md:flex-none">Cancel</Button>
              </>
            ) : (
              <>
                 <Button variant="outline" className="flex-1 md:flex-none">Book Again</Button>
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
