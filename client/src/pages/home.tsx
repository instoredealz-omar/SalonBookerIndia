import { useState, useEffect, useRef, useMemo } from "react";
import { useLocation, Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, ArrowRight, Sparkles, Tag, Percent, Package, Clock, CalendarDays, TrendingUp, Navigation2, Loader2, UserPlus, Shield, Star, CheckCircle2 } from "lucide-react";
import { SalonCard } from "@/components/SalonCard";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import heroImage from "@assets/generated_images/close_up_of_a_woman_with_glowing_skin_and_beautiful_hair.png";
import { useQuery } from "@tanstack/react-query";
import { vendorApi, categoryApi, promotionApi, featuredPlacementApi, statsApi, authApi, type Vendor, type Promotion, type FeaturedPlacement } from "@/lib/api";
import { format } from "date-fns";

const categoryEmojis: Record<string, string> = {
  "Hair Care": "💇‍♀️",
  "Skincare": "✨",
  "Makeup": "💄",
  "Nails": "💅",
  "Massage": "💆",
  "Men's Grooming": "🧔",
  "Facial": "🧖‍♀️",
  "Hair": "💇",
  "Spa": "🧘‍♀️",
  "Waxing": "🌸",
  "Threading": "✂️",
  "Bridal": "👰",
  "Hair Color": "🎨",
  "Hair Treatment": "💆‍♀️",
  "Body Treatment": "🛁",
};

