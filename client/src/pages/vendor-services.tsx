import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { mockVendors } from "@/lib/mockData";
import { Plus, Pencil, Trash2, Clock } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function VendorServices() {
  const vendor = mockVendors[0]; // Mock current vendor
  const [services, setServices] = useState(vendor.services);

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
            <Link href="/vendor/services" className="text-sm font-medium text-foreground">Services</Link>
            <span className="h-4 w-px bg-border"></span>
            <span className="text-sm text-muted-foreground">{vendor.salonName}</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold">Service Management</h1>
            <p className="text-muted-foreground">Add and edit the services you offer.</p>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Add New Service</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Service</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input id="name" placeholder="e.g. Gold Facial" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">Category</Label>
                  <Select>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hair">Hair</SelectItem>
                      <SelectItem value="skin">Skincare</SelectItem>
                      <SelectItem value="makeup">Makeup</SelectItem>
                      <SelectItem value="massage">Massage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right">Price (₹)</Label>
                  <Input id="price" type="number" placeholder="1000" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="duration" className="text-right">Duration</Label>
                  <div className="col-span-3 flex items-center gap-2">
                    <Input id="duration" type="number" placeholder="60" />
                    <span className="text-sm text-muted-foreground">mins</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="desc" className="text-right">Description</Label>
                  <Textarea id="desc" placeholder="Service details..." className="col-span-3" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Service</Button>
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
             <Table>
               <TableHeader>
                 <TableRow>
                   <TableHead>Service Name</TableHead>
                   <TableHead>Category</TableHead>
                   <TableHead>Duration</TableHead>
                   <TableHead>Price</TableHead>
                   <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {services.map((service) => (
                   <TableRow key={service.id}>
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
                       <div className="flex items-center text-muted-foreground">
                         <Clock className="w-3 h-3 mr-1" /> {service.duration} min
                       </div>
                     </TableCell>
                     <TableCell className="font-bold">₹{service.price}</TableCell>
                     <TableCell className="text-right">
                       <div className="flex justify-end gap-2">
                         <Button variant="ghost" size="icon" className="h-8 w-8">
                           <Pencil className="w-4 h-4" />
                         </Button>
                         <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10">
                           <Trash2 className="w-4 h-4" />
                         </Button>
                       </div>
                     </TableCell>
                   </TableRow>
                 ))}
               </TableBody>
             </Table>
           </CardContent>
        </Card>
      </main>
    </div>
  );
}
