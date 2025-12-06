import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, User, Scissors, Phone, CalendarOff, Bell, CheckCircle, XCircle, Plus, Trash2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorApi, bookingApi, blockedSlotApi, type Booking, type BlockedSlot } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const localizer = momentLocalizer(moment);

export default function VendorCalendar() {
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [blockTimeOpen, setBlockTimeOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [blockSlotForm, setBlockSlotForm] = useState({
    date: "",
    time: "",
    reason: "",
    isRecurring: false,
    recurringDay: 0,
  });

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: "Logged out successfully" });
      setLocation("/login");
    } catch (error) {
      toast({ title: "Failed to log out", variant: "destructive" });
    }
  };

  const { data: vendor, isLoading: vendorLoading } = useQuery({
    queryKey: ["vendor", "current", user?.id],
    queryFn: () => user ? vendorApi.getByUserId(user.id) : Promise.resolve(undefined),
    enabled: !!user?.id,
  });

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ["bookings", "vendor", vendor?.id],
    queryFn: () => vendor ? bookingApi.getByVendorId(vendor.id) : Promise.resolve([]),
    enabled: !!vendor?.id,
  });

  const { data: blockedSlots = [] } = useQuery({
    queryKey: ["blocked-slots", "vendor", vendor?.id],
    queryFn: () => blockedSlotApi.getAll(),
    enabled: !!vendor?.id,
  });

  const createBlockedSlotMutation = useMutation({
    mutationFn: (data: { date: string; time: string; reason?: string; isRecurring?: boolean; recurringDay?: number }) =>
      blockedSlotApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blocked-slots", "vendor", vendor?.id] });
      setBlockTimeOpen(false);
      setBlockSlotForm({ date: "", time: "", reason: "", isRecurring: false, recurringDay: 0 });
      toast({ title: "Time Blocked", description: "The time slot has been blocked successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to block time slot.", variant: "destructive" });
    },
  });

  const deleteBlockedSlotMutation = useMutation({
    mutationFn: (id: string) => blockedSlotApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blocked-slots", "vendor", vendor?.id] });
      setSelectedEvent(null);
      toast({ title: "Block Removed", description: "The blocked time slot has been removed." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to remove blocked slot.", variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "confirmed" | "rejected" }) => 
      bookingApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings", "vendor", vendor?.id] });
      setSelectedEvent(null);
      toast({
        title: "Booking Updated",
        description: "The booking status has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update booking status.",
        variant: "destructive",
      });
    },
  });

  const handleBlockSlot = () => {
    if (!blockSlotForm.date || !blockSlotForm.time) {
      toast({ title: "Error", description: "Please select date and time", variant: "destructive" });
      return;
    }
    createBlockedSlotMutation.mutate({
      date: blockSlotForm.date,
      time: blockSlotForm.time,
      reason: blockSlotForm.reason || undefined,
      isRecurring: blockSlotForm.isRecurring,
      recurringDay: blockSlotForm.isRecurring ? new Date(blockSlotForm.date).getDay() : undefined,
    });
  };

  const events = useMemo(() => {
    const calendarEvents: any[] = [];
    
    bookings.forEach(booking => {
      const dateStr = `${booking.date} ${booking.time}`;
      const start = moment(dateStr, "YYYY-MM-DD h:mm A").toDate();
      const end = moment(start).add(60, 'minutes').toDate();
      
      calendarEvents.push({
        id: booking.id,
        title: `${booking.serviceName || 'Service'} - ${booking.customerName || 'Customer'}`,
        start,
        end,
        resource: { type: 'booking', data: booking },
        status: booking.status
      });
    });

    blockedSlots.forEach(slot => {
      const dateStr = `${slot.date} ${slot.time}`;
      const start = moment(dateStr, "YYYY-MM-DD h:mm A").toDate();
      const end = moment(start).add(60, 'minutes').toDate();
      
      calendarEvents.push({
        id: slot.id,
        title: slot.reason || 'Blocked',
        start,
        end,
        resource: { type: 'blocked', data: slot },
        isBlocked: true,
      });
    });

    return calendarEvents;
  }, [bookings, blockedSlots]);

  const eventStyleGetter = (event: any) => {
    let backgroundColor = '#3174ad';
    
    if (event.isBlocked) {
      backgroundColor = '#dc2626';
    } else if (event.status === 'confirmed') {
      backgroundColor = '#10b981';
    } else if (event.status === 'pending') {
      backgroundColor = '#f59e0b';
    } else if (event.status === 'completed') {
      backgroundColor = '#6b7280';
    } else if (event.status === 'rejected') {
      backgroundColor = '#ef4444';
    }
    
    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  const handleSelectSlot = (slotInfo: any) => {
    setSelectedDate(slotInfo.start);
    setBlockSlotForm({
      ...blockSlotForm,
      date: moment(slotInfo.start).format("YYYY-MM-DD"),
      time: moment(slotInfo.start).format("h:mm A"),
    });
    setBlockTimeOpen(true);
  };

  if (vendorLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-[700px]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="font-serif text-3xl font-bold mb-4">Vendor Calendar</h1>
          <p className="text-muted-foreground mb-4">Please log in with a vendor account to view the calendar.</p>
          <Link href="/login">
            <Button data-testid="button-login">Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="font-serif text-3xl font-bold mb-4">No Vendor Profile</h1>
          <p className="text-muted-foreground mb-4">Your account doesn't have a vendor profile. Please create your salon profile first.</p>
          <div className="flex gap-4 justify-center">
            <Link href="/vendor">
              <Button data-testid="button-create-profile">Create Salon Profile</Button>
            </Link>
            <Button variant="outline" onClick={handleLogout}>
              Log Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const todayBookings = bookings.filter(b => b.date === moment().format("YYYY-MM-DD"));
  const upcomingBookings = bookings.filter(b => {
    const bookingDate = moment(`${b.date} ${b.time}`, "YYYY-MM-DD h:mm A");
    const now = moment();
    const diffMinutes = bookingDate.diff(now, 'minutes');
    return diffMinutes > 0 && diffMinutes <= 60 && b.status === 'confirmed';
  });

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
            <Link href="/vendor/calendar" className="text-sm font-medium text-foreground">Calendar</Link>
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
          <div>
            <h1 className="font-serif text-3xl font-bold">Appointment Calendar</h1>
            <p className="text-muted-foreground">
              {todayBookings.length} appointments today | {blockedSlots.length} blocked slots
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <div className="flex gap-2 mr-4">
              <Badge className="bg-green-500">Confirmed</Badge>
              <Badge className="bg-yellow-500">Pending</Badge>
              <Badge className="bg-gray-500">Completed</Badge>
              <Badge className="bg-red-600">Blocked</Badge>
            </div>
            <Button onClick={() => setBlockTimeOpen(true)} data-testid="button-block-time">
              <CalendarOff className="w-4 h-4 mr-2" />
              Block Time
            </Button>
          </div>
        </div>

        {upcomingBookings.length > 0 && (
          <Card className="mb-6 border-amber-200 bg-amber-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="font-medium text-amber-800">Upcoming Appointments</p>
                  <p className="text-sm text-amber-700">
                    You have {upcomingBookings.length} appointment{upcomingBookings.length > 1 ? 's' : ''} within the next hour
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="h-[700px] border shadow-sm">
          <CardContent className="p-4 h-full">
            {bookingsLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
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
                onSelectSlot={handleSelectSlot}
                selectable
                min={new Date(1970, 0, 1, 8, 0, 0)}
                max={new Date(1970, 0, 1, 23, 0, 0)}
              />
            )}
          </CardContent>
        </Card>

        <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedEvent?.resource?.type === 'blocked' ? 'Blocked Time Slot' : 'Booking Details'}
                {selectedEvent && selectedEvent.resource?.type === 'booking' && (
                  <Badge variant={selectedEvent.resource.data.status === 'confirmed' ? 'default' : 'secondary'}>
                    {selectedEvent.resource.data.status}
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            
            {selectedEvent?.resource?.type === 'blocked' ? (
              <div className="space-y-4">
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <CalendarOff className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-800">Blocked</span>
                  </div>
                  <p className="text-sm text-red-700">
                    {moment(selectedEvent.start).format('MMMM Do YYYY, h:mm a')}
                  </p>
                  {selectedEvent.resource.data.reason && (
                    <p className="text-sm text-red-600 mt-2">
                      Reason: {selectedEvent.resource.data.reason}
                    </p>
                  )}
                  {selectedEvent.resource.data.isRecurring && (
                    <Badge variant="outline" className="mt-2">Recurring</Badge>
                  )}
                </div>
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={() => deleteBlockedSlotMutation.mutate(selectedEvent.resource.data.id)}
                  disabled={deleteBlockedSlotMutation.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deleteBlockedSlotMutation.isPending ? "Removing..." : "Remove Block"}
                </Button>
              </div>
            ) : selectedEvent?.resource?.type === 'booking' ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedEvent.resource.data.customerName}`} />
                    <AvatarFallback>{selectedEvent.resource.data.customerName?.[0] || "C"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg">{selectedEvent.resource.data.customerName || "Customer"}</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedEvent.resource.data.serviceLocation === 'home' ? 'Home Service' : 'In-store'}
                    </p>
                  </div>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                   <div className="flex items-center gap-3">
                     <Scissors className="w-4 h-4 text-primary" />
                     <span className="font-medium">{selectedEvent.resource.data.serviceName || "Service"}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <Clock className="w-4 h-4 text-primary" />
                     <span>{moment(selectedEvent.start).format('MMMM Do YYYY, h:mm a')}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <span className="font-bold text-lg">₹{(selectedEvent.resource.data.price || 0).toLocaleString()}</span>
                   </div>
                </div>

                {selectedEvent.resource.data.status === 'pending' && (
                  <div className="flex gap-3">
                    <Button 
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => updateStatusMutation.mutate({ id: selectedEvent.resource.data.id, status: 'confirmed' })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accept
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => updateStatusMutation.mutate({ id: selectedEvent.resource.data.id, status: 'rejected' })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </DialogContent>
        </Dialog>

        <Dialog open={blockTimeOpen} onOpenChange={setBlockTimeOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Block Time Slot</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="blockDate">Date</Label>
                <Input
                  id="blockDate"
                  type="date"
                  value={blockSlotForm.date}
                  onChange={(e) => setBlockSlotForm({ ...blockSlotForm, date: e.target.value })}
                  data-testid="input-block-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blockTime">Time</Label>
                <Select 
                  value={blockSlotForm.time} 
                  onValueChange={(value) => setBlockSlotForm({ ...blockSlotForm, time: value })}
                >
                  <SelectTrigger data-testid="select-block-time">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 15 }, (_, i) => {
                      const hour24 = i + 8;
                      const hour = hour24 % 12 || 12;
                      const period = hour24 < 12 ? 'AM' : 'PM';
                      return (
                        <SelectItem key={hour24} value={`${hour}:00 ${period}`}>
                          {hour}:00 {period}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="blockReason">Reason (optional)</Label>
                <Input
                  id="blockReason"
                  placeholder="e.g., Break, Lunch, Personal appointment"
                  value={blockSlotForm.reason}
                  onChange={(e) => setBlockSlotForm({ ...blockSlotForm, reason: e.target.value })}
                  data-testid="input-block-reason"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isRecurring"
                  checked={blockSlotForm.isRecurring}
                  onCheckedChange={(checked) => setBlockSlotForm({ ...blockSlotForm, isRecurring: checked })}
                />
                <Label htmlFor="isRecurring">Repeat weekly on this day</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setBlockTimeOpen(false)}>Cancel</Button>
              <Button 
                onClick={handleBlockSlot} 
                disabled={createBlockedSlotMutation.isPending}
                data-testid="button-confirm-block"
              >
                {createBlockedSlotMutation.isPending ? "Blocking..." : "Block Time"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
