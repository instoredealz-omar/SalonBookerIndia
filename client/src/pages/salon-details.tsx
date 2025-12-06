import { useParams } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, MapPin, Clock, Check, Home, Store, CreditCard } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { format, addDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorApi, serviceApi, reviewApi, blockedSlotApi, paymentApi, type Service, type Vendor } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function SalonDetails() {
  const { id } = useParams();
  const { toast } = useToast();

  const { data: vendor, isLoading: vendorLoading } = useQuery({
    queryKey: ["vendors", id],
    queryFn: () => vendorApi.getById(id!),
    enabled: !!id,
  });

  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["services", id],
    queryFn: () => serviceApi.getByVendorId(id!),
    enabled: !!id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => reviewApi.getByVendorId(id!),
    enabled: !!id,
  });

  if (vendorLoading) {
    return (
      <Layout>
        <div className="h-[40vh] w-full">
          <Skeleton className="w-full h-full" />
        </div>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </Layout>
    );
  }

  if (!vendor) return <div className="p-20 text-center">Salon not found</div>;

  const defaultImage = "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800";

  return (
    <Layout>
      <div className="h-[40vh] w-full relative overflow-hidden">
        <img 
          src={vendor.image || defaultImage} 
          alt={vendor.salonName} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-black/80 to-transparent">
          <div className="container mx-auto text-white">
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-2" data-testid="text-salon-name">
              {vendor.salonName}
            </h1>
            <div className="flex items-center gap-4 text-sm md:text-base opacity-90">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {vendor.address}, {vendor.city}</span>
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-current" /> 
                {vendor.rating || 0} ({vendor.reviewCount || 0} reviews)
              </span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> Open: {vendor.openingHour || "08:00"} - {vendor.closingHour || "23:00"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Tabs defaultValue="services">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-auto p-0 mb-6">
              <TabsTrigger value="services" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-lg">
                Services
              </TabsTrigger>
              <TabsTrigger value="about" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-lg">
                About
              </TabsTrigger>
              <TabsTrigger value="reviews" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-lg">
                Reviews
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="services" className="space-y-6">
              {servicesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
              ) : services.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No services available yet
                </div>
              ) : (
                services.map(service => (
                  <ServiceItem key={service.id} service={service} vendor={vendor} />
                ))
              )}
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
              <div className="space-y-6">
                <div className="text-center py-6 bg-secondary/30 rounded-xl">
                  <h3 className="font-serif text-2xl mb-2">{vendor.rating || 0}/5 Rating</h3>
                  <p className="text-muted-foreground">Based on {vendor.reviewCount || 0} verified reviews</p>
                </div>
                
                {reviews.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No reviews yet</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review.id} className="border rounded-lg p-4" data-testid={`review-${review.id}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{review.customerName}</span>
                          <div className="flex items-center gap-1 text-amber-500">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-muted-foreground">{review.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-card border rounded-xl shadow-sm p-6">
            <h3 className="font-serif text-xl font-bold mb-4">Opening Hours</h3>
            <div className="space-y-2 text-sm mb-6">
              <div className="flex justify-between"><span>Monday - Saturday</span> <span>{vendor.openingHour || "08:00"} - {vendor.closingHour || "23:00"}</span></div>
              <div className="flex justify-between text-destructive"><span>Sunday</span> <span>Closed</span></div>
            </div>
            <Separator className="my-4" />
            <div className="text-center">
              <p className="text-muted-foreground mb-4">Select a service to book an appointment</p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  toast({
                    title: "Contact Information",
                    description: `Call ${vendor.salonName} at +91 98765 43210 or email at contact@${vendor.salonName.toLowerCase().replace(/\s+/g, '')}.com`,
                  });
                }}
                data-testid="button-contact-salon"
              >Contact Salon</Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function generateTimeSlots(openingHour: string, closingHour: string): string[] {
  const slots: string[] = [];
  const [openH] = openingHour.split(':').map(Number);
  const [closeH] = closingHour.split(':').map(Number);
  
  for (let hour = openH; hour < closeH; hour++) {
    const isPM = hour >= 12;
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const suffix = isPM ? 'PM' : 'AM';
    slots.push(`${displayHour}:00 ${suffix}`);
  }
  
  return slots;
}

function ServiceItem({ service, vendor }: { service: Service; vendor: Vendor }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<"home" | "instore">(
    service.serviceType === "home" ? "home" : "instore"
  );
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);

  const { data: blockedSlots = [] } = useQuery({
    queryKey: ["blocked-slots", vendor.id],
    queryFn: () => blockedSlotApi.getByVendorId(vendor.id),
    enabled: open,
  });

  useEffect(() => {
    paymentApi.getConfig()
      .then((config) => setRazorpayKeyId(config.keyId))
      .catch(() => setRazorpayKeyId(null));
  }, []);

  const handlePayment = async () => {
    if (!selectedDate || !selectedTime) return;
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to book an appointment",
        variant: "destructive",
      });
      return;
    }

    if (!razorpayKeyId) {
      toast({
        title: "Payment Not Available",
        description: "Payment gateway is not configured. Please contact support.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessingPayment(true);

    try {
      const order = await paymentApi.createOrder({
        vendorId: vendor.id,
        serviceId: service.id,
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
        price: service.price,
        serviceLocation: selectedLocation,
      });

      const options = {
        key: razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "BeautifyGo",
        description: `Booking: ${service.name} at ${vendor.salonName}`,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const verification = await paymentApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: order.bookingId,
            });

            if (verification.success) {
              setOpen(false);
              queryClient.invalidateQueries({ queryKey: ["bookings"] });
              toast({
                title: "Payment Successful!",
                description: `Your appointment for ${service.name} at ${vendor.salonName} has been confirmed.`,
              });
            }
          } catch (error: any) {
            toast({
              title: "Payment Verification Failed",
              description: error.message || "Please contact support",
              variant: "destructive",
            });
          } finally {
            setIsProcessingPayment(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#0F172A",
        },
        modal: {
          ondismiss: () => {
            setIsProcessingPayment(false);
            toast({
              title: "Payment Cancelled",
              description: "You cancelled the payment. Your booking was not confirmed.",
              variant: "destructive",
            });
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      setIsProcessingPayment(false);
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const allTimeSlots = generateTimeSlots(vendor.openingHour || "08:00", vendor.closingHour || "23:00");
  
  const getAvailableTimeSlots = () => {
    if (!selectedDate) return allTimeSlots;
    
    const selectedDateStr = format(selectedDate, "yyyy-MM-dd");
    const blockedTimesForDate = blockedSlots
      .filter(slot => slot.date === selectedDateStr)
      .map(slot => slot.time);
    
    return allTimeSlots.filter(time => !blockedTimesForDate.includes(time));
  };

  const availableTimeSlots = getAvailableTimeSlots();

  return (
    <div className="flex justify-between items-center p-4 border rounded-lg hover:border-primary/50 transition-colors bg-card" data-testid={`service-${service.id}`}>
      <div className="flex-1">
        <div className="flex justify-between items-start mb-1">
          <h4 className="font-medium text-lg">{service.name}</h4>
          <span className="font-bold text-lg">₹{service.price}</span>
        </div>
        <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
        <div className="flex gap-3 text-xs text-muted-foreground items-center">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {service.duration} mins</span>
          <span className="px-2 py-0.5 bg-secondary rounded-full text-secondary-foreground">{service.category}</span>
          <span className={`px-2 py-0.5 rounded-full flex items-center gap-1 ${
            service.serviceType === 'home' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
            service.serviceType === 'both' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
            'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
          }`}>
            {service.serviceType === 'home' ? <><Home className="w-3 h-3" /> Home</> : 
             service.serviceType === 'both' ? <><Home className="w-3 h-3" /> Home & In-Store</> : 
             <><Store className="w-3 h-3" /> In-Store</>}
          </span>
        </div>
      </div>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="ml-4" data-testid={`button-book-${service.id}`}>Book</Button>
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
              {availableTimeSlots.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No available time slots for this date. Please select another date.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {availableTimeSlots.map((time: string) => (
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
              )}
            </div>

            {service.serviceType === "both" && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Service Location</h4>
                <RadioGroup 
                  value={selectedLocation} 
                  onValueChange={(value: "home" | "instore") => setSelectedLocation(value)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="instore" id="instore" />
                    <Label htmlFor="instore" className="flex items-center gap-2 cursor-pointer">
                      <Store className="w-4 h-4" /> In-Store
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="home" id="home" />
                    <Label htmlFor="home" className="flex items-center gap-2 cursor-pointer">
                      <Home className="w-4 h-4" /> At Home
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            )}
            
            <div className="bg-secondary/30 p-4 rounded-lg mt-2 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Service</span>
                <span className="font-medium">{service.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Duration</span>
                <span className="font-medium">{service.duration} mins</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Location</span>
                <span className="font-medium flex items-center gap-1">
                  {selectedLocation === "home" ? <><Home className="w-3 h-3" /> At Home</> : <><Store className="w-3 h-3" /> In-Store</>}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>₹{service.price}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handlePayment} 
              disabled={!selectedTime || isProcessingPayment} 
              className="w-full"
              data-testid="button-confirm-booking"
            >
              {isProcessingPayment ? (
                "Processing..."
              ) : (
                <span className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" /> Pay ₹{service.price}
                </span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
