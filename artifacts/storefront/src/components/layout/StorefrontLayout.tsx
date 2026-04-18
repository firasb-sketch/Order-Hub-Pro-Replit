import { Link, useLocation } from "wouter";
import { ShoppingCart, Globe, Sun, Moon, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { useState } from "react";

interface StorefrontLayoutProps {
  children: React.ReactNode;
  tenantSlug?: string;
  tenantName?: string;
  backHref?: string;
}

export function StorefrontLayout({ children, tenantSlug, tenantName, backHref }: StorefrontLayoutProps) {
  const { items } = useCart();
  const { language, setLanguage } = useI18n();
  const [dark, setDark] = useState(false);
  const [, navigate] = useLocation();

  const toggleDark = () => {
    setDark(!dark);
    document.documentElement.classList.toggle("dark");
  };

  const cartCount = items.reduce((s, i) => s + i.quantity, 0);
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="min-h-screen bg-background" dir={language === "ar" ? "rtl" : "ltr"}>
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {backHref && (
              <Button variant="ghost" size="icon" onClick={() => navigate(backHref)}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
            )}
            <Link href={`${base}/`} className="font-bold text-xl text-primary">
              {tenantName || "FoodHub"}
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleDark} title="Toggle dark mode">
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "ar" : "en")}
              className="font-medium"
            >
              <Globe className="w-4 h-4 mr-1" />
              {language === "en" ? "عربي" : "EN"}
            </Button>
            {tenantSlug && (
              <Button variant="outline" size="sm" className="relative" asChild>
                <Link href={`${base}/restaurant/${tenantSlug}/cart`}>
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Cart
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t bg-card mt-16 py-8">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>FoodHub — Multi-tenant ordering platform</span>
          <Link href={`${base}/admin`} className="hover:text-primary transition-colors">
            Admin
          </Link>
        </div>
      </footer>
    </div>
  );
}
