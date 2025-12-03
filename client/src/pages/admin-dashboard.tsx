import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mockVendors, Vendor } from "@/lib/mockData";
import { Search, MoreHorizontal, Check, X, Shield, Users, Store, Image } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { BannerManagement } from "@/components/admin/BannerManagement";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api";

export default function AdminDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [vendors, setVendors] = useState<Vendor[]>(mockVendors);
  const [searchTerm, setSearchTerm] = useState("");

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">142</div>
              <p className="text-xs text-muted-foreground">12 pending approval</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8,234</div>
              <p className="text-xs text-muted-foreground">+145 this week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹1.2M</div>
              <p className="text-xs text-muted-foreground">Commission (15%)</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="vendors">
          <div className="flex justify-between items-center mb-4">
            <TabsList>
              <TabsTrigger value="vendors">Vendor Management</TabsTrigger>
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="banners">Banners</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            {/* Only show search on vendor/user tabs */}
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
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
                      <TableHead>Owner</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vendors.map((vendor) => (
                      <TableRow key={vendor.id}>
                        <TableCell className="font-medium">{vendor.salonName}</TableCell>
                        <TableCell>{vendor.name}</TableCell>
                        <TableCell>{vendor.city}</TableCell>
                        <TableCell>
                          <Badge variant={vendor.isFeatured ? "default" : "secondary"}>
                            {vendor.isFeatured ? "Featured" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell>{vendor.rating}</TableCell>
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
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive" 
                                className="h-8 w-8 p-0"
                                onClick={() => handleAction(vendor.salonName, "blocked")}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {/* Add some mock pending vendors */}
                    <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Radiant Glow Clinic</TableCell>
                        <TableCell className="text-muted-foreground">Dr. Sneha</TableCell>
                        <TableCell className="text-muted-foreground">Mumbai</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-orange-500 border-orange-200 bg-orange-50">
                            Pending
                          </Badge>
                        </TableCell>
                        <TableCell>-</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                              <Button 
                                size="sm" 
                                className="h-8 w-8 p-0 bg-green-100 text-green-700 hover:bg-green-200 hover:text-green-800"
                                onClick={() => handleAction("Radiant Glow Clinic", "approved")}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive" 
                                className="h-8 w-8 p-0"
                                onClick={() => handleAction("Radiant Glow Clinic", "blocked")}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="users">
            <div className="h-64 flex items-center justify-center border rounded-lg bg-muted/10">
              <p className="text-muted-foreground">User management module placeholder</p>
            </div>
          </TabsContent>

          <TabsContent value="banners">
            <BannerManagement />
          </TabsContent>

          <TabsContent value="reports">
            <div className="h-64 flex items-center justify-center border rounded-lg bg-muted/10">
              <p className="text-muted-foreground">Reports module placeholder</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
