import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { bannerApi, type Banner } from "@/lib/api";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export function BannerCarousel() {
  const [, setLocation] = useLocation();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const { data: banners = [] } = useQuery({
    queryKey: ["banners", "active"],
    queryFn: () => bannerApi.getAll(true),
  });

  useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  useEffect(() => {
    if (!api || banners.length <= 1) return;

    const interval = setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => clearInterval(interval);
  }, [api, banners.length]);

  const scrollTo = useCallback(
    (index: number) => {
      api?.scrollTo(index);
    },
    [api]
  );

  if (banners.length === 0) {
    return null;
  }

  return (
    <div className="w-full" data-testid="banner-carousel">
      <Carousel
        setApi={setApi}
        opts={{
          loop: true,
          align: "start",
        }}
        className="w-full"
      >
        <CarouselContent>
          {banners.map((banner, index) => (
            <CarouselItem key={banner.id}>
              <div
                className="relative h-[300px] md:h-[400px] w-full cursor-pointer overflow-hidden rounded-2xl"
                onClick={() => setLocation(banner.link)}
                data-testid={`banner-slide-${index}`}
              >
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                  <h2 className="text-2xl md:text-4xl font-bold text-white font-serif drop-shadow-lg">
                    {banner.title}
                  </h2>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        
        {banners.length > 1 && (
          <>
            <CarouselPrevious
              className="left-4 bg-white/80 hover:bg-white border-none shadow-lg"
              data-testid="carousel-prev"
            />
            <CarouselNext
              className="right-4 bg-white/80 hover:bg-white border-none shadow-lg"
              data-testid="carousel-next"
            />
          </>
        )}
      </Carousel>

      {banners.length > 1 && (
        <div className="flex justify-center gap-2 mt-4" data-testid="carousel-dots">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300",
                current === index
                  ? "bg-primary w-6"
                  : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
              data-testid={`carousel-dot-${index}`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
