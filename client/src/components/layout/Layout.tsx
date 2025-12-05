import { Navbar } from "./Navbar";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      <main className="pb-20 md:pb-0">{children}</main>
      <footer className="bg-muted/30 border-t py-8 md:py-12 mt-12 md:mt-24 mb-20 md:mb-0">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          <div className="col-span-2 md:col-span-1">
            <h3 className="font-serif text-lg font-bold mb-3 md:mb-4">GlowScout</h3>
            <p className="text-muted-foreground text-sm">
              Connecting you with the best beauty professionals in your city.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-3 md:mb-4 text-sm md:text-base">For Customers</h4>
            <ul className="space-y-2 text-xs md:text-sm text-muted-foreground">
              <li>Find a Salon</li>
              <li>Book an Appointment</li>
              <li>Gift Cards</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3 md:mb-4 text-sm md:text-base">For Vendors</h4>
            <ul className="space-y-2 text-xs md:text-sm text-muted-foreground">
              <li>List Your Business</li>
              <li>Vendor Dashboard</li>
              <li>Success Stories</li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h4 className="font-medium mb-3 md:mb-4 text-sm md:text-base">Legal</h4>
            <ul className="space-y-2 text-xs md:text-sm text-muted-foreground">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
