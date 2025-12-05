import { Link } from "wouter";
import { Star, MapPin } from "lucide-react";
import { type Vendor } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SalonCardProps {
  vendor: Vendor;
  isNew?: boolean;
}

export function SalonCard({ vendor, isNew }: SalonCardProps) {
  const defaultImage = "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800";
  
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-none shadow-md group" data-testid={`card-vendor-${vendor.id}`}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={vendor.image || defaultImage} 
          alt={vendor.salonName} 
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        {isNew && (
          <Badge className="absolute top-3 left-3 bg-blue-500 text-white border-none">
            New
          </Badge>
        )}
        {vendor.isFeatured && (
          <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground border-none">
            Featured
          </Badge>
        )}
      </div>
      <CardHeader className="p-4 pb-0">
        <div className="flex justify-between items-start">
          <h3 className="font-serif text-lg font-bold truncate pr-2" data-testid={`text-salon-name-${vendor.id}`}>
            {vendor.salonName}
          </h3>
          <div className="flex items-center gap-1 text-amber-500 text-sm font-medium shrink-0">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span data-testid={`text-rating-${vendor.id}`}>{vendor.rating || 0}</span>
            <span className="text-muted-foreground text-xs">({vendor.reviewCount || 0})</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
          <MapPin className="w-3.5 h-3.5" /> {vendor.city}
        </p>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {vendor.description}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Link href={`/salon/${vendor.id}`} className="w-full">
          <Button 
            className="w-full bg-primary/10 text-primary-foreground hover:bg-primary/20 text-foreground border-none shadow-none"
            data-testid={`button-view-services-${vendor.id}`}
          >
            View Services
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