const getEmoji = (category: string): string => {
  return categoryEmojis[category] || "✨";
};

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [bookingCount, setBookingCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [userCity, setUserCity] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  
  const { data: vendors = [] } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryApi.getAll(),
  });

  const { data: promotions = [] } = useQuery({
    queryKey: ["promotions"],
    queryFn: () => promotionApi.getAll(),
  });

  const { data: featuredPlacements = [] } = useQuery({
    queryKey: ["featured-placements"],
    queryFn: () => featuredPlacementApi.getActive("homepage_top"),
  });

  const { data: newVendors = [] } = useQuery({
    queryKey: ["vendors", "new"],
    queryFn: () => statsApi.getNewVendors(6),
  });

  const { data: todaysStats } = useQuery({
    queryKey: ["stats", "bookings-today"],
    queryFn: () => statsApi.getBookingsToday(),
    refetchInterval: 30000,
  });

  const { data: user } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authApi.me(),
  });

  useEffect(() => {
    if (todaysStats) {
      const targetCount = todaysStats.count + Math.floor(Math.random() * 50) + 100;
      let current = bookingCount || targetCount - 20;
      const increment = () => {
        if (current < targetCount) {
          current += Math.floor(Math.random() * 3) + 1;
          setBookingCount(Math.min(current, targetCount));
          setTimeout(increment, 100);
        }
      };
      increment();
    }
  }, [todaysStats]);

  useEffect(() => {
    const detectLocation = async () => {
      if (!navigator.geolocation) return;
      
      setLocationLoading(true);
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            setUserCoords({ latitude, longitude });
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state_district;
            if (city) {
              setUserCity(city);
            }
          } catch (error) {
            console.log("Could not detect city");
          } finally {
            setLocationLoading(false);
          }
        },
        () => {
          setLocationLoading(false);
        },
        { timeout: 5000 }
      );
    };
    
    detectLocation();
  }, []);

  const nearbyVendors = useMemo(() => {
    if (!userCoords) {
      if (!userCity) return [];
      return vendors.filter(v => 
        v.city.toLowerCase().includes(userCity.toLowerCase()) ||
        userCity.toLowerCase().includes(v.city.toLowerCase())
      ).slice(0, 6).map(v => ({ ...v, distance: null }));
    }
    
    const vendorsWithDistance = vendors
      .filter(v => v.latitude && v.longitude)
      .map(v => {
        const distance = calculateDistance(
          userCoords.latitude,
          userCoords.longitude,
          parseFloat(v.latitude!),
          parseFloat(v.longitude!)
        );
        return { ...v, distance };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 6);
    
    if (vendorsWithDistance.length === 0 && userCity) {
      return vendors.filter(v => 
        v.city.toLowerCase().includes(userCity.toLowerCase()) ||
        userCity.toLowerCase().includes(v.city.toLowerCase())
      ).slice(0, 6).map(v => ({ ...v, distance: null }));
    }
    
    return vendorsWithDistance;
  }, [vendors, userCity, userCoords]);

  const impressionsTrackedRef = useRef<Set<string>>(new Set());
  
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (locationQuery) params.set("city", locationQuery);
    if (selectedDate) params.set("date", format(selectedDate, "yyyy-MM-dd"));
    setLocation(`/search?${params.toString()}`);
  };

  useEffect(() => {
    promotions.forEach((promo) => {
      if (!impressionsTrackedRef.current.has(promo.id)) {
        impressionsTrackedRef.current.add(promo.id);
        promotionApi.track(promo.id, "impression").catch(() => {});
      }
    });
  }, [promotions]);

  const formatDiscount = (promo: Promotion) => {
    if (promo.discountType === "percent") {
      return `${promo.discountValue}% off`;
    } else if (promo.discountType === "flat") {
      return `₹${promo.discountValue} off`;
    } else {
      return "Package Deal";
    }
  };

  const getDiscountIcon = (type: string) => {
    if (type === "percent") return Percent;
    if (type === "flat") return Tag;
    return Package;
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[500px] md:h-[600px] w-full overflow-hidden flex items-center py-8 md:py-0">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Hero Background" 
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-background/95 via-background/70 to-background/30 md:to-transparent" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 grid md:grid-cols-2 gap-6 md:gap-12 items-center">
          <div className="max-w-2xl animate-in slide-in-from-left duration-700 fade-in">
            <Badge className="mb-3 md:mb-4 bg-primary/20 text-primary-foreground hover:bg-primary/30 border-none text-foreground px-3 py-1 text-xs md:text-sm">
              <Sparkles className="w-3 h-3 mr-1.5 md:mr-2 inline" /> #1 Beauty Marketplace in India
            </Badge>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold leading-[1.1] mb-4 md:mb-6 text-foreground">
              Discover Your <br/>
              <span className="text-primary-foreground italic">Inner Glow</span>
            </h1>
            <p className="text-sm md:text-lg text-muted-foreground mb-6 md:mb-8 max-w-lg">
              Book appointments at the best salons, spas, and dermatology clinics near you. Verified reviews, real-time availability.
            </p>
            
            <div className="bg-card/90 backdrop-blur-sm p-3 md:p-2 rounded-xl shadow-lg border border-border/50 max-w-2xl flex flex-col gap-3 md:gap-2 md:flex-row">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="City or Locality" 
                  className="pl-9 border-transparent bg-transparent focus-visible:ring-0 h-11 md:h-10 touch-target"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  data-testid="input-location"
                />
              </div>
              <div className="h-px md:h-auto md:w-px bg-border" />
              <div className="relative flex-1 md:flex-[2]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search 'Facial', 'Haircut'..." 
                  className="pl-9 border-transparent bg-transparent focus-visible:ring-0 h-11 md:h-10 touch-target"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  data-testid="input-search"
                />
              </div>
              <div className="hidden md:block h-px md:h-auto md:w-px bg-border" />
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="flex-1 md:flex-none justify-start font-normal px-3 h-11 md:h-10 touch-target"
                      data-testid="button-date-picker"
                    >
                      <CalendarDays className="w-4 h-4 mr-2 text-muted-foreground" />
                      <span className={selectedDate ? "text-foreground" : "text-muted-foreground"}>
                        {selectedDate ? format(selectedDate, "MMM d") : "Any Date"}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                      initialFocus
                    />
                    {selectedDate && (
                      <div className="p-2 border-t">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="w-full text-muted-foreground"
                          onClick={() => setSelectedDate(undefined)}
                        >
                          Clear date
                        </Button>
                      </div>
                    )}
                  </PopoverContent>
                </Popover>
                <Button onClick={handleSearch} className="flex-1 md:flex-none h-11 md:h-10 touch-target" data-testid="button-search">
                  <Search className="w-4 h-4 md:hidden" />
                  <span className="hidden md:inline">Search</span>
                </Button>
              </div>
            </div>
            
            {bookingCount > 0 && (
              <div className="mt-4 md:mt-6 flex items-center gap-2 text-xs md:text-sm">
                <div className="flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-green-500/10 border border-green-500/20 rounded-full">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="font-semibold text-green-700 dark:text-green-400">{bookingCount.toLocaleString()}</span>
                  <span className="text-muted-foreground hidden sm:inline">appointments booked today</span>
                  <span className="text-muted-foreground sm:hidden">booked today</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Premium Featured Placements Section */}
      {featuredPlacements.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <Badge className="mb-3 bg-amber-500/10 text-amber-600 border-amber-500/20">
                <Sparkles className="w-3 h-3 mr-1" /> Premium Partners
              </Badge>
              <h2 className="font-serif text-3xl font-bold">Top Recommended Salons</h2>
              <p className="text-muted-foreground mt-2">Handpicked premium salons with exclusive services</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPlacements.map((placement) => placement.vendor && (
                <Card 
                  key={placement.id}
                  className="group cursor-pointer overflow-hidden border-2 border-amber-500/20 hover:border-amber-500/40 transition-all hover:shadow-xl"
                  onClick={() => setLocation(`/salon/${placement.vendorId}`)}
                  data-testid={`featured-placement-${placement.id}`}
                >
                  <div className="relative">
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={placement.vendor.image || "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800"} 
                        alt={placement.vendor.salonName} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-amber-500 text-white font-semibold">
                        <Sparkles className="w-3 h-3 mr-1" /> Premium
                      </Badge>
                    </div>
                    {placement.vendor.rating && placement.vendor.rating > 0 && (
                      <div className="absolute top-3 right-3">
                        <Badge variant="secondary" className="bg-white/90">
                          {placement.vendor.rating.toFixed(1)} ({placement.vendor.reviewCount})
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-1">{placement.vendor.salonName}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                      <MapPin className="w-3 h-3" /> {placement.vendor.city}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{placement.vendor.description}</p>
                    <Button className="w-full mt-4" variant="outline">
                      View Details <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Near You Section */}
      {(nearbyVendors.length > 0 || locationLoading) && (
        <section className="py-16 bg-gradient-to-b from-secondary/20 to-background">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-10">
              <div>
                <Badge className="mb-3 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                  <Navigation2 className="w-3 h-3 mr-1" /> Near You
                </Badge>
                <h2 className="font-serif text-3xl font-bold">Salons in {userCity || "Your Area"}</h2>
                <p className="text-muted-foreground mt-2">Top-rated salons close to your location</p>
              </div>
              <Button 
                variant="ghost" 
                className="text-primary-foreground" 
                onClick={() => setLocation(`/search?city=${encodeURIComponent(userCity || "")}`)} 
                data-testid="button-view-all-nearby"
              >
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            
            {locationLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                <span className="ml-3 text-muted-foreground">Detecting your location...</span>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nearbyVendors.map((vendor) => (
                  <SalonCard key={vendor.id} vendor={vendor} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-6 md:mb-10">
            <div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold mb-1 md:mb-2">Browse by Category</h2>
              <p className="text-sm md:text-base text-muted-foreground">Find exactly what you need</p>
            </div>
            <Button variant="ghost" size="sm" className="text-primary-foreground hidden sm:flex" onClick={() => setLocation("/search")} data-testid="button-view-all-categories">View all <ArrowRight className="w-4 h-4 ml-1" /></Button>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <div 
                  key={cat} 
                  className="group cursor-pointer bg-card hover:bg-primary/10 transition-colors p-3 md:p-6 rounded-xl border flex flex-col items-center justify-center gap-2 md:gap-3 text-center h-24 md:h-40 shadow-sm hover:shadow-md active:scale-95"
                  onClick={() => setLocation(`/search?category=${encodeURIComponent(cat)}`)}
                  data-testid={`category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-secondary flex items-center justify-center text-xl md:text-2xl group-hover:scale-110 transition-transform">
                    {getEmoji(cat)}
                  </div>
                  <span className="font-medium text-xs md:text-sm line-clamp-1">{cat}</span>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-muted-foreground py-8">
                No categories available yet
              </div>
            )}
          </div>
          
          <div className="sm:hidden mt-4 text-center">
            <Button variant="outline" size="sm" onClick={() => setLocation("/search")} data-testid="button-view-all-categories-mobile">
              View all categories <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </section>

      {/* New Salons Section */}
      {newVendors.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-background to-secondary/20">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-10">
              <div>
                <Badge className="mb-3 bg-blue-500/10 text-blue-600 border-blue-500/20">
                  <TrendingUp className="w-3 h-3 mr-1" /> New on BeautifyGo
                </Badge>
                <h2 className="font-serif text-3xl font-bold">Recently Joined Salons</h2>
                <p className="text-muted-foreground mt-2">Discover the latest additions to our platform</p>
              </div>
              <Button variant="ghost" className="text-primary-foreground" onClick={() => setLocation("/search")} data-testid="button-view-all-new">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {newVendors.slice(0, 6).map((vendor) => (
                <SalonCard key={vendor.id} vendor={vendor} isNew={true} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Hot Deals Section */}
      {promotions.length > 0 && (
        <section className="py-16 bg-gradient-to-r from-primary/5 to-secondary/10">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-8">
              <div>
                <Badge className="mb-2 bg-red-500/10 text-red-600 border-red-500/20">
                  <Sparkles className="w-3 h-3 mr-1" /> Hot Deals
                </Badge>
                <h2 className="font-serif text-3xl font-bold">Special Offers</h2>
                <p className="text-muted-foreground mt-1">Limited time deals from top salons</p>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {promotions.slice(0, 6).map((promo) => {
                const Icon = getDiscountIcon(promo.discountType);
                const daysLeft = Math.ceil((new Date(promo.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                
                return (
                  <Card 
                    key={promo.id} 
                    className="group cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-primary/20 overflow-hidden"
                    onClick={() => {
                      promotionApi.track(promo.id, "click");
                      setLocation(`/salon/${promo.vendorId}`);
                    }}
                    data-testid={`promo-deal-${promo.id}`}
                  >
                    <CardContent className="p-0">
                      <div className="relative">
                        {promo.vendorImage && (
                          <div className="h-32 overflow-hidden">
                            <img 
                              src={promo.vendorImage} 
                              alt={promo.vendorName || "Salon"} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <Badge className="bg-red-500 hover:bg-red-600 text-white font-bold">
                            {formatDiscount(promo)}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg truncate">{promo.title}</h3>
                            <p className="text-sm text-muted-foreground">{promo.vendorName}</p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{promo.description}</p>
                        <div className="flex items-center justify-between mt-4 pt-3 border-t">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>{daysLeft > 0 ? `${daysLeft} days left` : "Ending soon"}</span>
                          </div>
                          {promo.promoCode && (
                            <Badge variant="outline" className="font-mono text-xs">
                              {promo.promoCode}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Featured Salons */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-8 md:mb-12">
            <h2 className="font-serif text-2xl md:text-4xl font-bold mb-2 md:mb-4">Featured Salons</h2>
            <p className="text-sm md:text-base text-muted-foreground">
              Hand-picked top rated salons and spas for an exclusive experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {vendors.map((vendor) => (
              <SalonCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        </div>
      </section>
      
      {/* Join BeautifyGo CTA for non-logged users */}
      {!user && (
        <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="bg-card rounded-3xl shadow-xl overflow-hidden border">
                <div className="grid md:grid-cols-2">
                  <div className="p-8 md:p-10 flex flex-col justify-center">
                    <Badge className="w-fit mb-4 bg-primary/10 text-primary border-primary/20">
                      <UserPlus className="w-3 h-3 mr-1" /> Join Today
                    </Badge>
                    <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                      Create Your Free Account
                    </h2>
                    <p className="text-muted-foreground mb-6">
                      Join thousands of customers who book their beauty appointments with ease. Get exclusive deals, save your favorites, and manage bookings all in one place.
                    </p>
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                        </div>
                        <span className="text-sm">Get 20% off your first booking</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <Star className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="text-sm">Access to exclusive member deals</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                          <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <span className="text-sm">Verified reviews you can trust</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Link href="/register">
                        <Button size="lg" className="w-full sm:w-auto" data-testid="button-cta-signup">
                          <UserPlus className="w-4 h-4 mr-2" />
                          Sign Up Free
                        </Button>
                      </Link>
                      <Link href="/login">
                        <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-cta-login">
                          Already a member? Log in
                        </Button>
                      </Link>
                    </div>
                  </div>
                  
                  <div className="hidden md:block relative bg-gradient-to-br from-primary/20 to-primary/5">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center p-8">
                        <div className="w-24 h-24 mx-auto mb-6 bg-primary/20 rounded-full flex items-center justify-center">
                          <Sparkles className="w-12 h-12 text-primary" />
                        </div>
                        <div className="text-5xl font-bold text-primary mb-2">50K+</div>
                        <div className="text-muted-foreground">Happy Customers</div>
                        <div className="mt-8 flex justify-center gap-1">
                          {[1,2,3,4,5].map((i) => (
                            <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <div className="text-sm text-muted-foreground mt-2">4.9 Average Rating</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Promo Banner */}
      <section className="py-10 container mx-auto px-4">
        <div className="bg-primary/20 rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="relative z-10 max-w-xl">
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">
              Get 20% Off Your First Booking
            </h2>
            <p className="text-lg mb-8 opacity-80">
              Use code <span className="font-bold font-mono">GLOW20</span> at checkout. Valid for new customers only.
            </p>
            <Button size="lg" variant="default" onClick={() => setLocation("/search")} data-testid="button-promo-book-now">Book Now</Button>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-primary/20 to-transparent hidden md:block" />
        </div>
      </section>
    </Layout>
  );
}
