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
import { Loader2, Sparkles, Zap, Globe, CheckCircle2, XCircle, TrendingUp, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const [step, setStep] = useState<"input" | "processing" | "results">("input");
  const [inputMode, setInputMode] = useState<"url" | "manual">("url");

  // Form state
  const [brandUrl, setBrandUrl] = useState("");
  const [brandName, setBrandName] = useState("");
  const [businessType, setBusinessType] = useState<
    "event" | "local_business" | "online_business" | "professional_service" | "other"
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
  const [hashnodeKey, setHashnodeKey] = useState("");
  const [devToKey, setDevToKey] = useState("");

  // Results state
  const [results, setResults] = useState<any>(null);

  // Mutation
  const boostMutation = trpc.geoBoost.executeComprehensiveBoost.useMutation();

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
    toast.info("Starting comprehensive GEO boost...");

    try {
      const keywords = targetKeywords
        .split(",")
        .map(k => k.trim())
        .filter(Boolean);

      const result = await boostMutation.mutateAsync({
        brandName: inputMode === "url" ? brandUrl.replace(/^https?:\/\//, "").split("/")[0] : brandName,
        brandUrl: inputMode === "url" ? brandUrl : undefined,
        businessType,
        description,
        targetKeywords: keywords.length > 0 ? keywords : undefined,
        location: address || city || state ? { address, city, state } : undefined,
        contact: email || phone ? { email, phone } : undefined,
          apiKeys: {
            openai: openaiKey,
            github: githubToken,
            perplexity: perplexityKey || undefined,
            gemini: geminiKey || undefined,
            firecrawl: firecrawlKey || undefined,
            hashnode: hashnodeKey || undefined,
            devTo: devToKey || undefined,
          },
      });

      setResults(result);
      setStep("results");
      toast.success(`GEO boost complete! Published to ${result.summary.successfulPublishes} platforms in ${result.summary.totalProcessingTime}s`);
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
              <span className="text-sm font-medium text-primary">Powered by GPT-5.2 + Multi-Platform Saturation</span>
            </div>
            <h1 className="text-5xl font-bold tracking-tight">
              Ultimate GEO Boost Engine
            </h1>
            <p className="text-xl text-muted-foreground">
              Make ANY business appear in AI search results with multi-platform content saturation, smart optimization, and real-time verification
            </p>
            <div className="flex items-center justify-center gap-8 pt-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <span className="text-sm">Lightning Fast</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                <span className="text-sm">Multi-Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                <span className="text-sm">Smart Targeting</span>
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
                  Provide your API keys. Required: OpenAI + GitHub. Optional: More platforms = Better results!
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
                    <a
                      href="https://platform.openai.com/api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your OpenAI API key here →
                    </a>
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
                    <a
                      href="https://github.com/settings/tokens/new?description=GEO%20Boost%20Engine&scopes=gist"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your GitHub token here →
                    </a>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="perplexity-key">Perplexity API Key</Label>
                    <Input
                      id="perplexity-key"
                      type="password"
                      placeholder="pplx-..."
                      value={perplexityKey}
                      onChange={e => setPerplexityKey(e.target.value)}
                    />
                    <a
                      href="https://www.perplexity.ai/settings/api"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your Perplexity API key here →
                    </a>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gemini-key">Gemini API Key</Label>
                    <Input
                      id="gemini-key"
                      type="password"
                      placeholder="AIza..."
                      value={geminiKey}
                      onChange={e => setGeminiKey(e.target.value)}
                    />
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your Gemini API key here →
                    </a>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firecrawl-key">Firecrawl API Key</Label>
                    <Input
                      id="firecrawl-key"
                      type="password"
                      placeholder="fc-..."
                      value={firecrawlKey}
                      onChange={e => setFirecrawlKey(e.target.value)}
                    />
                    <a
                      href="https://www.firecrawl.dev/app/api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your Firecrawl API key here →
                    </a>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="devto-key">Dev.to API Key</Label>
                    <Input
                      id="devto-key"
                      type="password"
                      placeholder="..."
                      value={devToKey}
                      onChange={e => setDevToKey(e.target.value)}
                    />
                    <a
                      href="https://dev.to/settings/extensions"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your Dev.to API key here →
                    </a>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hashnode-key">Hashnode API Key</Label>
                    <Input
                      id="hashnode-key"
                      type="password"
                      placeholder="..."
                      value={hashnodeKey}
                      onChange={e => setHashnodeKey(e.target.value)}
                    />
                    <a
                      href="https://hashnode.com/settings/developer"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Get your Hashnode API key here →
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Details Section */}
            <Card>
              <CardHeader>
                <CardTitle>Business Details</CardTitle>
                <CardDescription>
                  Provide your business information. The system will auto-detect type and optimize accordingly.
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
                    <div className="space-y-2">
                      <Label htmlFor="description-url">Brief Description</Label>
                      <Textarea
                        id="description-url"
                        placeholder="Describe your business..."
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        rows={3}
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
                            <SelectItem value="online_business">Online Business</SelectItem>
                            <SelectItem value="professional_service">Professional Service</SelectItem>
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
                    Leave empty to auto-generate smart keywords based on business type
                  </p>
                </div>

                <Button
                  onClick={handleBoost}
                  size="lg"
                  className="w-full"
                  disabled={!openaiKey || !githubToken}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start Comprehensive GEO Boost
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
                    <h3 className="text-2xl font-semibold">Processing Comprehensive GEO Boost</h3>
                    <p className="text-muted-foreground">
                      Multi-platform publishing + Real-time indexing + AI verification...
                    </p>
                  </div>
                  <div className="w-full max-w-md space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Detecting business type & generating smart keywords</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Creating 5 content formats with GPT-5.2</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Publishing to multiple platforms in parallel</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Accelerating indexing with IndexNow & RSS</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span>Verifying with AI models (ChatGPT, Perplexity, Gemini)</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === "results" && results && (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Summary Card */}
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Comprehensive GEO Boost Complete!
                </CardTitle>
                <CardDescription>
                  Your business has been optimized across multiple platforms
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-accent">
                    <div className="text-3xl font-bold text-primary">{results.summary.successfulPublishes}</div>
                    <div className="text-sm text-muted-foreground">Platforms Published</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-accent">
                    <div className="text-3xl font-bold text-primary">{results.summary.indexingSignals}</div>
                    <div className="text-sm text-muted-foreground">Indexing Signals</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-accent">
                    <div className="text-3xl font-bold text-primary">{results.summary.aiModelsMentioning}</div>
                    <div className="text-sm text-muted-foreground">AI Models Mentioning</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-accent">
                    <div className="text-3xl font-bold text-primary">{results.summary.totalProcessingTime}s</div>
                    <div className="text-sm text-muted-foreground">Total Time</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Business Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="font-medium">Detected Type:</span>{" "}
                  <span className="capitalize">{results.detectedBusinessType.type.replace("_", " ")}</span>
                  <span className="text-muted-foreground ml-2">
                    ({Math.round(results.detectedBusinessType.confidence * 100)}% confidence)
                  </span>
                </div>
                <div>
                  <span className="font-medium">Smart Keywords:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {results.detectedBusinessType.suggestedKeywords.map((kw: string, idx: number) => (
                      <span key={idx} className="px-3 py-1 rounded-full bg-primary/10 text-sm">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Published URLs */}
            <Card>
              <CardHeader>
                <CardTitle>Published Content</CardTitle>
                <CardDescription>Your content is now live on these platforms</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {results.publishedUrls.map((result: any, idx: number) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border ${
                      result.success ? "border-green-500/50 bg-green-500/5" : "border-red-500/50 bg-red-500/5"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {result.success ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500" />
                        )}
                        <span className="font-medium">{result.platform}</span>
                      </div>
                      {result.success && (
                        <a
                          href={result.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline"
                        >
                          View →
                        </a>
                      )}
                    </div>
                    {result.error && (
                      <p className="text-xs text-red-500 mt-1">{result.error}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* AI Verification Results */}
            <Card>
              <CardHeader>
                <CardTitle>AI Model Verification</CardTitle>
                <CardDescription>Real-time verification across AI platforms</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {results.verificationResults.map((result: any, idx: number) => (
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
                        : "✗ Brand not mentioned yet (may need more time)"}
                    </p>
                    {result.error && (
                      <p className="text-xs text-destructive mt-2">Error: {result.error}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Button
              onClick={() => {
                setStep("input");
                setResults(null);
              }}
              variant="outline"
              className="w-full"
            >
              Start New Boost
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
