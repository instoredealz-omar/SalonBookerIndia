import { Layout } from "@/components/layout/Layout";
import { SalonCard } from "@/components/SalonCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, SlidersHorizontal, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { vendorApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

export default function SearchResults() {
  const [priceRange, setPriceRange] = useState([5000]);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [, setWouterLocation] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    if (category) {
      setSelectedCategory(category);
      setSearchQuery(category);
    }
  }, []);

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const filteredVendors = vendors.filter(vendor => {
    const matchesLocation = !locationFilter || vendor.city.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesSearch = !searchQuery || 
      vendor.salonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLocation && matchesSearch;
  });

  const clearCategory = () => {
    setSelectedCategory(null);
    setSearchQuery("");
    setWouterLocation("/search");
  };

  return (
    <Layout>
      <div className="bg-secondary/30 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="font-serif text-3xl font-bold mb-4">Find Beauty Services</h1>
          
          {selectedCategory && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Filtered by:</span>
              <Badge variant="secondary" className="flex items-center gap-1">
                {selectedCategory}
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={clearCategory}
                  data-testid="button-clear-category"
                />
              </Badge>
            </div>
          )}
          
          <div className="md:hidden mb-4">
            <Button variant="outline" className="w-full flex gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </Button>
          </div>

          <div className="bg-card p-2 rounded-xl shadow-sm border flex flex-col md:flex-row gap-2 max-w-4xl">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Location" 
                className="pl-9 border-transparent focus-visible:ring-0" 
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                data-testid="input-location"
              />
            </div>
            <div className="h-px md:h-auto md:w-px bg-border" />
            <div className="relative flex-[2]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search for salons or services..." 
                className="pl-9 border-transparent focus-visible:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Button className="md:w-32" data-testid="button-search">Search</Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 grid md:grid-cols-4 gap-8">
        <aside className="hidden md:block space-y-6">
          <div>
            <h3 className="font-medium mb-3">Sort By</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox id="sort-pop" />
                <label htmlFor="sort-pop" className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Most Popular</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="sort-rating" />
                <label htmlFor="sort-rating" className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Highest Rated</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="sort-price-low" />
                <label htmlFor="sort-price-low" className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Price: Low to High</label>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="font-medium mb-3">Gender</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox id="gender-women" />
                <label htmlFor="gender-women" className="text-sm leading-none">Women</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="gender-men" />
                <label htmlFor="gender-men" className="text-sm leading-none">Men</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="gender-unisex" />
                <label htmlFor="gender-unisex" className="text-sm leading-none">Unisex</label>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-medium mb-3">Price Range</h3>
            <Slider 
              defaultValue={[5000]} 
              max={10000} 
              step={100} 
              className="mb-2"
              onValueChange={setPriceRange}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>₹0</span>
              <span>₹{priceRange[0]}+</span>
            </div>
          </div>

          <Separator />
          
          <div>
            <h3 className="font-medium mb-3">Rating</h3>
            <div className="space-y-2">
              {[4, 3, 2].map((rating) => (
                <div key={rating} className="flex items-center space-x-2">
                  <Checkbox id={`rating-${rating}`} />
                  <label htmlFor={`rating-${rating}`} className="text-sm leading-none flex items-center">
                    {rating}+ <span className="text-amber-400 ml-1">★</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="md:col-span-3">
          <div className="mb-4 flex justify-between items-center">
            <p className="text-muted-foreground" data-testid="text-results-count">
              Showing {filteredVendors.length} results
            </p>
          </div>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          ) : filteredVendors.length === 0 ? (
            <div className="text-center py-12 border rounded-lg border-dashed">
              <p className="text-muted-foreground mb-4">No salons found matching your criteria</p>
              <Button onClick={() => { setSearchQuery(""); setLocationFilter(""); setSelectedCategory(null); }}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredVendors.map((vendor) => (
                <SalonCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
