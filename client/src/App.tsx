import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/AuthContext";
import { BookingReminderProvider } from "@/components/BookingReminderProvider";
import { ProtectedRoute, AuthRedirect, PublicRoute, CustomerPublicRoute } from "@/components/ProtectedRoute";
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
      {/* Customer/Public Routes - Vendors and Admins are redirected to their dashboards */}
      <Route path="/">
        <CustomerPublicRoute>
          <Home />
        </CustomerPublicRoute>
      </Route>
      <Route path="/login">
        <AuthRedirect>
          <LoginPage />
        </AuthRedirect>
      </Route>
      <Route path="/register">
        <AuthRedirect>
          <RegisterPage />
        </AuthRedirect>
      </Route>
      <Route path="/search">
        <PublicRoute>
          <SearchResults />
        </PublicRoute>
      </Route>
      <Route path="/salon/:id">
        <PublicRoute>
          <SalonDetails />
        </PublicRoute>
      </Route>
      
      {/* Customer Routes - Only customers can access */}
      <Route path="/bookings">
        <ProtectedRoute allowedRoles={["customer"]}>
          <MyBookings />
        </ProtectedRoute>
      </Route>
      <Route path="/reviews">
        <ProtectedRoute allowedRoles={["customer"]}>
          <ReviewsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/reviews/:id">
        <ProtectedRoute allowedRoles={["customer"]}>
          <ReviewsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/notifications">
        <ProtectedRoute allowedRoles={["customer"]}>
          <NotificationsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/profile">
        <ProtectedRoute allowedRoles={["customer"]}>
          <ProfileSettings />
        </ProtectedRoute>
      </Route>
      
      {/* Vendor Routes - Only vendors can access */}
      <Route path="/vendor">
        <ProtectedRoute allowedRoles={["vendor"]}>
          <VendorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/vendor/bookings">
        <ProtectedRoute allowedRoles={["vendor"]}>
          <VendorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/vendor/services">
        <ProtectedRoute allowedRoles={["vendor"]}>
          <VendorServices />
        </ProtectedRoute>
      </Route>
      <Route path="/vendor/calendar">
        <ProtectedRoute allowedRoles={["vendor"]}>
          <VendorCalendar />
        </ProtectedRoute>
      </Route>
      <Route path="/vendor/promotions">
        <ProtectedRoute allowedRoles={["vendor"]}>
          <VendorPromotions />
        </ProtectedRoute>
      </Route>
      <Route path="/vendor/insights">
        <ProtectedRoute allowedRoles={["vendor"]}>
          <VendorInsights />
        </ProtectedRoute>
      </Route>
      
      {/* Admin Routes - Only admins can access */}
      <Route path="/admin">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BookingReminderProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </BookingReminderProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
