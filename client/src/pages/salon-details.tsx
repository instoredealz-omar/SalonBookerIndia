import { useParams } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { mockVendors, Service } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, MapPin, Clock, Calendar, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useState } from "react";
import { format, addDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function SalonDetails() {
  const { id } = useParams();
  const vendor = mockVendors.find(v => v.id === id);
  const { toast } = useToast();

  if (!vendor) return <div className="p-20 text-center">Salon not found</div>;

  return (
    <Layout>
      {/* Header Image */}
      <div className="h-[40vh] w-full relative overflow-hidden">
        <img 
          src={vendor.image} 
          alt={vendor.salonName} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-black/80 to-transparent">
          <div className="container mx-auto text-white">
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-2">{vendor.salonName}</h1>
            <div className="flex items-center gap-4 text-sm md:text-base opacity-90">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {vendor.address}, {vendor.city}</span>
              <span className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-400 fill-current" /> {vendor.rating} ({vendor.reviewCount} reviews)</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> Open today: 10:00 AM - 8:00 PM</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
        {/* Left: Content */}
        <div className="lg:col-span-2 space-y-8">
          <Tabs defaultValue="services">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-auto p-0 mb-6">
              <TabsTrigger value="services" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-lg">Services</TabsTrigger>
              <TabsTrigger value="about" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-lg">About</TabsTrigger>
              <TabsTrigger value="reviews" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-lg">Reviews</TabsTrigger>
            </TabsList>
            
            <TabsContent value="services" className="space-y-6">
              {vendor.services.map(service => (
                <ServiceItem key={service.id} service={service} salonName={vendor.salonName} />
              ))}
            </TabsContent>
            
            <TabsContent value="about">
              <div className="prose max-w-none text-muted-foreground">
                <p className="text-lg leading-relaxed">{vendor.description}</p>
                <h3 className="text-foreground font-serif text-xl mt-6 mb-3">Amenities</h3>
                <ul className="grid grid-cols-2 gap-2">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Free WiFi</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Parking Available</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Air Conditioning</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Beverage Service</li>
                </ul>
              </div>
            </TabsContent>
            
            <TabsContent value="reviews">
              <div className="text-center py-12 bg-secondary/30 rounded-xl">
                <h3 className="font-serif text-2xl mb-2">4.8/5 Rating</h3>
                <p className="text-muted-foreground">Based on {vendor.reviewCount} verified reviews</p>
                {/* Mock reviews list would go here */}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Booking Summary / Cart (Sticky) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-card border rounded-xl shadow-sm p-6">
            <h3 className="font-serif text-xl font-bold mb-4">Opening Hours</h3>
            <div className="space-y-2 text-sm mb-6">
              <div className="flex justify-between"><span>Monday - Friday</span> <span>10:00 AM - 8:00 PM</span></div>
              <div className="flex justify-between"><span>Saturday</span> <span>09:00 AM - 9:00 PM</span></div>
              <div className="flex justify-between text-destructive"><span>Sunday</span> <span>Closed</span></div>
            </div>
            <Separator className="my-4" />
            <div className="text-center">
              <p className="text-muted-foreground mb-4">Select a service to book an appointment</p>
              <Button variant="outline" className="w-full">Contact Salon</Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function ServiceItem({ service, salonName }: { service: Service, salonName: string }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const handleBook = () => {
    setOpen(false);
    toast({
      title: "Booking Request Sent!",
      description: `Your appointment for ${service.name} at ${salonName} is pending confirmation.`,
    });
  };

  const timeSlots = ["10:00 AM", "11:00 AM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM"];

  return (
    <div className="flex justify-between items-center p-4 border rounded-lg hover:border-primary/50 transition-colors bg-card">
      <div className="flex-1">
        <div className="flex justify-between items-start mb-1">
          <h4 className="font-medium text-lg">{service.name}</h4>
          <span className="font-bold text-lg">₹{service.price}</span>
        </div>
        <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {service.duration} mins</span>
          <span className="px-2 py-0.5 bg-secondary rounded-full text-secondary-foreground">{service.category}</span>
        </div>
      </div>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="ml-4">Book</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Book {service.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Select Date</h4>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {[0, 1, 2, 3, 4].map((days) => {
                  const date = addDays(new Date(), days);
                  const isSelected = selectedDate?.getDate() === date.getDate();
                  return (
                    <button
                      key={days}
                      onClick={() => setSelectedDate(date)}
                      className={`flex flex-col items-center justify-center min-w-[4.5rem] p-3 rounded-lg border text-sm transition-all ${
                        isSelected 
                          ? "border-primary bg-primary/10 text-primary-foreground ring-1 ring-primary" 
                          : "hover:bg-secondary/50"
                      }`}
                    >
                      <span className="font-medium">{format(date, "EEE")}</span>
                      <span className="text-lg font-bold">{format(date, "d")}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Select Time</h4>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((time) => (
                  <Button 
                    key={time} 
                    variant={selectedTime === time ? "default" : "outline"}
                    className={selectedTime === time ? "" : "hover:border-primary/50"}
                    onClick={() => setSelectedTime(time)}
                  >
                    {time}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="bg-secondary/30 p-4 rounded-lg mt-2 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Service</span>
                <span className="font-medium">{service.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Duration</span>
                <span className="font-medium">{service.duration} mins</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>₹{service.price}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleBook} disabled={!selectedTime} className="w-full">Confirm Booking</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
