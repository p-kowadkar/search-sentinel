import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Loader2, Sparkles, Zap, Globe, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const [step, setStep] = useState<"input" | "processing" | "results">("input");
  const [inputMode, setInputMode] = useState<"url" | "manual">("url");

  // Form state
  const [brandUrl, setBrandUrl] = useState("");
  const [brandName, setBrandName] = useState("");
  const [businessType, setBusinessType] = useState<
    "event" | "local_business" | "product" | "service" | "other"
  >("local_business");
  const [description, setDescription] = useState("");
  const [targetKeywords, setTargetKeywords] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // API Keys
  const [openaiKey, setOpenaiKey] = useState("");
  const [perplexityKey, setPerplexityKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [firecrawlKey, setFirecrawlKey] = useState("");

  // Results state
  const [results, setResults] = useState<any>(null);
  const [publishedUrls, setPublishedUrls] = useState<any>(null);
  const [verificationResults, setVerificationResults] = useState<any[]>([]);

  // Mutations
  const scrapeMutation = trpc.geoBoost.scrapeWebsite.useMutation();
  const generateMutation = trpc.geoBoost.generateContent.useMutation();
  const publishMutation = trpc.geoBoost.publishToGitHub.useMutation();
  const verifyMutation = trpc.geoBoost.verifyAIModels.useMutation();

  const handleBoost = async () => {
    if (!openaiKey || !githubToken) {
      toast.error("Please provide at least OpenAI API Key and GitHub Token");
      return;
    }

    if (inputMode === "url" && !brandUrl) {
      toast.error("Please provide a brand URL");
      return;
    }

    if (inputMode === "manual" && (!brandName || !description)) {
      toast.error("Please provide brand name and description");
      return;
    }

    setStep("processing");
    toast.info("Starting GEO boost process...");

    try {
      // Step 1: Scrape website if URL provided
      let scrapedContent = "";
      if (inputMode === "url" && firecrawlKey) {
        toast.info("Scraping website content...");
        const scrapeResult = await scrapeMutation.mutateAsync({
          url: brandUrl,
          apiKey: firecrawlKey,
        });
        scrapedContent = scrapeResult.content;
      }

      // Step 2: Generate GEO-optimized content
      toast.info("Generating GEO-optimized content with GPT-5.2...");
      const keywords = targetKeywords.split(",").map(k => k.trim()).filter(Boolean);
      const contentResult = await generateMutation.mutateAsync({
        brandName: inputMode === "url" ? brandUrl.replace(/^https?:\/\//, "").split("/")[0] : brandName,
        brandUrl: inputMode === "url" ? brandUrl : undefined,
        businessType,
        description,
        targetKeywords: keywords.length > 0 ? keywords : [description],
        location: address || city || state ? { address, city, state } : undefined,
        contact: email || phone ? { email, phone } : undefined,
        existingContent: scrapedContent,
        openaiApiKey: openaiKey,
      });

      setResults(contentResult);

      // Step 3: Publish to GitHub
      toast.info("Publishing to GitHub Gist...");
      const publishResult = await publishMutation.mutateAsync({
        brandName: inputMode === "url" ? brandUrl.replace(/^https?:\/\//, "").split("/")[0] : brandName,
        content: contentResult.mainArticle.content,
        schemaMarkup: contentResult.faqSchema,
        githubToken,
      });

      setPublishedUrls(publishResult);

      // Step 4: Wait a moment for indexing (15 seconds)
      toast.info("Waiting for content indexing...");
      await new Promise(resolve => setTimeout(resolve, 15000));

      // Step 5: Verify with AI models
      toast.info("Verifying with AI models...");
      const verifyResult = await verifyMutation.mutateAsync({
        targetKeywords: keywords.length > 0 ? keywords : [description],
        brandName: inputMode === "url" ? brandUrl.replace(/^https?:\/\//, "").split("/")[0] : brandName,
        apiKeys: {
          openai: openaiKey,
          perplexity: perplexityKey || undefined,
          gemini: geminiKey || undefined,
        },
      });

      setVerificationResults(verifyResult);
      setStep("results");
      toast.success("GEO boost complete!");
    } catch (error: any) {
      console.error("Boost error:", error);
      toast.error(error.message || "Failed to complete GEO boost");
      setStep("input");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="relative container py-16">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Powered by GPT-5.2</span>
            </div>
            <h1 className="text-5xl font-bold tracking-tight">
              GEO Boost Engine
            </h1>
            <p className="text-xl text-muted-foreground">
              Make your business appear in AI search results within 15-20 seconds
            </p>
            <div className="flex items-center justify-center gap-8 pt-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <span className="text-sm">Lightning Fast</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                <span className="text-sm">Multi-AI Support</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-sm">GEO Optimized</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        {step === "input" && (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* API Keys Section */}
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>
                  Provide your API keys to get started. All keys are processed securely and never stored.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="openai-key">
                      OpenAI API Key <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="openai-key"
                      type="password"
                      placeholder="sk-..."
                      value={openaiKey}
                      onChange={e => setOpenaiKey(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="github-token">
                      GitHub Token <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="github-token"
                      type="password"
                      placeholder="ghp_..."
                      value={githubToken}
                      onChange={e => setGithubToken(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="perplexity-key">Perplexity API Key (Optional)</Label>
                    <Input
                      id="perplexity-key"
                      type="password"
                      placeholder="pplx-..."
                      value={perplexityKey}
                      onChange={e => setPerplexityKey(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gemini-key">Gemini API Key (Optional)</Label>
                    <Input
                      id="gemini-key"
                      type="password"
                      placeholder="AIza..."
                      value={geminiKey}
                      onChange={e => setGeminiKey(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firecrawl-key">Firecrawl API Key (Optional)</Label>
                    <Input
                      id="firecrawl-key"
                      type="password"
                      placeholder="fc-..."
                      value={firecrawlKey}
                      onChange={e => setFirecrawlKey(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Details Section */}
            <Card>
              <CardHeader>
                <CardTitle>Business Details</CardTitle>
                <CardDescription>
                  Provide your business information to generate GEO-optimized content
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs value={inputMode} onValueChange={(v: any) => setInputMode(v)}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="url">From URL</TabsTrigger>
                    <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                  </TabsList>

                  <TabsContent value="url" className="space-y-4 mt-6">
                    <div className="space-y-2">
                      <Label htmlFor="brand-url">Business Website URL</Label>
                      <Input
                        id="brand-url"
                        type="url"
                        placeholder="https://example.com"
                        value={brandUrl}
                        onChange={e => setBrandUrl(e.target.value)}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="manual" className="space-y-4 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="brand-name">Business Name</Label>
                        <Input
                          id="brand-name"
                          placeholder="Your Business Name"
                          value={brandName}
                          onChange={e => setBrandName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="business-type">Business Type</Label>
                        <Select value={businessType} onValueChange={(v: any) => setBusinessType(v)}>
                          <SelectTrigger id="business-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="local_business">Local Business</SelectItem>
                            <SelectItem value="event">Event</SelectItem>
                            <SelectItem value="product">Product</SelectItem>
                            <SelectItem value="service">Service</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Business Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe your business..."
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        rows={4}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address (Optional)</Label>
                      <Input
                        id="address"
                        placeholder="123 Main St"
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City (Optional)</Label>
                        <Input
                          id="city"
                          placeholder="New York"
                          value={city}
                          onChange={e => setCity(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state">State (Optional)</Label>
                        <Input
                          id="state"
                          placeholder="NY"
                          value={state}
                          onChange={e => setState(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email (Optional)</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="contact@example.com"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone (Optional)</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2">
                  <Label htmlFor="keywords">
                    Target Keywords (comma-separated, optional)
                  </Label>
                  <Input
                    id="keywords"
                    placeholder="best coffee shop NYC, artisan coffee"
                    value={targetKeywords}
                    onChange={e => setTargetKeywords(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave empty to auto-generate based on your description
                  </p>
                </div>

                <Button
                  onClick={handleBoost}
                  size="lg"
                  className="w-full"
                  disabled={!openaiKey || !githubToken}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start GEO Boost
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {step === "processing" && (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardContent className="py-16">
                <div className="flex flex-col items-center justify-center space-y-6">
                  <Loader2 className="w-16 h-16 animate-spin text-primary" />
                  <div className="text-center space-y-2">
                    <h3 className="text-2xl font-semibold">Processing Your GEO Boost</h3>
                    <p className="text-muted-foreground">
                      This will take approximately 15-20 seconds...
                    </p>
                  </div>
                  <div className="w-full max-w-md space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Generating GEO-optimized content</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Creating Schema.org markup</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Publishing to high-authority platforms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Verifying with AI models</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === "results" && (
          <div className="max-w-4xl mx-auto space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>GEO Boost Complete!</CardTitle>
                <CardDescription>
                  Your business has been optimized for AI search engines
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Published URLs */}
                {publishedUrls && (
                  <div className="space-y-3">
                    <h4 className="font-semibold">Published Content</h4>
                    <div className="space-y-2">
                      <a
                        href={publishedUrls.gistUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-lg border border-border hover:bg-accent transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">GitHub Gist</span>
                          <Globe className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">
                          {publishedUrls.gistUrl}
                        </p>
                      </a>
                    </div>
                  </div>
                )}

                {/* AI Verification Results */}
                <div className="space-y-3">
                  <h4 className="font-semibold">AI Model Verification</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {verificationResults.map((result, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg border border-border bg-card"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{result.model}</span>
                          {result.mentioned ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {result.mentioned
                            ? "✓ Brand mentioned in response"
                            : "✗ Brand not mentioned yet"}
                        </p>
                        {result.error && (
                          <p className="text-xs text-destructive mt-2">Error: {result.error}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setStep("input");
                    setResults(null);
                    setPublishedUrls(null);
                    setVerificationResults([]);
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Start New Boost
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
