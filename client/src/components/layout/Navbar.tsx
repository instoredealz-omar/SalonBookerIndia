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
import { Menu, Search, Calendar, User as UserIcon, Scissors, LayoutDashboard, Home, Briefcase, Bell, LogOut, LogIn, UserPlus, Mail, Lock, Eye, EyeOff, Sparkles, CheckCircle2 } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [signupForm, setSignupForm] = useState({ 
    username: "", 
    password: "", 
    confirmPassword: "",
    name: "", 
    email: "", 
    role: "customer" as "customer" | "vendor" 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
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
      toast({ title: "Welcome back!", description: `Logged in as ${user.name}` });
      setShowAuthDialog(false);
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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (signupForm.password !== signupForm.confirmPassword) {
      toast({ title: "Passwords don't match", description: "Please make sure your passwords match", variant: "destructive" });
      return;
    }
    
    if (signupForm.password.length < 6) {
      toast({ title: "Password too short", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    
    setIsRegistering(true);
    try {
      const user = await authApi.register({
        username: signupForm.username,
        password: signupForm.password,
        name: signupForm.name,
        email: signupForm.email,
        role: signupForm.role,
      });
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast({ title: "Welcome to BeautifyGo!", description: `Account created successfully` });
      setShowAuthDialog(false);
      setSignupForm({ username: "", password: "", confirmPassword: "", name: "", email: "", role: "customer" });
      if (user.role === "vendor") {
        setLocation("/vendor");
      }
    } catch (error: any) {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
    } finally {
      setIsRegistering(false);
    }
  };

  const openAuthDialog = (tab: "login" | "signup") => {
    setAuthTab(tab);
    setShowAuthDialog(true);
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
              <span className="font-serif text-xl font-bold tracking-tight">BeautifyGo</span>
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
                  <>
                    <DropdownMenuItem onClick={() => openAuthDialog("login")} className="cursor-pointer" data-testid="menu-login">
                      <LogIn className="mr-2 h-4 w-4" />
                      <span>Log in</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openAuthDialog("signup")} className="cursor-pointer" data-testid="menu-signup">
                      <UserPlus className="mr-2 h-4 w-4" />
                      <span>Sign up</span>
                    </DropdownMenuItem>
                  </>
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
                    <>
                      <button onClick={() => openAuthDialog("login")} className="text-lg font-medium text-left flex items-center gap-2">
                        <LogIn className="w-5 h-5" /> Log in
                      </button>
                      <button onClick={() => openAuthDialog("signup")} className="text-lg font-medium text-primary text-left flex items-center gap-2">
                        <UserPlus className="w-5 h-5" /> Sign up
                      </button>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md border-t z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-safe">
        <div className="h-16 flex items-center justify-around px-2">
          {!isVendor && !isAdmin ? (
            <>
              <Link href="/" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-home">
                <Home className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Home</span>
              </Link>
              <Link href="/search" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/search' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-explore">
                <Search className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Explore</span>
              </Link>
              <Link href="/bookings" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/bookings' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-bookings">
                <Calendar className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Bookings</span>
              </Link>
              <Link href="/profile" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/profile' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-profile">
                <UserIcon className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Profile</span>
              </Link>
            </>
          ) : isVendor ? (
            <>
              <Link href="/vendor" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/vendor' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-vendor-dashboard">
                <LayoutDashboard className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Dashboard</span>
              </Link>
              <Link href="/vendor/calendar" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/vendor/calendar' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-vendor-calendar">
                <Calendar className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Calendar</span>
              </Link>
              <Link href="/vendor/services" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/vendor/services' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-vendor-services">
                <Briefcase className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Services</span>
              </Link>
              <Link href="/vendor/promotions" className={`flex flex-col items-center justify-center flex-1 h-full py-2 touch-target transition-colors active:scale-95 ${location === '/vendor/promotions' ? 'text-primary' : 'text-muted-foreground'}`} data-testid="nav-vendor-promotions">
                <Sparkles className="w-6 h-6 mb-0.5" />
                <span className="text-[11px] font-medium">Promos</span>
              </Link>
            </>
          ) : null}
        </div>
      </div>

      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="sm:max-w-[480px] p-0 gap-0 overflow-hidden">
          <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background p-6 pb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Scissors className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold">BeautifyGo</h2>
                <p className="text-xs text-muted-foreground">Your beauty marketplace</p>
              </div>
            </div>
          </div>
          
          <Tabs value={authTab} onValueChange={(v) => setAuthTab(v as "login" | "signup")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b bg-transparent h-12">
              <TabsTrigger 
                value="login" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                data-testid="tab-login"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Log in
              </TabsTrigger>
              <TabsTrigger 
                value="signup" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                data-testid="tab-signup"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Sign up
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="p-6 pt-5 mt-0">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-username">Username</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-username"
                      className="pl-10"
                      data-testid="input-login-username"
                      value={loginForm.username}
                      onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                      placeholder="Enter your username"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      className="pl-10 pr-10"
                      data-testid="input-login-password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isLoggingIn} data-testid="button-login-submit">
                  {isLoggingIn ? "Logging in..." : "Log in"}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <button 
                    type="button" 
                    onClick={() => setAuthTab("signup")} 
                    className="text-primary hover:underline font-medium"
                  >
                    Sign up
                  </button>
                </p>
              </form>
            </TabsContent>
            
            <TabsContent value="signup" className="p-6 pt-5 mt-0">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <Input
                      id="signup-name"
                      data-testid="input-signup-name"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-username">Username</Label>
                    <Input
                      id="signup-username"
                      data-testid="input-signup-username"
                      value={signupForm.username}
                      onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
                      placeholder="johndoe"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      type="email"
                      className="pl-10"
                      data-testid="input-signup-email"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        className="pr-10"
                        data-testid="input-signup-password"
                        value={signupForm.password}
                        onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                        placeholder="Min. 6 characters"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm">Confirm</Label>
                    <Input
                      id="signup-confirm"
                      type={showPassword ? "text" : "password"}
                      data-testid="input-signup-confirm"
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      placeholder="Confirm password"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label>I want to</Label>
                  <RadioGroup 
                    value={signupForm.role} 
                    onValueChange={(v) => setSignupForm({ ...signupForm, role: v as "customer" | "vendor" })}
                    className="grid grid-cols-2 gap-3"
                  >
                    <div className={`relative flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${signupForm.role === "customer" ? "border-primary bg-primary/5" : "border-muted hover:border-muted-foreground/30"}`}>
                      <RadioGroupItem value="customer" id="customer" className="sr-only" />
                      <label htmlFor="customer" className="flex items-center gap-2 cursor-pointer w-full">
                        <Search className="w-4 h-4 text-primary" />
                        <div>
                          <div className="font-medium text-sm">Book Services</div>
                          <div className="text-xs text-muted-foreground">Find salons</div>
                        </div>
                      </label>
                      {signupForm.role === "customer" && <CheckCircle2 className="w-4 h-4 text-primary absolute top-2 right-2" />}
                    </div>
                    <div className={`relative flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${signupForm.role === "vendor" ? "border-primary bg-primary/5" : "border-muted hover:border-muted-foreground/30"}`}>
                      <RadioGroupItem value="vendor" id="vendor" className="sr-only" />
                      <label htmlFor="vendor" className="flex items-center gap-2 cursor-pointer w-full">
                        <Briefcase className="w-4 h-4 text-primary" />
                        <div>
                          <div className="font-medium text-sm">List My Salon</div>
                          <div className="text-xs text-muted-foreground">Get bookings</div>
                        </div>
                      </label>
                      {signupForm.role === "vendor" && <CheckCircle2 className="w-4 h-4 text-primary absolute top-2 right-2" />}
                    </div>
                  </RadioGroup>
                </div>
                
                <Button type="submit" className="w-full" disabled={isRegistering} data-testid="button-signup-submit">
                  {isRegistering ? "Creating account..." : "Create account"}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button 
                    type="button" 
                    onClick={() => setAuthTab("login")} 
                    className="text-primary hover:underline font-medium"
                  >
                    Log in
                  </button>
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}
