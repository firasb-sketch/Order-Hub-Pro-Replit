import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/lib/i18n";
import { CartProvider } from "@/lib/cart";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/storefront/HomePage";
import RestaurantPage from "@/pages/storefront/RestaurantPage";
import CartPage from "@/pages/storefront/CartPage";
import CheckoutPage from "@/pages/storefront/CheckoutPage";
import OrderTrackingPage from "@/pages/storefront/OrderTrackingPage";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminTenants from "@/pages/admin/Tenants";
import AdminTenantDetail from "@/pages/admin/TenantDetail";
import AdminBranches from "@/pages/admin/Branches";
import AdminBranchDetail from "@/pages/admin/BranchDetail";
import AdminMenu from "@/pages/admin/Menu";
import AdminFeatureFlags from "@/pages/admin/FeatureFlags";
import AdminTheme from "@/pages/admin/Theme";
import AdminOrders from "@/pages/admin/Orders";
import AdminGenerate from "@/pages/admin/Generate";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Storefront */}
      <Route path="/" component={HomePage} />
      <Route path="/restaurant/:tenantSlug" component={RestaurantPage} />
      <Route path="/restaurant/:tenantSlug/cart" component={CartPage} />
      <Route path="/restaurant/:tenantSlug/checkout" component={CheckoutPage} />
      <Route path="/restaurant/:tenantSlug/order/:orderId" component={OrderTrackingPage} />

      {/* Admin */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/tenants" component={AdminTenants} />
      <Route path="/admin/tenants/:tenantId" component={AdminTenantDetail} />
      <Route path="/admin/tenants/:tenantId/branches" component={AdminBranches} />
      <Route path="/admin/tenants/:tenantId/branches/:branchId" component={AdminBranchDetail} />
      <Route path="/admin/tenants/:tenantId/menu" component={AdminMenu} />
      <Route path="/admin/tenants/:tenantId/feature-flags" component={AdminFeatureFlags} />
      <Route path="/admin/tenants/:tenantId/theme" component={AdminTheme} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/generate" component={AdminGenerate} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <CartProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
          </CartProvider>
        </I18nProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
