import { Navbar } from "./Navbar";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      <main>{children}</main>
      <footer className="bg-muted/30 border-t py-12 mt-24">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-serif text-lg font-bold mb-4">GlowScout</h3>
            <p className="text-muted-foreground text-sm">
              Connecting you with the best beauty professionals in your city.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4">For Customers</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Find a Salon</li>
              <li>Book an Appointment</li>
              <li>Gift Cards</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">For Vendors</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>List Your Business</li>
              <li>Vendor Dashboard</li>
              <li>Success Stories</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
