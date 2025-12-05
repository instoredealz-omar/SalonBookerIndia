import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Clock, TrendingUp, Users, DollarSign, Star, BarChart2, RefreshCw, Crown, Check } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorApi, vendorInsightsApi, type VendorInsights } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/AuthContext";

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', '#8884d8', '#82ca9d', '#ffc658'];

const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    features: ["Basic dashboard", "View bookings", "Customer reviews"],
  },
  {
    id: "basic",
    name: "Basic Analytics",
    price: 49900,
    features: ["Peak hours analysis", "Top services report", "Monthly trends", "Email support"],
  },
  {
    id: "pro",
    name: "Pro Insights",
    price: 99900,
    features: ["Everything in Basic", "Customer retention score", "Revenue analytics", "Competitive insights", "Priority support"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 199900,
    features: ["Everything in Pro", "Custom reports", "API access", "Dedicated account manager", "White-label options"],
  },
];

export default function VendorInsightsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: "Logged out successfully" });
      setLocation("/login");
    } catch (error) {
      toast({ title: "Failed to log out", variant: "destructive" });
    }
  };

  const { data: vendor } = useQuery({
    queryKey: ["vendor", "current", user?.id],
    queryFn: () => user ? vendorApi.getByUserId(user.id) : Promise.resolve(undefined),
    enabled: !!user?.id,
  });

  const { data: insights, isLoading } = useQuery({
    queryKey: ["vendor", "insights"],
    queryFn: () => vendorInsightsApi.getInsights(),
    enabled: !!vendor,
  });

  const subscribeMutation = useMutation({
    mutationFn: ({ planType, price }: { planType: string; price: number }) =>
      vendorInsightsApi.subscribePlan(planType, price),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor", "insights"] });
      toast({ title: "Plan Updated", description: "Your subscription has been updated successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const currentPlan = insights?.plan?.planType || "free";
  const hasProAccess = ["pro", "enterprise"].includes(currentPlan);
  const hasBasicAccess = ["basic", "pro", "enterprise"].includes(currentPlan);

  if (!user || !vendor) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="font-serif text-3xl font-bold mb-4">Vendor Insights</h1>
          <p className="text-muted-foreground mb-4">Please log in with a vendor account to view insights.</p>
          <Link href="/login">
            <Button data-testid="button-login">Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center font-serif font-bold text-white">
              V
            </div>
            <span className="font-bold text-lg">Vendor Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/vendor" className="text-sm font-medium text-muted-foreground hover:text-foreground">Dashboard</Link>
            <Link href="/vendor/calendar" className="text-sm font-medium text-muted-foreground hover:text-foreground">Calendar</Link>
            <Link href="/vendor/services" className="text-sm font-medium text-muted-foreground hover:text-foreground">Services</Link>
            <Link href="/vendor/promotions" className="text-sm font-medium text-muted-foreground hover:text-foreground">Promotions</Link>
            <Link href="/vendor/insights" className="text-sm font-medium text-foreground">Insights</Link>
            <span className="h-4 w-px bg-border"></span>
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-vendor-logout">Log Out</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold">Business Insights</h1>
            <p className="text-muted-foreground">Analyze your performance and grow your business</p>
          </div>
          <Badge variant={hasProAccess ? "default" : "secondary"} className="gap-1">
            <Crown className="w-3 h-3" />
            {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} Plan
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            <TabsTrigger value="plans" data-testid="tab-plans">Upgrade</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {isLoading ? (
              <div className="grid md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-total-revenue">
                        ₹{(insights?.totalRevenue || 0).toLocaleString()}
                      </div>
                      <p className="text-xs text-muted-foreground">From {insights?.totalBookings || 0} bookings</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Avg. Booking Value</CardTitle>
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-avg-booking">
                        ₹{(insights?.avgBookingValue || 0).toLocaleString()}
                      </div>
                      <p className="text-xs text-muted-foreground">Per completed booking</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-total-customers">
                        {insights?.totalCustomers || 0}
                      </div>
                      <p className="text-xs text-muted-foreground">{insights?.repeatCustomers || 0} repeat customers</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Retention Score</CardTitle>
                      <RefreshCw className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-retention-score">
                        {hasProAccess ? `${insights?.retentionScore || 0}%` : (
                          <span className="text-muted-foreground text-lg">Pro only</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Customer return rate</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Peak Hours</CardTitle>
                      <CardDescription>When your customers book the most</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {hasBasicAccess ? (
                        <div className="space-y-3">
                          {(insights?.peakHours || []).map((hour, idx) => (
                            <div key={hour} className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                                {idx + 1}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">{hour}</div>
                                <Progress value={100 - idx * 20} className="h-2 mt-1" />
                              </div>
                            </div>
                          ))}
                          {(insights?.peakHours || []).length === 0 && (
                            <p className="text-muted-foreground text-center py-4">Not enough data yet</p>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                          <p className="text-muted-foreground mb-4">Upgrade to Basic or higher to see peak hours</p>
                          <Button onClick={() => subscribeMutation.mutate({ planType: "basic", price: 49900 })}>
                            Upgrade Now
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Top Services</CardTitle>
                      <CardDescription>Your most popular offerings</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {hasBasicAccess ? (
                        <div className="space-y-3">
                          {(insights?.topServices || []).map((service, idx) => (
                            <div key={service.name} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                                  {idx + 1}
                                </div>
                                <span className="font-medium">{service.name}</span>
                              </div>
                              <Badge variant="secondary">{service.bookings} bookings</Badge>
                            </div>
                          ))}
                          {(insights?.topServices || []).length === 0 && (
                            <p className="text-muted-foreground text-center py-4">Not enough data yet</p>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Star className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                          <p className="text-muted-foreground mb-4">Upgrade to Basic or higher to see top services</p>
                          <Button onClick={() => subscribeMutation.mutate({ planType: "basic", price: 49900 })}>
                            Upgrade Now
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Trend</CardTitle>
                  <CardDescription>Bookings over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {hasBasicAccess ? (
                    <div className="h-[300px]">
                      {(insights?.monthlyTrend || []).length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={insights?.monthlyTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip />
                            <Line type="monotone" dataKey="bookings" stroke="hsl(var(--primary))" strokeWidth={2} />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          Not enough data to display trends
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <BarChart2 className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground mb-4">Upgrade to see monthly trends</p>
                      <Button onClick={() => subscribeMutation.mutate({ planType: "basic", price: 49900 })}>
                        Upgrade Now
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Service Distribution</CardTitle>
                  <CardDescription>Breakdown by service type</CardDescription>
                </CardHeader>
                <CardContent>
                  {hasProAccess ? (
                    <div className="h-[300px]">
                      {(insights?.topServices || []).length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={insights?.topServices}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="bookings"
                            >
                              {(insights?.topServices || []).map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          Not enough data to display distribution
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground mb-4">Upgrade to Pro to see service distribution</p>
                      <Button onClick={() => subscribeMutation.mutate({ planType: "pro", price: 99900 })}>
                        Upgrade to Pro
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="plans" className="space-y-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="font-serif text-2xl font-bold mb-2">Choose Your Plan</h2>
              <p className="text-muted-foreground">
                Unlock powerful insights to grow your business. No payment gateway required - we'll add it to your commission settlement.
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              {plans.map((plan) => {
                const isCurrentPlan = currentPlan === plan.id;
                const isPlanHigher = plans.findIndex(p => p.id === plan.id) > plans.findIndex(p => p.id === currentPlan);
                
                return (
                  <Card 
                    key={plan.id} 
                    className={`relative ${isCurrentPlan ? 'border-primary' : ''}`}
                    data-testid={`plan-card-${plan.id}`}
                  >
                    {isCurrentPlan && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-primary">Current Plan</Badge>
                      </div>
                    )}
                    <CardHeader className="text-center">
                      <CardTitle>{plan.name}</CardTitle>
                      <div className="mt-4">
                        <span className="text-3xl font-bold">₹{(plan.price / 100).toLocaleString()}</span>
                        {plan.price > 0 && <span className="text-muted-foreground">/month</span>}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Button 
                        className="w-full" 
                        variant={isCurrentPlan ? "outline" : "default"}
                        disabled={isCurrentPlan || !isPlanHigher || subscribeMutation.isPending}
                        onClick={() => subscribeMutation.mutate({ planType: plan.id, price: plan.price })}
                        data-testid={`button-select-${plan.id}`}
                      >
                        {isCurrentPlan ? "Current" : isPlanHigher ? "Upgrade" : "Included"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
