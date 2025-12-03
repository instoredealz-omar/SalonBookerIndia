import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, Image as ImageIcon, ExternalLink, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { mockBanners, Banner } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import placeholderBanner from "@assets/generated_images/luxurious_beauty_salon_promotional_banner_with_gold_accents.png";

export function BannerManagement() {
  const { toast } = useToast();
  const [banners, setBanners] = useState<Banner[]>(mockBanners);

  const handleToggleActive = (id: string) => {
    setBanners(banners.map(b => b.id === id ? { ...b, isActive: !b.isActive } : b));
    toast({
      title: "Status Updated",
      description: "Banner visibility has been updated.",
    });
  };

  const handleDelete = (id: string) => {
    setBanners(banners.filter(b => b.id !== id));
    toast({
      title: "Banner Deleted",
      description: "The banner has been removed from the platform.",
      variant: "destructive",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-serif font-bold">Promotional Banners</h2>
          <p className="text-muted-foreground">Manage homepage banners and featured campaigns.</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Add New Banner</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Campaign</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">Title</Label>
                <Input id="title" placeholder="e.g. Summer Sale" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="image" className="text-right">Image</Label>
                <div className="col-span-3">
                  <Input id="image" type="file" className="cursor-pointer" />
                  <p className="text-xs text-muted-foreground mt-1">Recommended size: 1200x400px</p>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="redirect" className="text-right">Link To</Label>
                <Select>
                   <SelectTrigger className="col-span-3">
                     <SelectValue placeholder="Select destination" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="vendor">Specific Salon</SelectItem>
                     <SelectItem value="category">Service Category</SelectItem>
                     <SelectItem value="custom">Custom URL</SelectItem>
                   </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="link" className="text-right">URL/ID</Label>
                <Input id="link" placeholder="/salon/v1" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Publish Banner</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {banners.map((banner) => (
          <Card key={banner.id} className="overflow-hidden group">
            <div className="relative h-40 bg-muted">
              <img 
                src={banner.imageUrl.startsWith('/') ? banner.imageUrl : placeholderBanner} 
                alt={banner.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.src = placeholderBanner;
                }}
              />
              <div className="absolute top-2 right-2">
                <Badge variant={banner.isActive ? "default" : "secondary"} className="shadow-sm">
                  {banner.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg">{banner.title}</h3>
                <div className="flex items-center gap-2">
                   <Switch 
                      checked={banner.isActive} 
                      onCheckedChange={() => handleToggleActive(banner.id)} 
                   />
                </div>
              </div>
              <div className="flex items-center text-sm text-muted-foreground mb-4">
                <ExternalLink className="w-3 h-3 mr-1" /> 
                <span className="truncate max-w-[200px]">{banner.link}</span>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">Edit</Button>
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(banner.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {/* Placeholder for uploading new banner visually */}
        <div className="border-2 border-dashed rounded-xl h-full min-h-[250px] flex flex-col items-center justify-center text-muted-foreground hover:bg-secondary/20 transition-colors cursor-pointer">
           <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
           <p className="font-medium">Upload New Banner</p>
           <p className="text-xs opacity-70">Drag & drop or click to browse</p>
        </div>
      </div>
    </div>
  );
}
