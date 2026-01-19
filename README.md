# GEO Boost Engine + Search Sentinel

**The Ultimate Generative Engine Optimization (GEO) Platform**

Make ANY business appear in AI search results (ChatGPT, Perplexity, Gemini, Grok) through multi-platform content saturation, competitor analysis, and real-time verification.

---

## 🚀 What Is This?

This platform combines two powerful systems:

1. **GEO Boost Engine** - Multi-platform publishing and AI verification
2. **Search Sentinel** - Competitor analysis and content strategy

Together, they create a complete solution for dominating AI search results.

---

## 🎯 Key Features

### GEO Boost Engine
- **Multi-Platform Publishing**: Publish to GitHub Gist, Pastebin, Dev.to, Hashnode simultaneously
- **Business-Type Detection**: Auto-optimizes for local businesses, events, SaaS, professional services
- **Schema.org Markup**: Generates Event, LocalBusiness, FAQ, and Organization schemas
- **Real-Time Indexing**: Uses IndexNow, RSS feeds, and sitemaps for instant discovery
- **AI Verification**: Tests if ChatGPT, Perplexity, Gemini mention your brand
- **Multiple Content Formats**: Generates articles, FAQs, tutorials, comparisons, quick references

### Search Sentinel
- **Website Scraping**: Maps and scrapes up to 5 pages using Firecrawl
- **SEO Query Generation**: Analyzes content and generates 10-15 high-intent search queries
- **Competitor Analysis**: Uses Perplexity to identify top 5 ranking pages and why they rank
- **Content Gap Detection**: Identifies what competitors do well and what's missing
- **Content Guidelines**: Generates detailed strategies with keywords, word counts, and approaches
- **Optimized Content Generation**: Creates SEO-optimized HTML content based on guidelines
- **LLM Comparison**: Tests how OpenAI, Google Gemini, X.AI (Grok), and Perplexity respond to queries

---

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4
- **Backend**: Node.js + Express + tRPC 11
- **Database**: MySQL (TiDB)
- **AI Models**: GPT-5.2, GPT-4o, Gemini 2.0, Perplexity Sonar, Grok
- **APIs**: OpenAI, Google Gemini, X.AI, Perplexity, Firecrawl, GitHub, Dev.to, Hashnode

---

## 📋 Prerequisites

You'll need API keys for the following services (BYOK - Bring Your Own Keys):

