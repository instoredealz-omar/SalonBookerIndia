import { Link } from "wouter";
import { Star, MapPin, Scissors, Sparkles, Hand, Heart, Droplet } from "lucide-react";
import { type Vendor } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SalonCardProps {
  vendor: Vendor & { distance?: number | null };
  isNew?: boolean;
}

const categoryConfig: Record<string, { icon: typeof Scissors; color: string; bg: string }> = {
  Hair: { icon: Scissors, color: "text-purple-600", bg: "bg-purple-500/10 border-purple-500/20" },
  Wellness: { icon: Heart, color: "text-green-600", bg: "bg-green-500/10 border-green-500/20" },
  Skin: { icon: Sparkles, color: "text-pink-600", bg: "bg-pink-500/10 border-pink-500/20" },
  Nails: { icon: Hand, color: "text-rose-600", bg: "bg-rose-500/10 border-rose-500/20" },
  Massage: { icon: Droplet, color: "text-blue-600", bg: "bg-blue-500/10 border-blue-500/20" },
};

export function SalonCard({ vendor, isNew }: SalonCardProps) {
  const defaultImage = "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800";
  const category = vendor.category || "Wellness";
  const config = categoryConfig[category] || categoryConfig.Wellness;
  const CategoryIcon = config.icon;
  
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-none shadow-md group" data-testid={`card-vendor-${vendor.id}`}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={vendor.image || defaultImage} 
          alt={vendor.salonName} 
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {isNew && (
            <Badge className="bg-blue-500 text-white border-none">
              New
            </Badge>
          )}
          {vendor.category && (
            <Badge className={`${config.bg} ${config.color} border`}>
              <CategoryIcon className="w-3 h-3 mr-1" />
              {category}
            </Badge>
          )}
        </div>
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
          {vendor.distance !== undefined && vendor.distance !== null && (
            <span className="text-emerald-600 font-medium ml-1" data-testid={`text-distance-${vendor.id}`}>
              • {vendor.distance < 1 ? `${Math.round(vendor.distance * 1000)}m away` : `${vendor.distance.toFixed(1)} km away`}
            </span>
          )}
        </p>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        {vendor.topServices && vendor.topServices.length > 0 ? (
          <div className="space-y-1">
            {vendor.topServices.slice(0, 2).map((service, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground truncate pr-2">{service.name}</span>
                <span className="font-medium text-foreground shrink-0">₹{service.price}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {vendor.description}
          </p>
        )}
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
