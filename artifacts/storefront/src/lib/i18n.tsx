import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "ar";

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, variables?: Record<string, string | number>) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    "storefront.featured": "Featured Restaurants",
    "storefront.browse": "Browse by Category",
    "storefront.menu": "Menu",
    "storefront.cart": "Cart",
    "storefront.checkout": "Checkout",
    "storefront.add_to_cart": "Add to Cart",
    "storefront.place_order": "Place Order",
    "storefront.order_tracking": "Order Tracking",
    "storefront.total": "Total",
    "storefront.subtotal": "Subtotal",
    "storefront.delivery_fee": "Delivery Fee",
    "storefront.payment_method": "Payment Method",
    "storefront.order_status": "Status",
    "admin.dashboard": "Dashboard",
    "admin.tenants": "Tenants",
    "admin.orders": "Orders",
    "admin.generate": "Generate App",
  },
  ar: {
    "storefront.featured": "المطاعم المميزة",
    "storefront.browse": "تصفح حسب الفئة",
    "storefront.menu": "القائمة",
    "storefront.cart": "سلة التسوق",
    "storefront.checkout": "الدفع",
    "storefront.add_to_cart": "أضف إلى السلة",
    "storefront.place_order": "إتمام الطلب",
    "storefront.order_tracking": "تتبع الطلب",
    "storefront.total": "المجموع",
    "storefront.subtotal": "المجموع الفرعي",
    "storefront.delivery_fee": "رسوم التوصيل",
    "storefront.payment_method": "طريقة الدفع",
    "storefront.order_status": "الحالة",
    "admin.dashboard": "لوحة القيادة",
    "admin.tenants": "المستأجرين",
    "admin.orders": "الطلبات",
    "admin.generate": "توليد التطبيق",
  },
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "en";
  });

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    localStorage.setItem("language", language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string, variables?: Record<string, string | number>) => {
    let text = translations[language][key] || key;
    if (variables) {
      Object.entries(variables).forEach(([k, v]) => {
        text = text.replace(new RegExp(`{{${k}}}`, "g"), String(v));
      });
    }
    return text;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
