import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import SearchResults from "@/pages/search-results";
import MyBookings from "@/pages/my-bookings";
import SalonDetails from "@/pages/salon-details";
import ReviewsPage from "@/pages/reviews";
import NotificationsPage from "@/pages/notifications";
import ProfileSettings from "@/pages/profile";

import VendorDashboard from "@/pages/vendor-dashboard";
import VendorServices from "@/pages/vendor-services";
import VendorCalendar from "@/pages/vendor-calendar";
import VendorPromotions from "@/pages/vendor-promotions";
import VendorInsights from "@/pages/vendor-insights";
import AdminDashboard from "@/pages/admin-dashboard";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/search" component={SearchResults} />
      <Route path="/bookings" component={MyBookings} />
      <Route path="/salon/:id" component={SalonDetails} />
      <Route path="/reviews" component={ReviewsPage} />
      <Route path="/reviews/:id" component={ReviewsPage} />
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/profile" component={ProfileSettings} />
      
      {/* Vendor Routes */}
      <Route path="/vendor" component={VendorDashboard} />
      <Route path="/vendor/bookings" component={VendorDashboard} />
      <Route path="/vendor/services" component={VendorServices} />
      <Route path="/vendor/calendar" component={VendorCalendar} />
      <Route path="/vendor/promotions" component={VendorPromotions} />
      <Route path="/vendor/insights" component={VendorInsights} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} /> 
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