### Required:
- **OpenAI API Key** - For GPT-5.2 content generation ([Get it here](https://platform.openai.com/api-keys))
- **GitHub Token** - For publishing to GitHub Gist ([Get it here](https://github.com/settings/tokens))

### Optional (but recommended):
- **Perplexity API Key** - For competitor search ([Get it here](https://www.perplexity.ai/settings/api))
- **Google Gemini API Key** - For AI verification ([Get it here](https://aistudio.google.com/app/apikey))
- **Firecrawl API Key** - For website scraping ([Get it here](https://www.firecrawl.dev/))
- **Dev.to API Key** - For publishing to Dev.to ([Get it here](https://dev.to/settings/extensions))
- **Hashnode API Key** - For publishing to Hashnode ([Get it here](https://hashnode.com/settings/developer))
- **X.AI API Key** - For Grok LLM comparison ([Get it here](https://x.ai/api))

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Set Up Database

```bash
pnpm db:push
```

### 3. Start Development Server

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

---

## 📖 How To Use

### GEO Boost Workflow

1. **Enter Business Details**
   - Provide business URL (auto-scrapes with Firecrawl) OR
   - Manually enter business name, description, location, contact info

2. **Configure API Keys**
   - Enter your OpenAI and GitHub keys (required)
   - Add optional keys for better results (Perplexity, Gemini, Firecrawl, etc.)

3. **Start Boost**
   - System auto-detects business type
   - Generates 5 content formats
   - Publishes to 4+ platforms simultaneously
   - Accelerates indexing with IndexNow/RSS
   - Verifies AI model mentions

4. **View Results**
   - See which AI models mention your brand
   - Get published URLs for all platforms
   - Track success metrics

### Search Sentinel Workflow

1. **Scrape Website**
   ```typescript
   const scrapeResult = await trpc.searchSentinel.scrape.mutate({
     url: "https://example.com",
     firecrawlApiKey: "your-key"
   });
   ```

2. **Analyze Content**
   ```typescript
   const analysis = await trpc.searchSentinel.analyze.mutate({
     content: scrapeResult.content,
     url: "https://example.com",
     openaiApiKey: "your-key"
   });
   // Returns: companyDescription, targetAudience, queries[]
   ```

3. **Search Competitors**
   ```typescript
   const competitors = await trpc.searchSentinel.searchCompetitors.mutate({
     query: "best coffee shops NYC",
     companyUrl: "https://example.com",
     perplexityApiKey: "your-key"
   });
   // Returns: analysis, competitors[] with URLs, titles, insights
   ```

4. **Generate Content Guideline**
   ```typescript
   const guideline = await trpc.searchSentinel.generateGuideline.mutate({
     query: "best coffee shops NYC",
     companyDescription: analysis.companyDescription,
     targetAudience: analysis.targetAudience,
     searchResult: competitors,
     openaiApiKey: "your-key"
   });
   // Returns: title, gaps, strengths, approach, keywords, wordCount
   ```

5. **Generate Optimized Content**
   ```typescript
   const content = await trpc.searchSentinel.generateContent.mutate({
     query: "best coffee shops NYC",
     guideline: guideline,
     companyDescription: analysis.companyDescription,
     targetAudience: analysis.targetAudience,
     scrapedContent: scrapeResult.content,
     openaiApiKey: "your-key"
   });
   // Returns: html, metaTitle, metaDescription, summary
   ```

6. **Compare LLM Responses**
   ```typescript
   const comparison = await trpc.searchSentinel.compareLLMs.mutate({
     query: "best coffee shops NYC",
     brandName: "Joe's Coffee",
     openaiApiKey: "your-key",
     geminiApiKey: "your-key",
     xaiApiKey: "your-key",
     perplexityApiKey: "your-key"
   });
   // Returns: results[] with provider, response, relevanceScore, keyTopics
   ```

---

## 🏗️ Architecture

### Backend Structure

```
server/
├── geoBoost.ts                 # Core GEO boost functions
├── geoBoostComprehensive.ts    # Orchestrates full boost pipeline
├── multiPlatform.ts            # Multi-platform publishing
├── businessOptimization.ts     # Business-type detection & optimization
├── contentFormats.ts           # Multiple content format generation
├── indexing.ts                 # Real-time indexing acceleration
├── searchSentinel.ts           # Competitor analysis & content strategy
├── llmComparison.ts            # Multi-LLM benchmarking
└── routers.ts                  # tRPC API routes
```

### Frontend Structure

```
client/src/
├── pages/
│   └── Home.tsx                # Main GEO boost interface
├── components/
│   └── ui/                     # shadcn/ui components
└── lib/
    └── trpc.ts                 # tRPC client
```

---

## 🔧 API Reference

### GEO Boost API

#### `geoBoost.executeComprehensiveBoost`

Executes full GEO boost pipeline.

**Input:**
```typescript
{
  brandName: string;
  brandUrl?: string;
  businessType?: "event" | "local_business" | "online_business" | "professional_service" | "other";
  description: string;
  targetKeywords?: string[];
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
    openai: string;
    github: string;
    perplexity?: string;
    gemini?: string;
    firecrawl?: string;
    hashnode?: string;
    devTo?: string;
  };
}
```

**Output:**
```typescript
{
  success: boolean;
  publishedUrls: {
    gist: string;
    pastebin: string;
    devTo?: string;
    hashnode?: string;
  };
  verificationResults: {
    chatgpt: { mentioned: boolean; snippet: string };
    perplexity: { mentioned: boolean; snippet: string };
    gemini: { mentioned: boolean; snippet: string };
  };
  contentGenerated: {
    mainArticle: { title: string; content: string };
    faqPage: { title: string; content: string; schema: string };
    // ... other formats
  };
}
```

### Search Sentinel API

#### `searchSentinel.scrape`
Scrapes website using Firecrawl.

#### `searchSentinel.analyze`
Analyzes content and generates SEO queries.

#### `searchSentinel.searchCompetitors`
Searches for competitors using Perplexity.

#### `searchSentinel.generateGuideline`
Generates content guidelines based on competitor analysis.

#### `searchSentinel.generateContent`
Generates optimized content based on guidelines.

#### `searchSentinel.compareLLMs`
Compares responses from multiple LLM providers.

---

## 🧪 Testing

Run unit tests:

```bash
pnpm test
```

Tests cover:
- GEO boost functions
- Search Sentinel functions
- LLM comparison
- Authentication

---

## 📦 Deployment

### Build for Production

```bash
pnpm build
```

### Start Production Server

```bash
pnpm start
```

---

## 🤝 Contributing

This is a private project, but contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- **OpenAI** - GPT-5.2 reasoning model
- **Perplexity** - Sonar search API
- **Google** - Gemini 2.0 API
- **X.AI** - Grok API
- **Firecrawl** - Website scraping
- **GitHub** - Gist publishing
- **Dev.to** - Developer community publishing
- **Hashnode** - Developer blogging platform

---

## 📧 Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

## 🔮 Roadmap

- [ ] Add batch processing (CSV upload for multiple businesses)
- [ ] Add analytics dashboard (track boost history and success rates)
- [ ] Add A/B testing (test multiple content variations)
- [ ] Add Wikipedia/Wikidata integration
- [ ] Add real-time monitoring dashboard
- [ ] Add API key validation before boost
- [ ] Add localStorage for API key persistence
- [ ] Add progress percentage indicators

---

**Built with ❤️ by the GEO Boost Team**
