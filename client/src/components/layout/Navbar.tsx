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
import { Menu, Search, Calendar, User as UserIcon, Scissors, LayoutDashboard, Home, Briefcase, Bell } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { currentUser } from "@/lib/mockData";

export function Navbar() {
  const [location] = useLocation();
  
  // Check active role based on path
  const isVendor = location.startsWith("/vendor");
  const isAdmin = location.startsWith("/admin");

  return (
    <>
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
              <>
               <Link href="/vendor/bookings">
                 <a className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                   <Calendar className="w-4 h-4" /> Manage Bookings
                 </a>
               </Link>
               <Link href="/vendor/calendar">
                 <a className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                   <Calendar className="w-4 h-4" /> Calendar
                 </a>
               </Link>
             </>
            )}
            
            {/* Notification Bell */}
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-background"></span>
              </Button>
            </Link>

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
                <Link href="/profile">
                  <DropdownMenuItem className="cursor-pointer">
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                </Link>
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
                  <Link href="/notifications">
                     <a className="text-lg font-medium flex items-center justify-between">
                       Notifications
                       <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">2 new</span>
                     </a>
                  </Link>
                  <div className="h-px bg-border my-2" />
                  <Link href="/profile">
                    <a className="text-lg font-medium">Profile & Settings</a>
                  </Link>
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

      {/* Mobile Bottom Nav (Only visible on small screens) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t z-50 h-16 flex items-center justify-around px-2 shadow-lg pb-safe">
        {!isVendor && !isAdmin ? (
          <>
            <Link href="/">
              <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}>
                <Home className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Home</span>
              </a>
            </Link>
            <Link href="/search">
              <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/search' ? 'text-primary' : 'text-muted-foreground'}`}>
                <Search className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Explore</span>
              </a>
            </Link>
            <Link href="/bookings">
              <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/bookings' ? 'text-primary' : 'text-muted-foreground'}`}>
                <Calendar className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Bookings</span>
              </a>
            </Link>
            <Link href="/profile">
              <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/profile' ? 'text-primary' : 'text-muted-foreground'}`}>
                <UserIcon className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Profile</span>
              </a>
            </Link>
          </>
        ) : isVendor ? (
          <>
            <Link href="/vendor">
              <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/vendor' ? 'text-primary' : 'text-muted-foreground'}`}>
                <LayoutDashboard className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Dash</span>
              </a>
            </Link>
            <Link href="/vendor/calendar">
              <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/vendor/calendar' ? 'text-primary' : 'text-muted-foreground'}`}>
                <Calendar className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Calendar</span>
              </a>
            </Link>
            <Link href="/vendor/services">
               <a className={`flex flex-col items-center justify-center w-full h-full ${location === '/vendor/services' ? 'text-primary' : 'text-muted-foreground'}`}>
                <Briefcase className="w-5 h-5 mb-1" />
                <span className="text-[10px]">Services</span>
              </a>
            </Link>
          </>
        ) : null}
      </div>
    </>
  );
}
