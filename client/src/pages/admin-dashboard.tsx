import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MoreHorizontal, Check, X, Shield, Users, Store, IndianRupee, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { BannerManagement } from "@/components/admin/BannerManagement";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi, adminApi, vendorApi, type VendorCommissionStats, type Vendor } from "@/lib/api";

const formatCurrency = (paise: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
};

export default function AdminDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => adminApi.getStats(),
  });

  const { data: vendorCommissions = [] } = useQuery({
    queryKey: ["admin", "vendor-commissions"],
    queryFn: () => adminApi.getVendorCommissions(),
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const handleLogout = async () => {
    try {
      await authApi.logout();
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast({ title: "Logged out successfully" });
      setLocation("/");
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

  return (
    <div className="min-h-screen bg-background">
       <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center font-serif font-bold text-white">
               A
             </div>
             <span className="font-bold text-lg">Admin Console</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Super Admin</span>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-admin-logout">Log Out</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-vendors">{stats?.totalVendors || 0}</div>
              <p className="text-xs text-muted-foreground">{stats?.pendingApprovals || 0} pending bookings</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-users">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">Registered customers</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-revenue">{formatCurrency(stats?.totalRevenue || 0)}</div>
              <p className="text-xs text-muted-foreground">{stats?.completedBookings || 0} completed bookings</p>
            </CardContent>
          </Card>
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Platform Commission</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary" data-testid="text-total-commission">{formatCurrency(stats?.totalCommission || 0)}</div>
              <p className="text-xs text-muted-foreground">15% per transaction</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="vendors">
          <div className="flex justify-between items-center mb-4">
            <TabsList>
              <TabsTrigger value="vendors" data-testid="tab-vendors">Vendor Management</TabsTrigger>
              <TabsTrigger value="commissions" data-testid="tab-commissions">Commission Report</TabsTrigger>
              <TabsTrigger value="banners" data-testid="tab-banners">Banners</TabsTrigger>
            </TabsList>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
            </div>
          </div>

          <TabsContent value="vendors" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Vendors</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Salon Name</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVendors.length > 0 ? (
                      filteredVendors.map((vendor) => (
                        <TableRow key={vendor.id} data-testid={`row-vendor-${vendor.id}`}>
                          <TableCell className="font-medium">{vendor.salonName}</TableCell>
                          <TableCell>{vendor.city}</TableCell>
                          <TableCell>
                            <Badge variant={vendor.isFeatured ? "default" : "secondary"}>
                              {vendor.isFeatured ? "Featured" : "Active"}
                            </Badge>
                          </TableCell>
                          <TableCell>{vendor.rating?.toFixed(1) || "-"}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                               <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open menu</span>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  className="h-8 w-8 p-0 bg-green-100 text-green-700 hover:bg-green-200 hover:text-green-800"
                                  onClick={() => handleAction(vendor.salonName, "approved")}
                                  data-testid={`button-approve-${vendor.id}`}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive" 
                                  className="h-8 w-8 p-0"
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
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No vendors found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="commissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Commission Report by Vendor (15% per transaction)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Salon Name</TableHead>
                      <TableHead className="text-right">Total Bookings</TableHead>
                      <TableHead className="text-right">Completed</TableHead>
                      <TableHead className="text-right">Total Revenue</TableHead>
                      <TableHead className="text-right">Commission (15%)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCommissions.length > 0 ? (
                      filteredCommissions.map((vc) => (
                        <TableRow key={vc.vendorId} data-testid={`row-commission-${vc.vendorId}`}>
                          <TableCell className="font-medium">{vc.salonName}</TableCell>
                          <TableCell className="text-right">{vc.totalBookings}</TableCell>
                          <TableCell className="text-right">{vc.completedBookings}</TableCell>
                          <TableCell className="text-right">{formatCurrency(vc.totalRevenue)}</TableCell>
                          <TableCell className="text-right font-semibold text-primary">
                            {formatCurrency(vc.totalCommission)}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No commission data available
                        </TableCell>
                      </TableRow>
                    )}
                    {filteredCommissions.length > 0 && (
                      <TableRow className="bg-muted/50 font-bold">
                        <TableCell>Total</TableCell>
                        <TableCell className="text-right">
                          {filteredCommissions.reduce((sum, vc) => sum + vc.totalBookings, 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          {filteredCommissions.reduce((sum, vc) => sum + vc.completedBookings, 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(filteredCommissions.reduce((sum, vc) => sum + vc.totalRevenue, 0))}
                        </TableCell>
                        <TableCell className="text-right text-primary">
                          {formatCurrency(filteredCommissions.reduce((sum, vc) => sum + vc.totalCommission, 0))}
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
