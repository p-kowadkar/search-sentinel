# API Documentation

Complete API reference for GEO Boost Engine + Search Sentinel

---

## Table of Contents

1. [Authentication](#authentication)
2. [GEO Boost API](#geo-boost-api)
3. [Search Sentinel API](#search-sentinel-api)
4. [Error Handling](#error-handling)
5. [Rate Limits](#rate-limits)
6. [Examples](#examples)

---

## Authentication

This platform uses **BYOK (Bring Your Own Keys)** approach. No user authentication required for demo mode.

All API keys are provided by the user in each request.

---

## GEO Boost API

### Execute Comprehensive Boost

**Endpoint:** `geoBoost.executeComprehensiveBoost`

**Method:** `mutation`

**Description:** Executes the full GEO boost pipeline including content generation, multi-platform publishing, indexing acceleration, and AI verification.

**Input Schema:**

```typescript
{
  brandName: string;              // Required: Business/brand name
  brandUrl?: string;              // Optional: Website URL (enables Firecrawl scraping)
  businessType?: string;          // Optional: "event" | "local_business" | "online_business" | "professional_service" | "other"
  description: string;            // Required: Business description
  targetKeywords?: string[];      // Optional: Target keywords (auto-generated if not provided)
  location?: {
    address?: string;
    city?: string;
    state?: string;
  };
  contact?: {
    email?: string;
    phone?: string;
  };
  apiKeys: {
    openai: string;               // Required: OpenAI API key
    github: string;               // Required: GitHub token
    perplexity?: string;          // Optional: Perplexity API key
    gemini?: string;              // Optional: Google Gemini API key
    firecrawl?: string;           // Optional: Firecrawl API key
    hashnode?: string;            // Optional: Hashnode API key
    devTo?: string;               // Optional: Dev.to API key
  };
}
```

**Output Schema:**

```typescript
{
  success: boolean;
  brandName: string;
  detectedBusinessType: string;
  contentGenerated: {
    mainArticle: {
      title: string;
      content: string;
    };
    faqPage: {
      title: string;
      content: string;
      schema: string;
    };
    comparisonGuide: {
      title: string;
      content: string;
    };
    howToTutorial: {
      title: string;
      content: string;
    };
    quickReference: {
      title: string;
      content: string;
    };
  };
  publishedUrls: {
    gist: string;
    pastebin: string;
    devTo?: string;
    hashnode?: string;
  };
  indexingStatus: {
    indexNowSubmitted: boolean;
    rssGenerated: boolean;
    sitemapGenerated: boolean;
  };
  verificationResults: {
    chatgpt: {
      mentioned: boolean;
      responseSnippet: string;
      timestamp: string;
    };
    perplexity: {
      mentioned: boolean;
      responseSnippet: string;
      timestamp: string;
    };
    gemini: {
      mentioned: boolean;
      responseSnippet: string;
      timestamp: string;
    };
  };
  processingTime: number; // milliseconds
}
```

**Example:**

```typescript
const result = await trpc.geoBoost.executeComprehensiveBoost.mutate({
  brandName: "Joe's Coffee Shop",
  brandUrl: "https://joescoffee.com",
  description: "Artisan coffee shop in downtown NYC specializing in single-origin beans",
  location: {
    address: "123 Main St",
    city: "New York",
    state: "NY"
  },
  contact: {
    email: "hello@joescoffee.com",
    phone: "(555) 123-4567"
  },
  apiKeys: {
    openai: "sk-...",
    github: "ghp_...",
    perplexity: "pplx-...",
    gemini: "AIza...",
    firecrawl: "fc-..."
  }
});
```

---

## Search Sentinel API

### 1. Scrape Website

**Endpoint:** `searchSentinel.scrape`

**Method:** `mutation`

**Description:** Maps and scrapes up to 5 pages from a website using Firecrawl.

**Input:**

```typescript
{
  url: string;                    // Website URL to scrape
  firecrawlApiKey: string;        // Firecrawl API key
}
```

**Output:**

```typescript
{
  url: string;                    // Formatted URL
  pages: string[];                // Array of discovered page URLs
  content: string;                // Combined markdown content from all pages
  pageCount: number;              // Number of pages scraped
}
```

**Example:**

```typescript
const scrapeResult = await trpc.searchSentinel.scrape.mutate({
  url: "https://example.com",
  firecrawlApiKey: "fc-..."
});
```

---

### 2. Analyze Content

**Endpoint:** `searchSentinel.analyze`

**Method:** `mutation`

**Description:** Analyzes website content and generates 10-15 high-intent SEO queries.

**Input:**

```typescript
{
  content: string;                // Website content (markdown)
  url: string;                    // Website URL
  openaiApiKey: string;           // OpenAI API key
}
```

**Output:**

```typescript
{
  companyDescription: string;     // 2-3 sentence company description
  targetAudience: string;         // Ideal customer description
  queries: string[];              // 10-15 SEO queries
}
```

**Example:**

```typescript
const analysis = await trpc.searchSentinel.analyze.mutate({
  content: scrapeResult.content,
  url: "https://example.com",
  openaiApiKey: "sk-..."
});
```

---

### 3. Search Competitors

**Endpoint:** `searchSentinel.searchCompetitors`

**Method:** `mutation`

**Description:** Uses Perplexity to identify top 5 ranking pages and analyze why they rank well.

**Input:**

```typescript
{
  query: string;                  // Search query
  companyUrl: string;             // Your company URL
  perplexityApiKey: string;       // Perplexity API key
}
```

**Output:**

```typescript
{
  query: string;                  // Original query
  analysis: string;               // Overall search landscape analysis
  competitors: Array<{
    url: string;                  // Competitor URL
    title: string;                // Page title
    position: number;             // Ranking position (1-5)
    insights: string[];           // Why they rank well
  }>;
}
```

**Example:**

```typescript
const competitors = await trpc.searchSentinel.searchCompetitors.mutate({
  query: "best coffee shops NYC",
  companyUrl: "https://joescoffee.com",
  perplexityApiKey: "pplx-..."
});
```

---

### 4. Generate Content Guideline

**Endpoint:** `searchSentinel.generateGuideline`

**Method:** `mutation`

**Description:** Generates detailed content strategy based on competitor analysis.

**Input:**

```typescript
{
  query: string;                  // Target query
  companyDescription: string;     // From analyze step
  targetAudience: string;         // From analyze step
  searchResult: SearchResult;     // From searchCompetitors step
  openaiApiKey: string;           // OpenAI API key
}
```

**Output:**

```typescript
{
  title: string;                  // SEO-optimized title
  currentGaps: string[];          // What's missing in top results
  competitorStrengths: string[];  // What competitors do well
  recommendedApproach: string;    // How to create better content
  keyDifferentiators: string[];   // Unique angles to stand out
  targetWordCount: number;        // Recommended word count
  primaryKeywords: string[];      // Main keywords to target
  secondaryKeywords: string[];    // Supporting keywords
}
```

**Example:**

```typescript
const guideline = await trpc.searchSentinel.generateGuideline.mutate({
  query: "best coffee shops NYC",
  companyDescription: analysis.companyDescription,
  targetAudience: analysis.targetAudience,
  searchResult: competitors,
  openaiApiKey: "sk-..."
});
```

---

### 5. Generate Optimized Content

**Endpoint:** `searchSentinel.generateContent`

**Method:** `mutation`

**Description:** Creates SEO-optimized HTML content based on guidelines.

**Input:**

```typescript
{
  query: string;                  // Target query
  guideline: ContentGuideline;    // From generateGuideline step
  companyDescription: string;     // From analyze step
  targetAudience: string;         // From analyze step
  scrapedContent: string;         // From scrape step
  openaiApiKey: string;           // OpenAI API key
}
```

**Output:**

```typescript
{
  html: string;                   // Complete HTML content
  metaTitle: string;              // SEO meta title (60 chars)
  metaDescription: string;        // SEO meta description (155 chars)
  summary: string;                // Brief summary (2-3 sentences)
}
```

**Example:**

```typescript
const content = await trpc.searchSentinel.generateContent.mutate({
  query: "best coffee shops NYC",
  guideline: guideline,
  companyDescription: analysis.companyDescription,
  targetAudience: analysis.targetAudience,
  scrapedContent: scrapeResult.content,
  openaiApiKey: "sk-..."
});
```

---

### 6. Compare LLM Responses

**Endpoint:** `searchSentinel.compareLLMs`

**Method:** `mutation`

**Description:** Tests how different AI models (OpenAI, Google, X.AI, Perplexity) respond to a query and analyzes brand mentions.

**Input:**

```typescript
{
  query: string;                  // Query to test
  brandName: string;              // Your brand name
  openaiApiKey?: string;          // Optional: OpenAI API key
  geminiApiKey?: string;          // Optional: Google Gemini API key
  xaiApiKey?: string;             // Optional: X.AI (Grok) API key
  perplexityApiKey?: string;      // Optional: Perplexity API key
}
```

**Output:**

```typescript
{
  query: string;                  // Original query
  results: Array<{
    provider: "openai" | "google" | "xai" | "perplexity";
    providerName: string;         // Human-readable name
    available: boolean;           // Whether API key was provided and worked
    response?: string;            // Full response text
    relevanceScore?: number;      // 0-100 score for brand mention prominence
    keyTopics?: string[];         // Key topics mentioned in response
    error?: string;               // Error message if failed
  }>;
}
```

**Example:**

```typescript
const comparison = await trpc.searchSentinel.compareLLMs.mutate({
  query: "best coffee shops in NYC",
  brandName: "Joe's Coffee",
  openaiApiKey: "sk-...",
  geminiApiKey: "AIza...",
  xaiApiKey: "xai-...",
  perplexityApiKey: "pplx-..."
});
```

---

## Error Handling

All API endpoints return errors in a consistent format:

```typescript
{
  error: {
    message: string;              // Human-readable error message
    code: string;                 // Error code (e.g., "INVALID_API_KEY")
    data?: any;                   // Additional error context
  }
}
```

### Common Error Codes

- `INVALID_API_KEY` - API key is invalid or expired
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `TIMEOUT` - Request took too long (> 3 minutes)
- `NETWORK_ERROR` - External API unreachable
- `PARSE_ERROR` - Failed to parse AI response
- `VALIDATION_ERROR` - Invalid input parameters

**Example Error Handling:**

```typescript
try {
  const result = await trpc.geoBoost.executeComprehensiveBoost.mutate(input);
} catch (error) {
  if (error.data?.code === "INVALID_API_KEY") {
    console.error("Please check your API keys");
  } else if (error.data?.code === "TIMEOUT") {
    console.error("Request timed out, please try again");
  } else {
    console.error("Unexpected error:", error.message);
  }
}
```

---

## Rate Limits

Since this uses BYOK approach, rate limits are determined by your API key providers:

| Provider | Rate Limit |
|----------|------------|
| OpenAI | Varies by tier (check your account) |
| Perplexity | 20 requests/minute (free tier) |
| Google Gemini | 60 requests/minute (free tier) |
| X.AI | 60 requests/minute |
| Firecrawl | 100 requests/month (free tier) |
| GitHub | 5000 requests/hour |

---

## Examples

### Complete GEO Boost Workflow

```typescript
// 1. Execute comprehensive boost
const boostResult = await trpc.geoBoost.executeComprehensiveBoost.mutate({
  brandName: "PulseNYC",
  brandUrl: "https://pulse.nyc",
  description: "AI hackathon organizer in New York City",
  location: {
    city: "New York",
    state: "NY"
  },
  apiKeys: {
    openai: "sk-...",
    github: "ghp_...",
    perplexity: "pplx-...",
    gemini: "AIza..."
  }
});

console.log("Published URLs:", boostResult.publishedUrls);
console.log("AI Mentions:", boostResult.verificationResults);
```

### Complete Search Sentinel Workflow

```typescript
// 1. Scrape website
const scrapeResult = await trpc.searchSentinel.scrape.mutate({
  url: "https://pulse.nyc",
  firecrawlApiKey: "fc-..."
});

// 2. Analyze content
const analysis = await trpc.searchSentinel.analyze.mutate({
  content: scrapeResult.content,
  url: "https://pulse.nyc",
  openaiApiKey: "sk-..."
});

// 3. Search competitors for each query
for (const query of analysis.queries.slice(0, 5)) {
  const competitors = await trpc.searchSentinel.searchCompetitors.mutate({
    query,
    companyUrl: "https://pulse.nyc",
    perplexityApiKey: "pplx-..."
  });

  // 4. Generate content guideline
  const guideline = await trpc.searchSentinel.generateGuideline.mutate({
    query,
    companyDescription: analysis.companyDescription,
    targetAudience: analysis.targetAudience,
    searchResult: competitors,
    openaiApiKey: "sk-..."
  });

  // 5. Generate optimized content
  const content = await trpc.searchSentinel.generateContent.mutate({
    query,
    guideline,
    companyDescription: analysis.companyDescription,
    targetAudience: analysis.targetAudience,
    scrapedContent: scrapeResult.content,
    openaiApiKey: "sk-..."
  });

  console.log(`Generated content for: ${query}`);
  console.log(`Title: ${content.metaTitle}`);
  console.log(`Word count: ${content.html.split(' ').length}`);
}

// 6. Compare LLM responses
const comparison = await trpc.searchSentinel.compareLLMs.mutate({
  query: analysis.queries[0],
  brandName: "PulseNYC",
  openaiApiKey: "sk-...",
  geminiApiKey: "AIza...",
  perplexityApiKey: "pplx-..."
});

console.log("LLM Comparison:");
comparison.results.forEach(result => {
  console.log(`${result.providerName}: Score ${result.relevanceScore}/100`);
});
```

---

## Support

For API issues or questions:
- Open an issue on GitHub
- Check the main README for troubleshooting tips
- Review error messages carefully - they often contain helpful context

---

**Last Updated:** January 19, 2026
