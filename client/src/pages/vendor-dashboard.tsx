import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, Users, Clock, CheckCircle, XCircle } from "lucide-react";
import { mockBookings, mockVendors } from "@/lib/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', bookings: 4 },
  { name: 'Tue', bookings: 7 },
  { name: 'Wed', bookings: 5 },
  { name: 'Thu', bookings: 12 },
  { name: 'Fri', bookings: 18 },
  { name: 'Sat', bookings: 24 },
  { name: 'Sun', bookings: 20 },
];

export default function VendorDashboard() {
  // Mock vendor view (using the first vendor)
  const vendor = mockVendors[0];
  const bookings = mockBookings; // In a real app, filter by vendor ID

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
            <Link href="/vendor/services" className="text-sm font-medium text-muted-foreground hover:text-foreground">Services</Link>
            <span className="h-4 w-px bg-border"></span>
            <span className="text-sm text-muted-foreground">Welcome, {vendor.name}</span>
            <Button variant="outline" size="sm">Log Out</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold">{vendor.salonName}</h1>
            <p className="text-muted-foreground">Manage your bookings and services</p>
          </div>
          <Link href="/vendor/services">
            <Button>+ Add New Service</Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹45,231.89</div>
              <p className="text-xs text-muted-foreground">+20.1% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+235</div>
              <p className="text-xs text-muted-foreground">+180.1% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Services</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">2 currently unavailable</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Now</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+573</div>
              <p className="text-xs text-muted-foreground">+201 since last hour</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-7 gap-8">
          {/* Main Content Area */}
          <div className="md:col-span-4 lg:col-span-5 space-y-8">
             <Card>
               <CardHeader>
                 <CardTitle>Weekly Overview</CardTitle>
               </CardHeader>
               <CardContent className="pl-2">
                 <div className="h-[300px] w-full">
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={data}>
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
                 <CardDescription>You have 3 pending approvals</CardDescription>
               </CardHeader>
               <CardContent>
                 <div className="space-y-4">
                   {bookings.map(booking => (
                     <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                       <div className="flex items-center gap-4">
                         <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
                           {booking.customerName?.[0]}
                         </div>
                         <div>
                           <p className="font-medium">{booking.serviceName}</p>
                           <p className="text-sm text-muted-foreground">{booking.customerName} • {booking.date} at {booking.time}</p>
                         </div>
                       </div>
                       <div className="flex items-center gap-2">
                         <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'completed' ? 'secondary' : 'outline'}>
                           {booking.status}
                         </Badge>
                         {booking.status === 'pending' && (
                           <div className="flex gap-1">
                             <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50">
                               <CheckCircle className="w-4 h-4" />
                             </Button>
                             <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50">
                               <XCircle className="w-4 h-4" />
                             </Button>
                           </div>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </CardContent>
             </Card>
          </div>

          {/* Sidebar: Quick Actions */}
          <div className="md:col-span-3 lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">Block Calendar Time</Button>
                <Button variant="outline" className="w-full justify-start">Update Opening Hours</Button>
                <Button variant="outline" className="w-full justify-start">View Reviews</Button>
                <Button variant="outline" className="w-full justify-start">Edit Salon Profile</Button>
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
                <Button className="w-full mt-4" variant="default">Upload Photos</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
