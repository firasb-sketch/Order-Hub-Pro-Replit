import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Wand2, Loader2, CheckCircle2, Copy, ExternalLink, Sparkles } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const EXAMPLES = [
  "A modern sushi restaurant in Tokyo with delivery, pickup, and dine-in. Dark theme, Japanese minimalist design, Apple Pay enabled.",
  "A Saudi fast food chain with Arabic as default language, SAR currency, card and cash payments, delivery-only cloud kitchen.",
  "A NYC coffee shop with light theme, pickup only, Apple Pay and card, English only, pastries and specialty drinks.",
];

type GenerateResult = {
  tenantId: number;
  tenantSlug: string;
  tenantName: string;
  branchCount: number;
  menuItemCount: number;
  storefrontUrl: string;
};

export default function AdminGenerate() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const generate = useMutation({
    mutationFn: () => apiFetch<GenerateResult>("/generate", {
      method: "POST",
      body: JSON.stringify({ prompt }),
    }),
    onSuccess: (data) => {
      setResult(data);
      toast({ title: "App generated successfully!" });
    },
    onError: (err) => {
      toast({ title: "Generation failed", description: String(err), variant: "destructive" });
    },
  });

  const copyUrl = () => {
    if (result) {
      navigator.clipboard.writeText(`${window.location.origin}${base}/restaurant/${result.tenantSlug}`);
      toast({ title: "URL copied!" });
    }
  };

  return (
    <AdminLayout title="Generate App">
      <div className="max-w-2xl space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-6 border">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Prompt-to-App Generation</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Describe a restaurant concept in plain English. The system will generate a complete storefront with menu, branches, payment options, and branding — ready to take orders.
              </p>
            </div>
          </div>
        </div>

        {/* Examples */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Example prompts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => setPrompt(ex)}
                className="w-full text-left text-sm p-3 rounded-lg border hover:border-primary hover:bg-primary/5 transition-colors text-muted-foreground hover:text-foreground"
              >
                {ex}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Prompt input */}
        <div className="space-y-2">
          <Label htmlFor="prompt" className="font-medium">Your restaurant concept</Label>
          <Textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your restaurant: name, cuisine, location, payment methods, language, style..."
            rows={5}
            className="resize-none"
          />
          <p className="text-xs text-muted-foreground">
            Include details like: cuisine type, location, currency, languages, payment methods, delivery vs pickup.
          </p>
        </div>

        <Button
          size="lg"
          className="w-full"
          onClick={() => generate.mutate()}
          disabled={!prompt.trim() || generate.isPending}
        >
          {generate.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating your app...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 mr-2" />
              Generate Restaurant App
            </>
          )}
        </Button>

        {/* Result */}
        {result && (
          <Card className="border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-green-800 dark:text-green-400">App Generated!</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Restaurant</span>
                  <span className="font-semibold">{result.tenantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Branches</span>
                  <Badge variant="outline">{result.branchCount}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Menu Items</span>
                  <Badge variant="outline">{result.menuItemCount}</Badge>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={copyUrl}>
                  <Copy className="w-3.5 h-3.5 mr-1" /> Copy URL
                </Button>
                <Button size="sm" className="flex-1" asChild>
                  <a href={`${base}/restaurant/${result.tenantSlug}`} target="_blank">
                    <ExternalLink className="w-3.5 h-3.5 mr-1" /> Open Storefront
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
