import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, Clock, Percent } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorApi, serviceApi, type Service } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/AuthContext";

export default function VendorServices() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [editService, setEditService] = useState<Service | null>(null);

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: "Logged out successfully" });
      setLocation("/login");
    } catch (error) {
      toast({ title: "Failed to log out", variant: "destructive" });
    }
  };
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    category: "",
    serviceType: "instore" as "home" | "instore" | "both",
    discount: "",
  });

  const { data: vendor, isLoading: vendorLoading } = useQuery({
    queryKey: ["vendor", "current", user?.id],
    queryFn: () => user ? vendorApi.getByUserId(user.id) : Promise.resolve(undefined),
    enabled: !!user?.id,
  });

  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["services", vendor?.id],
    queryFn: () => serviceApi.getByVendorId(vendor!.id),
    enabled: !!vendor?.id,
  });

  const createMutation = useMutation({
    mutationFn: (data: { vendorId: string; name: string; description: string; price: number; duration: number; category: string }) =>
      serviceApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setOpen(false);
      resetForm();
      toast({ title: "Service Created", description: "Your new service has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create service.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Service> }) =>
      serviceApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setOpen(false);
      setEditService(null);
      resetForm();
      toast({ title: "Service Updated", description: "Your service has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update service.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => serviceApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast({ title: "Service Deleted", description: "The service has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete service.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({ name: "", description: "", price: "", duration: "", category: "", serviceType: "instore", discount: "" });
  };

  const handleOpenEdit = (service: Service) => {
    setEditService(service);
    setFormData({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      category: service.category,
      serviceType: service.serviceType || "instore",
      discount: service.discount?.toString() || "",
    });
    setOpen(true);
  };

  const handleSubmit = () => {
    if (!vendor) return;
    
    const data = {
      vendorId: vendor.id,
      name: formData.name,
      description: formData.description,
      price: parseInt(formData.price),
      duration: parseInt(formData.duration),
      category: formData.category,
      serviceType: formData.serviceType,
      discount: formData.discount ? parseInt(formData.discount) : null,
    };

    if (editService) {
      updateMutation.mutate({ id: editService.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (vendorLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="font-serif text-3xl font-bold mb-4">Vendor Portal</h1>
          <p className="text-muted-foreground mb-4">Please log in with a vendor account to manage services.</p>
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
            <Link href="/vendor" className="text-sm font-medium text-muted-foreground hover:text-foreground">Dashboard</Link>
            <Link href="/vendor/calendar" className="text-sm font-medium text-muted-foreground hover:text-foreground">Calendar</Link>
            <Link href="/vendor/services" className="text-sm font-medium text-foreground">Services</Link>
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
            <h1 className="font-serif text-3xl font-bold">Service Management</h1>
            <p className="text-muted-foreground">Add and edit the services you offer.</p>
          </div>
          
          <Dialog open={open} onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) {
              setEditService(null);
              resetForm();
            }
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-service"><Plus className="w-4 h-4 mr-2" /> Add New Service</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editService ? "Edit Service" : "Add New Service"}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Gold Facial" 
                    className="col-span-3"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    data-testid="input-service-name"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger className="col-span-3" data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      <SelectItem value="Haircut">Haircut</SelectItem>
                      <SelectItem value="Hair Coloring">Hair Coloring</SelectItem>
                      <SelectItem value="Hair Spa">Hair Spa</SelectItem>
                      <SelectItem value="Hair Straightening">Hair Straightening</SelectItem>
                      <SelectItem value="Hair Rebonding">Hair Rebonding</SelectItem>
                      <SelectItem value="Keratin Treatment">Keratin Treatment</SelectItem>
                      <SelectItem value="Facial">Facial</SelectItem>
                      <SelectItem value="Cleanup">Cleanup</SelectItem>
                      <SelectItem value="Manicure">Manicure</SelectItem>
                      <SelectItem value="Pedicure">Pedicure</SelectItem>
                      <SelectItem value="Nail Art">Nail Art</SelectItem>
                      <SelectItem value="Waxing">Waxing</SelectItem>
                      <SelectItem value="Threading">Threading</SelectItem>
                      <SelectItem value="Bleaching">Bleaching</SelectItem>
                      <SelectItem value="Body Massage">Body Massage</SelectItem>
                      <SelectItem value="Head Massage">Head Massage</SelectItem>
                      <SelectItem value="Spa Treatment">Spa Treatment</SelectItem>
                      <SelectItem value="Body Polishing">Body Polishing</SelectItem>
                      <SelectItem value="Bridal Makeup">Bridal Makeup</SelectItem>
                      <SelectItem value="Party Makeup">Party Makeup</SelectItem>
                      <SelectItem value="Mehendi">Mehendi</SelectItem>
                      <SelectItem value="Skin Treatment">Skin Treatment</SelectItem>
                      <SelectItem value="Anti-Aging Treatment">Anti-Aging Treatment</SelectItem>
                      <SelectItem value="De-Tan Treatment">De-Tan Treatment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right">Price (₹)</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    placeholder="1000" 
                    className="col-span-3"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    data-testid="input-price"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="discount" className="text-right">Discount %</Label>
                  <div className="col-span-3 flex items-center gap-2">
                    <Input 
                      id="discount" 
                      type="number" 
                      placeholder="0"
                      min="0"
                      max="100"
                      className="flex-1"
                      value={formData.discount}
                      onChange={(e) => {
                        const value = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                        setFormData({ ...formData, discount: value ? value.toString() : "" });
                      }}
                      data-testid="input-discount"
                    />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">(optional)</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="duration" className="text-right">Duration</Label>
                  <div className="col-span-3 flex items-center gap-2">
                    <Input 
                      id="duration" 
                      type="number" 
                      placeholder="60"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      data-testid="input-duration"
                    />
                    <span className="text-sm text-muted-foreground">mins</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="desc" className="text-right">Description</Label>
                  <Textarea 
                    id="desc" 
                    placeholder="Service details..." 
                    className="col-span-3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    data-testid="input-description"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="serviceType" className="text-right">Service Location</Label>
                  <Select value={formData.serviceType} onValueChange={(value: "home" | "instore" | "both") => setFormData({ ...formData, serviceType: value })}>
                    <SelectTrigger className="col-span-3" data-testid="select-service-type">
                      <SelectValue placeholder="Select service location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instore">In-Store Only</SelectItem>
                      <SelectItem value="home">Home Service Only</SelectItem>
                      <SelectItem value="both">Both (Home & In-Store)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  onClick={handleSubmit}
                  disabled={createMutation.isPending || updateMutation.isPending || !formData.name || !formData.price || !formData.duration || !formData.category}
                  data-testid="button-save-service"
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save Service"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Active Services</CardTitle>
            <CardDescription>Manage pricing and duration for your listed services</CardDescription>
          </CardHeader>
          <CardContent>
            {servicesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
              </div>
            ) : services.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No services yet. Add your first service to get started!</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id} data-testid={`service-row-${service.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{service.name}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">{service.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="capitalize px-2 py-1 bg-secondary rounded-md text-xs font-medium">
                          {service.category}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`capitalize px-2 py-1 rounded-md text-xs font-medium ${
                          service.serviceType === 'home' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                          service.serviceType === 'both' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
                          'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                        }`}>
                          {service.serviceType === 'home' ? 'Home' : service.serviceType === 'both' ? 'Both' : 'In-Store'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="w-3 h-3 mr-1" /> {service.duration} min
                        </div>
                      </TableCell>
                      <TableCell className="font-bold">
                        <div className="flex flex-col">
                          {service.discount && service.discount > 0 ? (
                            <>
                              <span className="line-through text-muted-foreground text-sm">₹{service.price}</span>
                              <span className="text-green-600 dark:text-green-400">₹{Math.round(service.price * (1 - service.discount / 100))}</span>
                            </>
                          ) : (
                            <span>₹{service.price}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {service.discount && service.discount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-medium">
                            <Percent className="w-3 h-3" />
                            {service.discount}% off
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleOpenEdit(service)}
                            data-testid={`button-edit-${service.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                            onClick={() => deleteMutation.mutate(service.id)}
                            disabled={deleteMutation.isPending}
                            data-testid={`button-delete-${service.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
