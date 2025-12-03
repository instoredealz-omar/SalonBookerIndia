import { Link } from "wouter";
import { Star, MapPin, Clock } from "lucide-react";
import { Vendor } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SalonCardProps {
  vendor: Vendor;
}

export function SalonCard({ vendor }: SalonCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-none shadow-md group">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={vendor.image} 
          alt={vendor.salonName} 
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        {vendor.isFeatured && (
          <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground border-none">
            Featured
          </Badge>
        )}
      </div>
      <CardHeader className="p-4 pb-0">
        <div className="flex justify-between items-start">
          <h3 className="font-serif text-lg font-bold truncate pr-2">{vendor.salonName}</h3>
          <div className="flex items-center gap-1 text-amber-500 text-sm font-medium shrink-0">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{vendor.rating}</span>
            <span className="text-muted-foreground text-xs">({vendor.reviewCount})</span>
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
        <div className="flex gap-2 mt-3 flex-wrap">
          {vendor.services.slice(0, 3).map((service) => (
            <Badge key={service.id} variant="secondary" className="text-xs font-normal bg-secondary/50 hover:bg-secondary">
              {service.category}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Link href={`/salon/${vendor.id}`} className="w-full">
          <Button className="w-full bg-primary/10 text-primary-foreground hover:bg-primary/20 text-foreground border-none shadow-none">
            View Services
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
