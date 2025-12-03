import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, ArrowRight, Sparkles } from "lucide-react";
import { SalonCard } from "@/components/SalonCard";
import { Badge } from "@/components/ui/badge";
import { BannerCarousel } from "@/components/BannerCarousel";
import heroImage from "@assets/generated_images/close_up_of_a_woman_with_glowing_skin_and_beautiful_hair.png";
import { useQuery } from "@tanstack/react-query";
import { vendorApi, categoryApi, type Vendor } from "@/lib/api";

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

export default function Home() {
  const [, setLocation] = useLocation();
  
  const { data: vendors = [] } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryApi.getAll(),
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[600px] w-full overflow-hidden flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Hero Background" 
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl animate-in slide-in-from-left duration-700 fade-in">
            <Badge className="mb-4 bg-primary/20 text-primary-foreground hover:bg-primary/30 border-none text-foreground px-3 py-1">
              <Sparkles className="w-3 h-3 mr-2 inline" /> #1 Beauty Marketplace in India
            </Badge>
            <h1 className="font-serif text-5xl md:text-7xl font-bold leading-[1.1] mb-6 text-foreground">
              Discover Your <br/>
              <span className="text-primary-foreground italic">Inner Glow</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg">
              Book appointments at the best salons, spas, and dermatology clinics near you. Verified reviews, real-time availability.
            </p>
            
            <div className="bg-card/80 backdrop-blur-sm p-2 rounded-xl shadow-lg border border-border/50 max-w-md flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="City or Locality" 
                  className="pl-9 border-transparent bg-transparent focus-visible:ring-0" 
                />
              </div>
              <div className="h-px md:h-auto md:w-px bg-border" />
              <div className="relative flex-[2]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search for 'Facial', 'Haircut'..." 
                  className="pl-9 border-transparent bg-transparent focus-visible:ring-0" 
                />
              </div>
              <Button onClick={() => setLocation("/search")} className="md:w-auto">
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Banner Carousel Section */}
      <section className="py-10 container mx-auto px-4">
        <BannerCarousel />
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="font-serif text-3xl font-bold mb-2">Browse by Category</h2>
              <p className="text-muted-foreground">Find exactly what you need</p>
            </div>
            <Button variant="ghost" className="text-primary-foreground" onClick={() => setLocation("/search")} data-testid="button-view-all-categories">View all <ArrowRight className="w-4 h-4 ml-1" /></Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <div 
                  key={cat} 
                  className="group cursor-pointer bg-card hover:bg-primary/10 transition-colors p-6 rounded-xl border flex flex-col items-center justify-center gap-3 text-center h-40 shadow-sm hover:shadow-md"
                  onClick={() => setLocation(`/search?category=${encodeURIComponent(cat)}`)}
                  data-testid={`category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                    {getEmoji(cat)}
                  </div>
                  <span className="font-medium">{cat}</span>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-muted-foreground py-8">
                No categories available yet
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Salons */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-serif text-4xl font-bold mb-4">Featured Salons</h2>
            <p className="text-muted-foreground">
              Hand-picked top rated salons and spas for an exclusive experience.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vendors.map((vendor) => (
              <SalonCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        </div>
      </section>
      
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
