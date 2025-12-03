import { Layout } from "@/components/layout/Layout";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { mockBookings } from "@/lib/mockData";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, User, Scissors, Phone, Mail } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/hooks/use-toast";

const localizer = momentLocalizer(moment);

export default function VendorCalendar() {
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: "Logged out successfully" });
      setLocation("/login");
    } catch (error) {
      toast({ title: "Failed to log out", variant: "destructive" });
    }
  };

  // Transform mock bookings to calendar events
  const events = mockBookings.map(booking => {
    // Parse "yyyy-MM-dd" and "10:00 AM" into a JS Date
    // This is a rough parse for mockup purposes
    const dateStr = `${booking.date} ${booking.time}`;
    const start = moment(dateStr, "YYYY-MM-DD h:mm A").toDate();
    // Assume mock duration based on service (default 60m)
    const end = moment(start).add(60, 'minutes').toDate();
    
    return {
      id: booking.id,
      title: `${booking.serviceName} - ${booking.customerName}`,
      start,
      end,
      resource: booking,
      status: booking.status
    };
  });

  const eventStyleGetter = (event: any) => {
    let backgroundColor = '#3174ad';
    if (event.status === 'confirmed') backgroundColor = '#10b981'; // green
    if (event.status === 'pending') backgroundColor = '#f59e0b'; // orange
    if (event.status === 'completed') backgroundColor = '#6b7280'; // gray
    
    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center font-serif font-bold text-white">
               V
             </div>
             <span className="font-bold text-lg">Vendor Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/vendor" className="text-sm font-medium text-muted-foreground hover:text-foreground">Dashboard</Link>
            <Link href="/vendor/services" className="text-sm font-medium text-muted-foreground hover:text-foreground">Services</Link>
            <Link href="/vendor/promotions" className="text-sm font-medium text-muted-foreground hover:text-foreground">Promotions</Link>
            <Link href="/vendor/insights" className="text-sm font-medium text-muted-foreground hover:text-foreground">Insights</Link>
            <span className="h-4 w-px bg-border"></span>
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-vendor-logout">Log Out</Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-serif text-3xl font-bold">Appointment Calendar</h1>
          <div className="flex gap-2">
            <Badge className="bg-green-500">Confirmed</Badge>
            <Badge className="bg-yellow-500">Pending</Badge>
            <Badge className="bg-gray-500">Completed</Badge>
          </div>
        </div>

        <Card className="h-[700px] border shadow-sm">
          <CardContent className="p-4 h-full">
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '100%' }}
              views={[Views.MONTH, Views.WEEK, Views.DAY]}
              defaultView={Views.WEEK}
              eventPropGetter={eventStyleGetter}
              onSelectEvent={(event) => setSelectedEvent(event)}
            />
          </CardContent>
        </Card>

        <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                Booking Details
                {selectedEvent && (
                  <Badge variant={selectedEvent.resource.status === 'confirmed' ? 'default' : 'secondary'}>
                    {selectedEvent.resource.status}
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            
            {selectedEvent && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedEvent.resource.customerName}`} />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg">{selectedEvent.resource.customerName}</h3>
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> +91 98765 43210</span>
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                   <div className="flex items-center gap-3">
                     <Scissors className="w-4 h-4 text-primary" />
                     <span className="font-medium">{selectedEvent.resource.serviceName}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <Clock className="w-4 h-4 text-primary" />
                     <span>{moment(selectedEvent.start).format('MMMM Do YYYY, h:mm a')} - {moment(selectedEvent.end).format('h:mm a')}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <span className="font-bold text-lg">₹{selectedEvent.resource.price}</span>
                   </div>
                </div>

                <div className="flex gap-3">
                   <Button className="flex-1 bg-green-600 hover:bg-green-700">Accept</Button>
                   <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50">Reject</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
