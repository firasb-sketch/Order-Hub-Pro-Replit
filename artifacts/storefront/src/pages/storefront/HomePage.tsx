import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { MapPin, Clock, Star, ChevronRight } from "lucide-react";
import { StorefrontLayout } from "@/components/layout/StorefrontLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, type Tenant } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const FOOD_IMAGES: Record<string, string> = {
  "burger-palace": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
  "saffron-kitchen": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
  "the-coffee-house": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
};

const CATEGORIES: Record<string, string[]> = {
  "burger-palace": ["Burgers", "American", "Fast Food"],
  "saffron-kitchen": ["Middle Eastern", "Grills", "Traditional"],
  "the-coffee-house": ["Coffee", "Cafe", "Pastries"],
};

const RATINGS: Record<string, number> = {
  "burger-palace": 4.7,
  "saffron-kitchen": 4.9,
  "the-coffee-house": 4.5,
};

export default function HomePage() {
  const { t, language } = useI18n();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const { data: tenants, isLoading } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => apiFetch<Tenant[]>("/tenants"),
  });

  return (
    <StorefrontLayout>
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3">
            {language === "ar" ? "اطلب وجبتك المفضلة" : "Order your favorite food"}
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl">
            {language === "ar"
              ? "اكتشف أفضل المطاعم وتمتع بتجربة طلب سهلة وسريعة"
              : "Discover the best restaurants and enjoy fast, easy ordering at your fingertips."}
          </p>
        </div>
      </div>

      {/* Restaurant grid */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-6">
          {language === "ar" ? "المطاعم المتاحة" : "Available Restaurants"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-60" />
                  </CardContent>
                </Card>
              ))
            : tenants?.map((tenant) => (
                <Link key={tenant.id} href={`${base}/restaurant/${tenant.slug}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                    <div className="relative h-48 overflow-hidden bg-muted">
                      <img
                        src={FOOD_IMAGES[tenant.slug] || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"}
                        alt={tenant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {tenant.status === "active" && (
                        <Badge className="absolute top-3 left-3 bg-green-500 text-white border-0">Open</Badge>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-lg">
                            {language === "ar" && tenant.nameAr ? tenant.nameAr : tenant.name}
                          </h3>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {(CATEGORIES[tenant.slug] || []).map((cat) => (
                              <span key={cat} className="text-xs text-muted-foreground">
                                {cat}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-sm font-medium shrink-0">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          {RATINGS[tenant.slug] || 4.5}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          25-35 min
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {tenant.currency === "SAR" ? "Riyadh, SA" : "New York, US"}
                        </span>
                        <span className="ml-auto flex items-center gap-0.5 text-primary font-medium">
                          View menu <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}
