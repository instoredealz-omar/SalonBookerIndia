import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MoreHorizontal, Check, X, Shield, Users, Store, IndianRupee, TrendingUp, TrendingDown, Calendar, BarChart3, PieChart, Activity, ArrowUpRight, ArrowDownRight, Star, Sparkles, Crown, Bell } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { BannerManagement } from "@/components/admin/BannerManagement";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { adminApi, vendorApi, featuredPlacementApi, type VendorCommissionStats, type Vendor, type AdminAnalytics, type FeaturedPlacement } from "@/lib/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar, Legend, LineChart, Line } from "recharts";
import { useAuth } from "@/lib/AuthContext";

const formatCurrency = (paise: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
};

const CHART_COLORS = {
  primary: "#6366f1",
  secondary: "#8b5cf6",
  accent: "#ec4899",
  success: "#10b981",
  warning: "#f59e0b",
  info: "#06b6d4",
  muted: "#94a3b8",
};

const PIE_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#06b6d4"];

export default function AdminDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => adminApi.getStats(),
  });

  const { data: analytics } = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () => adminApi.getAnalytics(),
  });

  const { data: vendorCommissions = [] } = useQuery({
    queryKey: ["admin", "vendor-commissions"],
    queryFn: () => adminApi.getVendorCommissions(),
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const { data: featuredPlacements = [] } = useQuery({
    queryKey: ["featured-placements"],
    queryFn: () => featuredPlacementApi.getActive(),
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

  const handleAction = (vendorName: string, action: "approved" | "blocked") => {
    toast({
      title: `Vendor ${action}`,
      description: `${vendorName} has been ${action}.`,
      variant: action === "blocked" ? "destructive" : "default",
    });
  };

  const filteredVendors = vendors.filter(v => 
    v.salonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCommissions = vendorCommissions.filter(vc =>
    vc.salonName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTrendData = (trends: AdminAnalytics["bookingTrends"] = []) => {
    return trends.slice(-14).map(t => ({
      date: new Date(t.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      bookings: t.bookings,
      revenue: t.revenue / 100,
    }));
  };

  const formatMonthlyData = (data: AdminAnalytics["revenueByMonth"] = []) => {
    return data.map(m => ({
      month: new Date(m.month + "-01").toLocaleDateString("en-IN", { month: "short" }),
      revenue: m.revenue / 100,
      commission: m.commission / 100,
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <header className="border-b bg-white/80 backdrop-blur-lg sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center font-serif font-bold text-white shadow-lg shadow-indigo-500/25">
              A
            </div>
            <div>
              <span className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Admin Console</span>
              <p className="text-xs text-muted-foreground">Beauty Platform Management</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full">
              <Shield className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-medium text-indigo-700">Super Admin</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-admin-logout" className="hover:bg-red-50 hover:text-red-600 hover:border-red-200">
              Log Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-0 shadow-xl shadow-indigo-500/25 hover:shadow-2xl hover:shadow-indigo-500/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-indigo-100">Total Vendors</CardTitle>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Store className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-vendors">{stats?.totalVendors || 0}</div>
              <p className="text-xs text-indigo-200 mt-1 flex items-center gap-1">
                <Activity className="w-3 h-3" />
                {stats?.pendingApprovals || 0} pending bookings
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl shadow-purple-500/25 hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-100">Total Users</CardTitle>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-users">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-purple-200 mt-1">Registered customers</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-xl shadow-emerald-500/25 hover:shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-emerald-100">Total Revenue</CardTitle>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <IndianRupee className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-revenue">{formatCurrency(stats?.totalRevenue || 0)}</div>
              <p className="text-xs text-emerald-200 mt-1">{stats?.completedBookings || 0} completed bookings</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500 to-orange-500 text-white border-0 shadow-xl shadow-amber-500/25 hover:shadow-2xl hover:shadow-amber-500/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-amber-100">Platform Commission</CardTitle>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-commission">{formatCurrency(stats?.totalCommission || 0)}</div>
              <p className="text-xs text-amber-200 mt-1">15% per transaction</p>
            </CardContent>
          </Card>
        </div>

        {analytics?.growthMetrics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Weekly Bookings</p>
                    <p className="text-2xl font-bold text-slate-800">{analytics.growthMetrics.weeklyBookings}</p>
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-medium ${analytics.growthMetrics.weeklyGrowth >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {analytics.growthMetrics.weeklyGrowth >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {Math.abs(analytics.growthMetrics.weeklyGrowth)}%
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Weekly Revenue</p>
                    <p className="text-2xl font-bold text-slate-800">{formatCurrency(analytics.growthMetrics.weeklyRevenue)}</p>
                  </div>
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <IndianRupee className="w-5 h-5 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Growth</p>
                    <p className="text-2xl font-bold text-slate-800">{analytics.growthMetrics.monthlyGrowth}%</p>
                  </div>
                  <div className={`w-10 h-10 ${analytics.growthMetrics.monthlyGrowth >= 0 ? 'bg-emerald-100' : 'bg-red-100'} rounded-lg flex items-center justify-center`}>
                    {analytics.growthMetrics.monthlyGrowth >= 0 ? (
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Vendors</p>
                    <p className="text-2xl font-bold text-slate-800">{vendors.filter(v => v.isFeatured).length}</p>
                  </div>
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Store className="w-5 h-5 text-indigo-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="analytics" className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <TabsList className="bg-white shadow-lg p-1 rounded-xl">
              <TabsTrigger value="analytics" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg" data-testid="tab-analytics">
                <BarChart3 className="w-4 h-4 mr-2" /> Analytics
              </TabsTrigger>
              <TabsTrigger value="vendors" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg" data-testid="tab-vendors">
                <Store className="w-4 h-4 mr-2" /> Vendors
              </TabsTrigger>
              <TabsTrigger value="featured" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg" data-testid="tab-featured">
                <Sparkles className="w-4 h-4 mr-2" /> Featured
              </TabsTrigger>
              <TabsTrigger value="commissions" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg" data-testid="tab-commissions">
                <IndianRupee className="w-4 h-4 mr-2" /> Commissions
              </TabsTrigger>
              <TabsTrigger value="banners" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg" data-testid="tab-banners">
                Banners
              </TabsTrigger>
            </TabsList>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-9 bg-white shadow-sm border-0" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
            </div>
          </div>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <Activity className="w-5 h-5 text-indigo-500" />
                    Booking Trends (Last 14 Days)
                  </CardTitle>
                  <CardDescription>Daily booking and revenue overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={formatTrendData(analytics?.bookingTrends)}>
                        <defs>
                          <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={CHART_COLORS.success} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={CHART_COLORS.success} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                        <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.2)' }}
                          labelStyle={{ fontWeight: 'bold', marginBottom: '8px' }}
                        />
                        <Area type="monotone" dataKey="bookings" stroke={CHART_COLORS.primary} fillOpacity={1} fill="url(#colorBookings)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <IndianRupee className="w-5 h-5 text-emerald-500" />
                    Revenue & Commission (Monthly)
                  </CardTitle>
                  <CardDescription>Platform earnings breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={formatMonthlyData(analytics?.revenueByMonth)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                        <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.2)' }}
                          formatter={(value: number) => [`₹${value.toLocaleString()}`, '']}
                        />
                        <Legend />
                        <Bar dataKey="revenue" name="Revenue" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="commission" name="Commission" fill={CHART_COLORS.success} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-white border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <PieChart className="w-5 h-5 text-purple-500" />
                    Category Distribution
                  </CardTitle>
                  <CardDescription>Bookings by service category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={analytics?.categoryDistribution || []}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="count"
                          nameKey="category"
                          label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {(analytics?.categoryDistribution || []).map((_, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.2)' }}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <Calendar className="w-5 h-5 text-amber-500" />
                    Booking Status
                  </CardTitle>
                  <CardDescription>Current status breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 mt-4">
                    {(analytics?.statusBreakdown || []).map((item, index) => {
                      const total = analytics?.statusBreakdown?.reduce((sum, i) => sum + i.count, 0) || 1;
                      const percent = Math.round((item.count / total) * 100);
                      const colorMap: Record<string, string> = {
                        pending: 'bg-amber-500',
                        confirmed: 'bg-blue-500',
                        completed: 'bg-emerald-500',
                        rejected: 'bg-red-500',
                      };
                      return (
                        <div key={item.status} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize font-medium text-slate-700">{item.status}</span>
                            <span className="text-muted-foreground">{item.count} ({percent}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2.5">
                            <div className={`h-2.5 rounded-full ${colorMap[item.status] || 'bg-slate-400'}`} style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Top Performing Vendors
                  </CardTitle>
                  <CardDescription>By revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 mt-2">
                    {(analytics?.topVendors || []).slice(0, 5).map((vendor, index) => (
                      <div key={vendor.name} className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm ${
                          index === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-500' :
                          index === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400' :
                          index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' :
                          'bg-slate-200 text-slate-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-700 truncate">{vendor.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{vendor.bookings} bookings</span>
                            <span className="flex items-center gap-0.5">
                              <Star className="w-3 h-3 text-amber-400 fill-current" />
                              {vendor.rating}
                            </span>
                          </div>
                        </div>
                        <p className="font-bold text-emerald-600">{formatCurrency(vendor.revenue)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Store className="w-5 h-5 text-indigo-500" />
                  City Performance
                </CardTitle>
                <CardDescription>Vendor distribution and revenue by city</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics?.cityPerformance || []} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                      <YAxis dataKey="city" type="category" tick={{ fontSize: 12 }} stroke="#94a3b8" width={100} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.2)' }}
                        formatter={(value: number, name: string) => [name === 'revenue' ? `₹${(value / 100).toLocaleString()}` : value, name]}
                      />
                      <Legend />
                      <Bar dataKey="vendors" name="Vendors" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
                      <Bar dataKey="bookings" name="Bookings" fill={CHART_COLORS.secondary} radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vendors" className="space-y-4">
            <Card className="bg-white border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-slate-800">All Vendors</CardTitle>
                <CardDescription>Manage and monitor all registered vendors</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold">Salon Name</TableHead>
                      <TableHead className="font-semibold">City</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Rating</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVendors.length > 0 ? (
                      filteredVendors.map((vendor) => (
                        <TableRow key={vendor.id} data-testid={`row-vendor-${vendor.id}`} className="hover:bg-indigo-50/50">
                          <TableCell className="font-medium">{vendor.salonName}</TableCell>
                          <TableCell>{vendor.city}</TableCell>
                          <TableCell>
                            <Badge className={vendor.isFeatured ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-0" : "bg-slate-100 text-slate-600 border-0"}>
                              {vendor.isFeatured ? "Featured" : "Active"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-amber-400 fill-current" />
                              {vendor.rating?.toFixed(1) || "-"}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-100">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                className="h-8 w-8 p-0 bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                onClick={() => handleAction(vendor.salonName, "approved")}
                                data-testid={`button-approve-${vendor.id}`}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                className="h-8 w-8 p-0 bg-red-100 text-red-600 hover:bg-red-200"
                                onClick={() => handleAction(vendor.salonName, "blocked")}
                                data-testid={`button-block-${vendor.id}`}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                          No vendors found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="featured" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="bg-gradient-to-br from-amber-500 to-orange-500 text-white border-0 shadow-xl">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-100">Active Featured</p>
                      <p className="text-2xl font-bold">{featuredPlacements.filter(p => p.status === "active").length}</p>
                    </div>
                    <Sparkles className="w-8 h-8 text-amber-200" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white border-0 shadow-xl">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-100">Scheduled</p>
                      <p className="text-2xl font-bold">{featuredPlacements.filter(p => p.status === "scheduled").length}</p>
                    </div>
                    <Calendar className="w-8 h-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-0 shadow-xl">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-emerald-100">Featured Revenue</p>
                      <p className="text-2xl font-bold">{formatCurrency(featuredPlacements.reduce((sum, p) => sum + (p.price || 0), 0))}</p>
                    </div>
                    <IndianRupee className="w-8 h-8 text-emerald-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  Featured Placements
                </CardTitle>
                <CardDescription>Vendors with active featured slots for premium visibility</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold">Vendor</TableHead>
                      <TableHead className="font-semibold">Slot Type</TableHead>
                      <TableHead className="font-semibold">Period</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="text-right font-semibold">Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {featuredPlacements.length > 0 ? (
                      featuredPlacements.map((placement) => (
                        <TableRow key={placement.id} data-testid={`row-featured-${placement.id}`} className="hover:bg-amber-50/50">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-400 rounded-lg flex items-center justify-center">
                                <Store className="w-4 h-4 text-white" />
                              </div>
                              {placement.vendor?.salonName || "Unknown Vendor"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                              {placement.slotType.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(placement.startDate).toLocaleDateString()} - {new Date(placement.endDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge className={
                              placement.status === "active" ? "bg-emerald-100 text-emerald-700 border-0" :
                              placement.status === "scheduled" ? "bg-blue-100 text-blue-700 border-0" :
                              "bg-slate-100 text-slate-600 border-0"
                            }>
                              {placement.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-bold text-emerald-600">
                            {formatCurrency(placement.price || 0)}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                          <div className="flex flex-col items-center gap-2">
                            <Sparkles className="w-8 h-8 text-slate-300" />
                            <p>No featured placements active</p>
                            <p className="text-sm">Vendors can purchase featured slots to increase visibility</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="commissions" className="space-y-4">
            <Card className="bg-white border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  Commission Report by Vendor
                </CardTitle>
                <CardDescription>15% platform fee per completed transaction</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold">Salon Name</TableHead>
                      <TableHead className="text-right font-semibold">Total Bookings</TableHead>
                      <TableHead className="text-right font-semibold">Completed</TableHead>
                      <TableHead className="text-right font-semibold">Total Revenue</TableHead>
                      <TableHead className="text-right font-semibold">Commission (15%)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCommissions.length > 0 ? (
                      filteredCommissions.map((vc) => (
                        <TableRow key={vc.vendorId} data-testid={`row-commission-${vc.vendorId}`} className="hover:bg-indigo-50/50">
                          <TableCell className="font-medium">{vc.salonName}</TableCell>
                          <TableCell className="text-right">{vc.totalBookings}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                              {vc.completedBookings}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">{formatCurrency(vc.totalRevenue)}</TableCell>
                          <TableCell className="text-right">
                            <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                              {formatCurrency(vc.totalCommission)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                          No commission data available
                        </TableCell>
                      </TableRow>
                    )}
                    {filteredCommissions.length > 0 && (
                      <TableRow className="bg-gradient-to-r from-indigo-50 to-purple-50 font-bold">
                        <TableCell className="text-indigo-700">Total</TableCell>
                        <TableCell className="text-right text-indigo-700">
                          {filteredCommissions.reduce((sum, vc) => sum + vc.totalBookings, 0)}
                        </TableCell>
                        <TableCell className="text-right text-indigo-700">
                          {filteredCommissions.reduce((sum, vc) => sum + vc.completedBookings, 0)}
                        </TableCell>
                        <TableCell className="text-right text-indigo-700">
                          {formatCurrency(filteredCommissions.reduce((sum, vc) => sum + vc.totalRevenue, 0))}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-3 py-1.5 rounded-lg">
                            {formatCurrency(filteredCommissions.reduce((sum, vc) => sum + vc.totalCommission, 0))}
                          </span>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="banners">
            <BannerManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
