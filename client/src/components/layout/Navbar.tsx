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
import { Menu, Search, Calendar, User as UserIcon, Scissors, LayoutDashboard, Home, Briefcase, Bell, LogOut, LogIn } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const { data: user } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authApi.me(),
  });
  
  const isVendor = location.startsWith("/vendor");
  const isAdmin = location.startsWith("/admin");

  const handleLogout = async () => {
    try {
      await authApi.logout();
      queryClient.clear();
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast({ title: "Logged out successfully" });
      setLocation("/");
    } catch (error) {
      toast({ title: "Failed to log out", variant: "destructive" });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const user = await authApi.login(loginForm.username, loginForm.password);
      queryClient.clear();
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast({ title: "Logged in successfully" });
      setShowLoginDialog(false);
      setLoginForm({ username: "", password: "" });
      if (user.role === "vendor") {
        setLocation("/vendor");
      } else if (user.role === "admin") {
        setLocation("/admin");
      }
    } catch (error: any) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Scissors className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight">GlowScout</span>
            </Link>
            
            <div className="hidden md:flex gap-2 ml-6">
              <Link 
                href="/" 
                className={`text-xs px-2 py-1 rounded-full transition-colors ${!isVendor && !isAdmin ? 'bg-primary/20 text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted'}`}
              >
                Customer
              </Link>
              <Link 
                href="/vendor" 
                className={`text-xs px-2 py-1 rounded-full transition-colors ${isVendor ? 'bg-primary/20 text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted'}`}
              >
                Vendor
              </Link>
              <Link 
                href="/admin" 
                className={`text-xs px-2 py-1 rounded-full transition-colors ${isAdmin ? 'bg-primary/20 text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted'}`}
              >
                Admin
              </Link>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {!isVendor && !isAdmin && (
              <>
                <Link href="/search" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Search className="w-4 h-4" /> Explore
                </Link>
                <Link href="/bookings" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> My Bookings
                </Link>
              </>
            )}
            
            {isVendor && (
              <>
                <Link href="/vendor/bookings" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> Manage Bookings
                </Link>
                <Link href="/vendor/calendar" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> Calendar
                </Link>
              </>
            )}
            
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-background"></span>
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="avatar-menu">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.avatar || undefined} alt={user?.name || "User"} />
                    <AvatarFallback>{user?.name?.charAt(0) || "G"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none" data-testid="user-name">{user?.name || "Guest"}</p>
                    <p className="text-xs leading-none text-muted-foreground" data-testid="user-email">
                      {user?.email || "Not logged in"}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user ? (
                  <>
                    <Link href="/profile">
                      <DropdownMenuItem className="cursor-pointer" data-testid="menu-profile">
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </DropdownMenuItem>
                    </Link>
                    {user.role === "vendor" && (
                      <Link href="/vendor">
                        <DropdownMenuItem className="cursor-pointer" data-testid="menu-vendor-dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Vendor Dashboard</span>
                        </DropdownMenuItem>
                      </Link>
                    )}
                    {user.role === "admin" && (
                      <Link href="/admin">
                        <DropdownMenuItem className="cursor-pointer" data-testid="menu-admin-dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Admin Dashboard</span>
                        </DropdownMenuItem>
                      </Link>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600" data-testid="menu-logout">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem onClick={() => setShowLoginDialog(true)} className="cursor-pointer" data-testid="menu-login">
                    <LogIn className="mr-2 h-4 w-4" />
                    <span>Log in</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col gap-4 mt-8">
                  {user && (
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatar || undefined} />
                        <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.role}</p>
                      </div>
                    </div>
                  )}
                  <Link href="/" className="text-lg font-medium">Home</Link>
                  <Link href="/search" className="text-lg font-medium">Explore Salons</Link>
                  <Link href="/bookings" className="text-lg font-medium">My Bookings</Link>
                  <Link href="/notifications" className="text-lg font-medium flex items-center justify-between">
                    Notifications
                    <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">2 new</span>
                  </Link>
                  <div className="h-px bg-border my-2" />
                  <Link href="/profile" className="text-lg font-medium">Profile & Settings</Link>
                  <Link href="/vendor" className="text-lg font-medium text-muted-foreground">Vendor Portal</Link>
                  <Link href="/admin" className="text-lg font-medium text-muted-foreground">Admin Panel</Link>
                  <div className="h-px bg-border my-2" />
                  {user ? (
                    <button onClick={handleLogout} className="text-lg font-medium text-red-600 text-left flex items-center gap-2">
                      <LogOut className="w-5 h-5" /> Log out
                    </button>
                  ) : (
                    <button onClick={() => setShowLoginDialog(true)} className="text-lg font-medium text-left flex items-center gap-2">
                      <LogIn className="w-5 h-5" /> Log in
                    </button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t z-50 h-16 flex items-center justify-around px-2 shadow-lg pb-safe">
        {!isVendor && !isAdmin ? (
          <>
            <Link href="/" className={`flex flex-col items-center justify-center w-full h-full ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}>
              <Home className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Home</span>
            </Link>
            <Link href="/search" className={`flex flex-col items-center justify-center w-full h-full ${location === '/search' ? 'text-primary' : 'text-muted-foreground'}`}>
              <Search className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Explore</span>
            </Link>
            <Link href="/bookings" className={`flex flex-col items-center justify-center w-full h-full ${location === '/bookings' ? 'text-primary' : 'text-muted-foreground'}`}>
              <Calendar className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Bookings</span>
            </Link>
            <Link href="/profile" className={`flex flex-col items-center justify-center w-full h-full ${location === '/profile' ? 'text-primary' : 'text-muted-foreground'}`}>
              <UserIcon className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Profile</span>
            </Link>
          </>
        ) : isVendor ? (
          <>
            <Link href="/vendor" className={`flex flex-col items-center justify-center w-full h-full ${location === '/vendor' ? 'text-primary' : 'text-muted-foreground'}`}>
              <LayoutDashboard className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Dash</span>
            </Link>
            <Link href="/vendor/calendar" className={`flex flex-col items-center justify-center w-full h-full ${location === '/vendor/calendar' ? 'text-primary' : 'text-muted-foreground'}`}>
              <Calendar className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Calendar</span>
            </Link>
            <Link href="/vendor/services" className={`flex flex-col items-center justify-center w-full h-full ${location === '/vendor/services' ? 'text-primary' : 'text-muted-foreground'}`}>
              <Briefcase className="w-5 h-5 mb-1" />
              <span className="text-[10px]">Services</span>
            </Link>
          </>
        ) : null}
      </div>

      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Log in to GlowScout</DialogTitle>
            <DialogDescription>
              Enter your credentials to access your account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogin} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                data-testid="input-username"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                placeholder="Enter your username"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                data-testid="input-password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Enter your password"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowLoginDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoggingIn} data-testid="button-login">
                {isLoggingIn ? "Logging in..." : "Log in"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
