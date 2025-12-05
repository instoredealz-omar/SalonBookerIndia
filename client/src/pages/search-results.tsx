import { Layout } from "@/components/layout/Layout";
import { SalonCard } from "@/components/SalonCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, SlidersHorizontal, X, Star, ArrowUpDown, CalendarDays } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { vendorApi, serviceApi, type Vendor } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parse } from "date-fns";

type SortOption = "popular" | "rating" | "price-low" | "price-high" | null;

export default function SearchResults() {
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>(null);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [, setWouterLocation] = useLocation();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    const q = params.get("q");
    const city = params.get("city");
    const date = params.get("date");
    
    if (category) {
      setSelectedCategory(category);
      setSearchQuery(category);
    }
    if (q) {
      setSearchQuery(q);
    }
    if (city) {
      setLocationFilter(city);
    }
    if (date) {
      try {
        setSelectedDate(parse(date, "yyyy-MM-dd", new Date()));
      } catch (e) {}
    }
  }, []);

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const filteredAndSortedVendors = useMemo(() => {
    let result = vendors.filter(vendor => {
      const matchesLocation = !locationFilter || 
        vendor.city.toLowerCase().includes(locationFilter.toLowerCase()) ||
        vendor.address.toLowerCase().includes(locationFilter.toLowerCase());
      
      const matchesSearch = !searchQuery || 
        vendor.salonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vendor.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRating = minRating === null || (vendor.rating || 0) >= minRating;
      
      const matchesDate = !selectedDate || (() => {
        const dayOfWeek = selectedDate.getDay();
        return dayOfWeek >= 1 && dayOfWeek <= 6;
      })();
      
      return matchesLocation && matchesSearch && matchesRating && matchesDate;
    });

    if (sortBy === "rating") {
      result = [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "popular") {
      result = [...result].sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
    }

    return result;
  }, [vendors, locationFilter, searchQuery, minRating, sortBy, selectedDate]);

  const clearCategory = () => {
    setSelectedCategory(null);
    setSearchQuery("");
    setWouterLocation("/search");
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setLocationFilter("");
    setSelectedCategory(null);
    setSortBy(null);
    setMinRating(null);
    setSelectedDate(undefined);
    setWouterLocation("/search");
  };

  const hasActiveFilters = searchQuery || locationFilter || selectedCategory || sortBy || minRating || selectedDate;

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4" />
          Sort By
        </h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="sort-pop" 
              checked={sortBy === "popular"}
              onCheckedChange={(checked) => setSortBy(checked ? "popular" : null)}
              data-testid="checkbox-sort-popular"
            />
            <label htmlFor="sort-pop" className="text-sm cursor-pointer">Most Popular</label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="sort-rating" 
              checked={sortBy === "rating"}
              onCheckedChange={(checked) => setSortBy(checked ? "rating" : null)}
              data-testid="checkbox-sort-rating"
            />
            <label htmlFor="sort-rating" className="text-sm cursor-pointer">Highest Rated</label>
          </div>
        </div>
      </div>
      
      <Separator />
      
      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Star className="w-4 h-4" />
          Minimum Rating
        </h3>
        <div className="space-y-3">
          {[4, 3, 2].map((rating) => (
            <div key={rating} className="flex items-center space-x-2">
              <Checkbox 
                id={`rating-${rating}`} 
                checked={minRating === rating}
                onCheckedChange={(checked) => setMinRating(checked ? rating : null)}
                data-testid={`checkbox-rating-${rating}`}
              />
              <label htmlFor={`rating-${rating}`} className="text-sm cursor-pointer flex items-center gap-1">
                {rating}+ 
                <div className="flex">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-amber-400 fill-current" />
                  ))}
                </div>
              </label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="font-semibold mb-3">Quick Filters</h3>
        <div className="flex flex-wrap gap-2">
          {["Mumbai", "Bangalore", "Hyderabad"].map((city) => (
            <Badge 
              key={city}
              variant={locationFilter === city ? "default" : "outline"}
              className="cursor-pointer hover:bg-primary/10 transition-colors"
              onClick={() => setLocationFilter(locationFilter === city ? "" : city)}
              data-testid={`badge-city-${city.toLowerCase()}`}
            >
              {city}
            </Badge>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <>
          <Separator />
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={clearAllFilters}
            data-testid="button-clear-all-filters"
          >
            <X className="w-4 h-4 mr-2" />
            Clear All Filters
          </Button>
        </>
      )}
    </div>
  );

  return (
    <Layout>
      <div className="bg-gradient-to-br from-primary/5 via-secondary/30 to-background py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="font-serif text-3xl font-bold mb-4">Find Beauty Services</h1>
          
          {(selectedCategory || hasActiveFilters) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {selectedCategory && (
                <Badge variant="secondary" className="flex items-center gap-1 bg-primary/10">
                  Category: {selectedCategory}
                  <X 
                    className="w-3 h-3 cursor-pointer hover:text-destructive" 
                    onClick={clearCategory}
                    data-testid="button-clear-category"
                  />
                </Badge>
              )}
              {locationFilter && (
                <Badge variant="secondary" className="flex items-center gap-1 bg-blue-100 text-blue-700">
                  Location: {locationFilter}
                  <X 
                    className="w-3 h-3 cursor-pointer hover:text-destructive" 
                    onClick={() => setLocationFilter("")}
                    data-testid="button-clear-location"
                  />
                </Badge>
              )}
              {sortBy && (
                <Badge variant="secondary" className="flex items-center gap-1 bg-purple-100 text-purple-700">
                  Sort: {sortBy === "popular" ? "Most Popular" : sortBy === "rating" ? "Highest Rated" : sortBy}
                  <X 
                    className="w-3 h-3 cursor-pointer hover:text-destructive" 
                    onClick={() => setSortBy(null)}
                    data-testid="button-clear-sort"
                  />
                </Badge>
              )}
              {minRating && (
                <Badge variant="secondary" className="flex items-center gap-1 bg-amber-100 text-amber-700">
                  Rating: {minRating}+ stars
                  <X 
                    className="w-3 h-3 cursor-pointer hover:text-destructive" 
                    onClick={() => setMinRating(null)}
                    data-testid="button-clear-rating"
                  />
                </Badge>
              )}
              {selectedDate && (
                <Badge variant="secondary" className="flex items-center gap-1 bg-emerald-100 text-emerald-700">
                  Date: {format(selectedDate, "MMM d, yyyy")}
                  <X 
                    className="w-3 h-3 cursor-pointer hover:text-destructive" 
                    onClick={() => setSelectedDate(undefined)}
                    data-testid="button-clear-date"
                  />
                </Badge>
              )}
            </div>
          )}
          
          <div className="md:hidden mb-4">
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full flex gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> 
                  Filters
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-2 bg-primary text-primary-foreground">
                      Active
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px]">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <div className="bg-card p-2 rounded-xl shadow-sm border flex flex-col md:flex-row gap-2 max-w-4xl">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="City or Location" 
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
            <div className="h-px md:h-auto md:w-px bg-border" />
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="justify-start font-normal px-3 border-transparent hover:bg-transparent shrink-0"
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
            <Button className="md:w-32" data-testid="button-search">Search</Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 grid md:grid-cols-4 gap-8">
        <aside className="hidden md:block space-y-6 sticky top-24 self-start">
          <div className="bg-card rounded-xl border p-5 shadow-sm">
            <FilterContent />
          </div>
        </aside>

        <div className="md:col-span-3">
          <div className="mb-6 flex justify-between items-center">
            <p className="text-muted-foreground" data-testid="text-results-count">
              Showing <span className="font-semibold text-foreground">{filteredAndSortedVendors.length}</span> {filteredAndSortedVendors.length === 1 ? 'result' : 'results'}
            </p>
            {sortBy && (
              <p className="text-sm text-muted-foreground">
                Sorted by: <span className="font-medium">{sortBy === "popular" ? "Most Popular" : "Highest Rated"}</span>
              </p>
            )}
          </div>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          ) : filteredAndSortedVendors.length === 0 ? (
            <div className="text-center py-16 border rounded-xl border-dashed bg-muted/20">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No salons found</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms</p>
              <Button onClick={clearAllFilters} data-testid="button-clear-filters-empty">
                Clear All Filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredAndSortedVendors.map((vendor) => (
                <SalonCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
