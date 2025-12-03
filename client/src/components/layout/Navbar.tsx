import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Menu, Search, Calendar, User as UserIcon, Scissors, LayoutDashboard } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { currentUser } from "@/lib/mockData";

export function Navbar() {
  const [location] = useLocation();
  
  // Check active role based on path
  const isVendor = location.startsWith("/vendor");
  const isAdmin = location.startsWith("/admin");

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Link href="/">
            <a className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Scissors className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight">GlowScout</span>
            </a>
          </Link>
          
          {/* Role Badges (Mocking the portal switching) */}
          <div className="hidden md:flex gap-2 ml-6">
            <Link href="/">
              <a className={`text-xs px-2 py-1 rounded-full transition-colors ${!isVendor && !isAdmin ? 'bg-primary/20 text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
                Customer
              </a>
            </Link>
            <Link href="/vendor">
              <a className={`text-xs px-2 py-1 rounded-full transition-colors ${isVendor ? 'bg-primary/20 text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
                Vendor
              </a>
            </Link>
            <Link href="/admin">
              <a className={`text-xs px-2 py-1 rounded-full transition-colors ${isAdmin ? 'bg-primary/20 text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted'}`}>
                Admin
              </a>
            </Link>
          </div>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {!isVendor && !isAdmin && (
            <>
              <Link href="/search">
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Search className="w-4 h-4" /> Explore
                </a>
              </Link>
              <Link href="/bookings">
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> My Bookings
                </a>
              </Link>
            </>
          )}
          
          {isVendor && (
             <Link href="/vendor/bookings">
             <a className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
               <Calendar className="w-4 h-4" /> Manage Bookings
             </a>
           </Link>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                  <AvatarFallback>PS</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {currentUser.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="flex flex-col gap-4 mt-8">
                <Link href="/">
                  <a className="text-lg font-medium">Home</a>
                </Link>
                <Link href="/search">
                  <a className="text-lg font-medium">Explore Salons</a>
                </Link>
                <Link href="/bookings">
                  <a className="text-lg font-medium">My Bookings</a>
                </Link>
                <div className="h-px bg-border my-2" />
                <Link href="/vendor">
                  <a className="text-lg font-medium text-muted-foreground">Vendor Portal</a>
                </Link>
                <Link href="/admin">
                  <a className="text-lg font-medium text-muted-foreground">Admin Panel</a>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
