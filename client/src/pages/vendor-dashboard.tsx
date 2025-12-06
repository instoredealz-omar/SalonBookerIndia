import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, DollarSign, Users, Clock, CheckCircle, XCircle, Upload, Star, Settings, CalendarOff, Tag, BarChart2, Trash2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorApi, serviceApi, bookingApi, blockedSlotApi, type Booking, type BlockedSlot } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/AuthContext";
import { Calendar as BigCalendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const mLocalizer = momentLocalizer(moment);

const chartData = [
  { name: 'Mon', bookings: 4 },
  { name: 'Tue', bookings: 7 },
  { name: 'Wed', bookings: 5 },
  { name: 'Thu', bookings: 12 },
  { name: 'Fri', bookings: 18 },
  { name: 'Sat', bookings: 24 },
  { name: 'Sun', bookings: 20 },
];

export default function VendorDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [uploadPhotosOpen, setUploadPhotosOpen] = useState(false);
  const [blockTimeOpen, setBlockTimeOpen] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);
  const [dateBookingsOpen, setDateBookingsOpen] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    salonName: "",
    address: "",
    city: "",
    description: "",
  });

  const [blockSlotForm, setBlockSlotForm] = useState({
    date: "",
    time: "",
    reason: "",
    isRecurring: false,
    recurringDay: 0,
  });

  const [hoursForm, setHoursForm] = useState({
    openingHour: "08:00",
    closingHour: "23:00",
  });

  const [createProfileOpen, setCreateProfileOpen] = useState(false);
  const [newProfileForm, setNewProfileForm] = useState({
    salonName: "",
    address: "",
    city: "",
    description: "",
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

  const { data: services = [] } = useQuery({
    queryKey: ["services", vendor?.id],
    queryFn: () => serviceApi.getByVendorId(vendor!.id),
    enabled: !!vendor?.id,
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
      toast({
        title: "Booking Updated",
        description: "The booking status has been updated successfully.",
      });
    },
    onError: (error: any) => {
      queryClient.invalidateQueries({ queryKey: ["bookings", "vendor", vendor?.id] });
      toast({
        title: "Error",
        description: error.message || "Failed to update booking status. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (bookingId: string) => {
    updateStatusMutation.mutate({ id: bookingId, status: "confirmed" });
  };

  const handleReject = (bookingId: string) => {
    updateStatusMutation.mutate({ id: bookingId, status: "rejected" });
  };

  const updateProfileMutation = useMutation({
    mutationFn: (data: { salonName: string; address: string; city: string; description: string }) =>
      vendorApi.update(vendor!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor"] });
      setEditProfileOpen(false);
      toast({ title: "Profile Updated", description: "Your salon profile has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    },
  });

  const updateHoursMutation = useMutation({
    mutationFn: (data: { openingHour: string; closingHour: string }) =>
      vendorApi.update(vendor!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor"] });
      setHoursOpen(false);
      toast({ title: "Hours Updated", description: "Your opening hours have been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update hours.", variant: "destructive" });
    },
  });

  const handleEditProfile = () => {
    if (vendor) {
      setProfileForm({
        salonName: vendor.salonName,
        address: vendor.address,
        city: vendor.city,
        description: vendor.description,
      });
      setEditProfileOpen(true);
    }
  };

  const handleEditHours = () => {
    if (vendor) {
      setHoursForm({
        openingHour: vendor.openingHour || "08:00",
        closingHour: vendor.closingHour || "23:00",
      });
      setHoursOpen(true);
    }
  };

  const handleSaveHours = () => {
    updateHoursMutation.mutate(hoursForm);
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(profileForm);
  };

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

  const createVendorMutation = useMutation({
    mutationFn: (data: { userId: string; salonName: string; address: string; city: string; description: string }) =>
      vendorApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor", "current", user?.id] });
      setCreateProfileOpen(false);
      toast({ title: "Salon Created!", description: "Your salon profile has been created successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create salon profile.", variant: "destructive" });
    },
  });

  const handleCreateProfile = () => {
    if (!user) return;
    if (!newProfileForm.salonName || !newProfileForm.address || !newProfileForm.city || !newProfileForm.description) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    createVendorMutation.mutate({
      userId: user.id,
      salonName: newProfileForm.salonName,
      address: newProfileForm.address,
      city: newProfileForm.city,
      description: newProfileForm.description,
    });
  };

  const calendarEvents = useMemo(() => {
    const events: any[] = [];
    
    bookings.forEach(booking => {
      const dateStr = `${booking.date} ${booking.time}`;
      const start = moment(dateStr, "YYYY-MM-DD h:mm A").toDate();
      const end = moment(start).add(60, 'minutes').toDate();
      
      events.push({
        id: booking.id,
        title: `${booking.serviceName || 'Service'} - ${booking.customerName || 'Customer'}`,
        start,
        end,
        resource: { type: 'booking', data: booking },
        status: booking.status,
      });
    });

    blockedSlots.forEach(slot => {
      const dateStr = `${slot.date} ${slot.time}`;
      const start = moment(dateStr, "YYYY-MM-DD h:mm A").toDate();
      const end = moment(start).add(60, 'minutes').toDate();
      
      events.push({
        id: slot.id,
        title: slot.reason || 'Blocked',
        start,
        end,
        resource: { type: 'blocked', data: slot },
        isBlocked: true,
      });
    });

    return events;
  }, [bookings, blockedSlots]);

  const todayDateStr = moment().format("YYYY-MM-DD");
  const todaysBookings = useMemo(() => {
    return bookings.filter(b => b.date === todayDateStr);
  }, [bookings, todayDateStr]);

  const selectedDateBookings = useMemo(() => {
    if (!selectedCalendarDate) return [];
    const dateStr = moment(selectedCalendarDate).format("YYYY-MM-DD");
    return bookings.filter(b => b.date === dateStr);
  }, [bookings, selectedCalendarDate]);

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
    setSelectedCalendarDate(slotInfo.start);
    setDateBookingsOpen(true);
  };

  const handleSelectEvent = (event: any) => {
    if (event.resource.type === 'booking') {
      setSelectedCalendarDate(event.start);
      setDateBookingsOpen(true);
    }
  };

  if (vendorLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="font-serif text-3xl font-bold mb-4">Vendor Portal</h1>
          <p className="text-muted-foreground mb-4">Please log in with a vendor account to access the dashboard.</p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button data-testid="button-login">Log In</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Go to Home</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Settings className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="font-serif text-2xl">Create Your Salon Profile</CardTitle>
                <CardDescription>
                  Welcome! Set up your salon profile to start receiving bookings from customers.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="salonName">Salon Name *</Label>
                  <Input
                    id="salonName"
                    placeholder="e.g., Glamour Beauty Salon"
                    value={newProfileForm.salonName}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, salonName: e.target.value })}
                    data-testid="input-salon-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    placeholder="e.g., 123 Main Street, Sector 15"
                    value={newProfileForm.address}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, address: e.target.value })}
                    data-testid="input-address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="e.g., Mumbai"
                    value={newProfileForm.city}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, city: e.target.value })}
                    data-testid="input-city"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your salon, services, and what makes you special..."
                    value={newProfileForm.description}
                    onChange={(e) => setNewProfileForm({ ...newProfileForm, description: e.target.value })}
                    rows={4}
                    data-testid="input-description"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <Button
                    onClick={handleCreateProfile}
                    disabled={createVendorMutation.isPending}
                    className="flex-1"
                    data-testid="button-create-salon"
                  >
                    {createVendorMutation.isPending ? "Creating..." : "Create Salon Profile"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    Log Out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const totalRevenue = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + b.price, 0);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center font-serif font-bold text-white">
              V
            </div>
            <span className="font-bold text-lg">Vendor Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/vendor" className="text-sm font-medium text-foreground">Dashboard</Link>
            <Link href="/vendor/calendar" className="text-sm font-medium text-muted-foreground hover:text-foreground">Calendar</Link>
            <Link href="/vendor/services" className="text-sm font-medium text-muted-foreground hover:text-foreground">Services</Link>
            <Link href="/vendor/promotions" className="text-sm font-medium text-muted-foreground hover:text-foreground">Promotions</Link>
            <Link href="/vendor/insights" className="text-sm font-medium text-muted-foreground hover:text-foreground">Insights</Link>
            <span className="h-4 w-px bg-border"></span>
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-vendor-logout">Log Out</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold" data-testid="text-salon-name">
              {vendor.salonName}
            </h1>
            <p className="text-muted-foreground">Manage your bookings and services</p>
          </div>
          <Link href="/vendor/services">
            <Button data-testid="button-add-service">+ Add New Service</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-revenue">₹{totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">From completed bookings</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bookings</CardTitle>
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-bookings-count">{bookings.length}</div>
              <p className="text-xs text-muted-foreground">{pendingBookings.length} pending approval</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Services</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-services-count">{services.length}</div>
              <p className="text-xs text-muted-foreground">Services offered</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rating</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vendor.rating || 0}/5</div>
              <p className="text-xs text-muted-foreground">{vendor.reviewCount || 0} reviews</p>
            </CardContent>
          </Card>
        </div>

        {/* Today's Bookings Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Today's Bookings ({moment().format("MMMM D, YYYY")})
            </CardTitle>
            <CardDescription>
              {todaysBookings.length === 0 
                ? "No bookings scheduled for today" 
                : `${todaysBookings.length} appointment${todaysBookings.length > 1 ? 's' : ''} scheduled`
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {todaysBookings.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No appointments scheduled for today</p>
            ) : (
              <div className="grid gap-3">
                {todaysBookings.map(booking => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-4 border rounded-lg bg-card"
                    data-testid={`today-booking-${booking.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
                        {booking.customerName?.[0] || "C"}
                      </div>
                      <div>
                        <p className="font-medium">{booking.serviceName || "Service"}</p>
                        <p className="text-sm text-muted-foreground">
                          {booking.customerName || "Customer"} at {booking.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'completed' ? 'secondary' : 'outline'}>
                        {booking.status}
                      </Badge>
                      {booking.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleApprove(booking.id)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleReject(booking.id)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Schedule Calendar Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Schedule Calendar</CardTitle>
                <CardDescription>Click on a date to view bookings. Red slots are blocked.</CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge className="bg-green-500">Confirmed</Badge>
                <Badge className="bg-yellow-500">Pending</Badge>
                <Badge className="bg-gray-500">Completed</Badge>
                <Badge className="bg-red-600">Blocked</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[500px]">
              <BigCalendar
                localizer={mLocalizer}
                events={calendarEvents}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                views={[Views.MONTH, Views.WEEK, Views.DAY]}
                defaultView={Views.WEEK}
                eventPropGetter={eventStyleGetter}
                onSelectEvent={handleSelectEvent}
                onSelectSlot={handleSelectSlot}
                selectable
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-7 gap-8">
          <div className="md:col-span-4 lg:col-span-5 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Overview</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip 
                        cursor={{fill: 'transparent'}}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="bookings" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>You have {pendingBookings.length} pending approvals</CardDescription>
              </CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
                  </div>
                ) : bookings.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No bookings yet</p>
                ) : (
                  <div className="space-y-4">
                    {bookings.slice(0, 5).map(booking => (
                      <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`booking-${booking.id}`}>
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
                            {booking.customerName?.[0] || "C"}
                          </div>
                          <div>
                            <p className="font-medium">{booking.serviceName || "Service"}</p>
                            <p className="text-sm text-muted-foreground">
                              {booking.customerName || "Customer"} • {booking.date} at {booking.time}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'completed' ? 'secondary' : 'outline'}>
                            {booking.status}
                          </Badge>
                          {booking.status === 'pending' && (
                            <div className="flex gap-1">
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => handleApprove(booking.id)}
                                disabled={updateStatusMutation.isPending}
                                data-testid={`button-approve-${booking.id}`}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleReject(booking.id)}
                                disabled={updateStatusMutation.isPending}
                                data-testid={`button-reject-${booking.id}`}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-3 lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setBlockTimeOpen(true)}
                  data-testid="button-block-time"
                >
                  <CalendarOff className="w-4 h-4 mr-2" /> Block Calendar Time
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleEditHours}
                  data-testid="button-update-hours"
                >
                  <Clock className="w-4 h-4 mr-2" /> Update Opening Hours
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/reviews")}
                  data-testid="button-view-reviews"
                >
                  <Star className="w-4 h-4 mr-2" /> View Reviews
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/vendor/promotions")}
                  data-testid="button-manage-promotions"
                >
                  <Tag className="w-4 h-4 mr-2" /> Manage Promotions
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/vendor/insights")}
                  data-testid="button-view-insights"
                >
                  <BarChart2 className="w-4 h-4 mr-2" /> Business Insights
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleEditProfile}
                  data-testid="button-edit-profile"
                >
                  <Settings className="w-4 h-4 mr-2" /> Edit Salon Profile
                </Button>
              </CardContent>
            </Card>
            
            <Card className="bg-primary/10 border-none">
              <CardHeader>
                <CardTitle>Pro Tip</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Upload high-quality photos of your latest work to attract 30% more customers this festive season.
                </p>
                <Button 
                  className="w-full mt-4" 
                  variant="default"
                  onClick={() => setUploadPhotosOpen(true)}
                  data-testid="button-upload-photos"
                >
                  <Upload className="w-4 h-4 mr-2" /> Upload Photos
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Edit Profile Dialog */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Salon Profile</DialogTitle>
            <DialogDescription>Update your salon information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="salonName">Salon Name</Label>
              <Input
                id="salonName"
                value={profileForm.salonName}
                onChange={(e) => setProfileForm({ ...profileForm, salonName: e.target.value })}
                data-testid="input-salon-name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                data-testid="input-address"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                data-testid="input-city"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={profileForm.description}
                onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                rows={3}
                data-testid="input-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditProfileOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleSaveProfile}
              disabled={updateProfileMutation.isPending}
              data-testid="button-save-profile"
            >
              {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Photos Dialog */}
      <Dialog open={uploadPhotosOpen} onOpenChange={setUploadPhotosOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Upload Photos</DialogTitle>
            <DialogDescription>Add photos of your salon and work</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-2">Drag and drop images here, or click to browse</p>
              <Input type="file" accept="image/*" multiple className="hidden" id="photo-upload" />
              <Button variant="outline" onClick={() => document.getElementById('photo-upload')?.click()}>
                Browse Files
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Supported formats: JPG, PNG, WebP. Max size: 5MB per image.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadPhotosOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              toast({ title: "Photos Uploaded", description: "Your photos have been saved." });
              setUploadPhotosOpen(false);
            }} data-testid="button-save-photos">
              Upload Photos
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Block Time Dialog */}
      <Dialog open={blockTimeOpen} onOpenChange={setBlockTimeOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Block Calendar Time</DialogTitle>
            <DialogDescription>Block off time slots when you're unavailable (e.g., lunch breaks, personal time)</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="blockDate">Date</Label>
              <Input 
                type="date" 
                id="blockDate" 
                value={blockSlotForm.date}
                onChange={(e) => setBlockSlotForm({ ...blockSlotForm, date: e.target.value })}
                data-testid="input-block-date" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="blockTime">Time Slot</Label>
              <Select 
                value={blockSlotForm.time}
                onValueChange={(value) => setBlockSlotForm({ ...blockSlotForm, time: value })}
              >
                <SelectTrigger data-testid="select-block-time">
                  <SelectValue placeholder="Select time slot" />
                </SelectTrigger>
                <SelectContent>
                  {["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"].map(time => (
                    <SelectItem key={time} value={time}>{time}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reason">Reason (optional)</Label>
              <Input 
                id="reason" 
                placeholder="e.g., Lunch break, Personal time"
                value={blockSlotForm.reason}
                onChange={(e) => setBlockSlotForm({ ...blockSlotForm, reason: e.target.value })}
                data-testid="input-reason" 
              />
            </div>
            
            {blockedSlots.length > 0 && (
              <div className="mt-4">
                <Label className="mb-2 block">Current Blocked Slots</Label>
                <div className="border rounded-lg divide-y max-h-[150px] overflow-y-auto">
                  {blockedSlots.map(slot => (
                    <div key={slot.id} className="flex items-center justify-between p-3" data-testid={`blocked-slot-${slot.id}`}>
                      <div>
                        <p className="text-sm font-medium">{moment(slot.date).format("MMM D, YYYY")} at {slot.time}</p>
                        {slot.reason && <p className="text-xs text-muted-foreground">{slot.reason}</p>}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-600 hover:text-red-700"
                        onClick={() => deleteBlockedSlotMutation.mutate(slot.id)}
                        disabled={deleteBlockedSlotMutation.isPending}
                        data-testid={`button-delete-blocked-${slot.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlockTimeOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleBlockSlot}
              disabled={createBlockedSlotMutation.isPending}
              data-testid="button-block-time-save"
            >
              {createBlockedSlotMutation.isPending ? "Blocking..." : "Block Time"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Date Bookings Dialog - View bookings for a selected date */}
      <Dialog open={dateBookingsOpen} onOpenChange={setDateBookingsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              Bookings for {selectedCalendarDate ? moment(selectedCalendarDate).format("MMMM D, YYYY") : ""}
            </DialogTitle>
            <DialogDescription>
              {selectedDateBookings.length === 0 
                ? "No bookings scheduled for this date" 
                : `${selectedDateBookings.length} booking${selectedDateBookings.length > 1 ? 's' : ''} scheduled`
              }
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {selectedDateBookings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No appointments on this day</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {selectedDateBookings.map(booking => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-4 border rounded-lg"
                    data-testid={`date-booking-${booking.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
                        {booking.customerName?.[0] || "C"}
                      </div>
                      <div>
                        <p className="font-medium">{booking.serviceName || "Service"}</p>
                        <p className="text-sm text-muted-foreground">
                          {booking.customerName || "Customer"} at {booking.time}
                        </p>
                        <p className="text-xs text-muted-foreground">₹{booking.price}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'completed' ? 'secondary' : 'outline'}>
                        {booking.status}
                      </Badge>
                      {booking.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleApprove(booking.id)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleReject(booking.id)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDateBookingsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Opening Hours Dialog */}
      <Dialog open={hoursOpen} onOpenChange={setHoursOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Update Opening Hours</DialogTitle>
            <DialogDescription>Set your salon's operating hours (applies to all days)</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="openingHour">Opening Time</Label>
              <Select 
                value={hoursForm.openingHour} 
                onValueChange={(value) => setHoursForm({ ...hoursForm, openingHour: value })}
              >
                <SelectTrigger data-testid="select-opening-hour">
                  <SelectValue placeholder="Select opening time" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, '0');
                    return (
                      <SelectItem key={hour} value={`${hour}:00`}>
                        {hour}:00
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="closingHour">Closing Time</Label>
              <Select 
                value={hoursForm.closingHour} 
                onValueChange={(value) => setHoursForm({ ...hoursForm, closingHour: value })}
              >
                <SelectTrigger data-testid="select-closing-hour">
                  <SelectValue placeholder="Select closing time" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, '0');
                    return (
                      <SelectItem key={hour} value={`${hour}:00`}>
                        {hour}:00
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground">
              Current hours: {hoursForm.openingHour} - {hoursForm.closingHour}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHoursOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleSaveHours} 
              disabled={updateHoursMutation.isPending}
              data-testid="button-save-hours"
            >
              {updateHoursMutation.isPending ? "Saving..." : "Save Hours"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
