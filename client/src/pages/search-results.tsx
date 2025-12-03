import { Layout } from "@/components/layout/Layout";
import { mockVendors } from "@/lib/mockData";
import { SalonCard } from "@/components/SalonCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Search, MapPin, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

export default function SearchResults() {
  const [priceRange, setPriceRange] = useState([5000]);

  return (
    <Layout>
      <div className="bg-secondary/30 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="font-serif text-3xl font-bold mb-4">Find Beauty Services</h1>
          
          {/* Mobile Filter Toggle (Visible only on small screens) */}
          <div className="md:hidden mb-4">
             <Button variant="outline" className="w-full flex gap-2">
               <SlidersHorizontal className="w-4 h-4" /> Filters
             </Button>
          </div>

          {/* Search Bar */}
          <div className="bg-card p-2 rounded-xl shadow-sm border flex flex-col md:flex-row gap-2 max-w-4xl">
             <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Location" 
                  className="pl-9 border-transparent focus-visible:ring-0" 
                  defaultValue="Bangalore"
                />
              </div>
              <div className="h-px md:h-auto md:w-px bg-border" />
              <div className="relative flex-[2]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search for salons or services..." 
                  className="pl-9 border-transparent focus-visible:ring-0" 
                />
              </div>
              <Button className="md:w-32">Search</Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 grid md:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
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

        {/* Results Grid */}
        <div className="md:col-span-3">
           <div className="mb-4 flex justify-between items-center">
             <p className="text-muted-foreground">Showing 3 results</p>
           </div>
           
           <div className="grid md:grid-cols-2 gap-6">
             {mockVendors.map((vendor) => (
               <SalonCard key={vendor.id} vendor={vendor} />
             ))}
             {/* Duplicating for visual fullness in mockup */}
             <SalonCard vendor={{...mockVendors[0], id: "v4", salonName: "Urban Oasis", isFeatured: false}} />
             <SalonCard vendor={{...mockVendors[1], id: "v5", salonName: "Style Lounge", isFeatured: false}} />
           </div>
        </div>
      </div>
    </Layout>
  );
}
