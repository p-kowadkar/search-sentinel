import { scrapeWebsite, verifyAIModels } from "./geoBoost";
import { detectBusinessType } from "./businessOptimization";
import { generateAllContentFormats, crossLinkContent } from "./contentFormats";
import { publishToAllPlatforms, PublishResult } from "./multiPlatform";
import { accelerateIndexing } from "./indexing";

export interface ComprehensiveBoostInput {
  // Business details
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

  // API Keys
  apiKeys: {
    openai: string;
    github: string;
    perplexity?: string;
    gemini?: string;
    firecrawl?: string;
    pastebin?: string;
    medium?: string;
    devTo?: string;
  };
}

export interface ComprehensiveBoostOutput {
  // Business analysis
  detectedBusinessType: {
    type: string;
    confidence: number;
    suggestedKeywords: string[];
  };

  // Generated content
  contentPackage: {
    mainArticle: { title: string; content: string };
    faqPage: { title: string; content: string; schema: string };
    comparisonGuide: { title: string; content: string };
    howToTutorial: { title: string; content: string };
    quickReference: { title: string; content: string };
  };

  // Publishing results
  publishedUrls: PublishResult[];

  // Indexing results
  indexingResults: {
    indexNow: { service: string; success: boolean; message: string };
    sitemap: string;
    rssFeed: string;
    rssAggregators: Array<{ service: string; success: boolean; message: string }>;
    socialSignals: { service: string; success: boolean; message: string };
  };

  // Verification results
  verificationResults: Array<{
    model: string;
    mentioned: boolean;
    responseSnippet: string;
    timestamp: string;
    error?: string;
  }>;

  // Summary
  summary: {
    totalPlatforms: number;
    successfulPublishes: number;
    indexingSignals: number;
    aiModelsMentioning: number;
    totalProcessingTime: number;
  };
}

/**
 * Execute comprehensive GEO boost with all strategies
 */
export async function executeComprehensiveBoost(
  input: ComprehensiveBoostInput
): Promise<ComprehensiveBoostOutput> {
  const startTime = Date.now();

  try {
    // Step 1: Scrape website if URL provided (optional)
    let scrapedContent = "";
    if (input.brandUrl && input.apiKeys.firecrawl) {
      try {
        const scrapeResult = await scrapeWebsite(input.brandUrl, input.apiKeys.firecrawl);
        scrapedContent = scrapeResult.content;
      } catch (error) {
        console.warn("Website scraping failed, continuing without scraped content");
      }
    }

    // Step 2: Detect business type and get optimization strategy
    const businessAnalysis = detectBusinessType(
      input.description + " " + scrapedContent,
      input.businessType
    );

    // Step 3: Determine target keywords
    const finalKeywords =
      input.targetKeywords && input.targetKeywords.length > 0
        ? input.targetKeywords
        : businessAnalysis.suggestedKeywords;

    // Step 4: Generate all content formats using GPT-5.2
    const contentPackage = await generateAllContentFormats({
      brandName: input.brandName,
      businessType: businessAnalysis.type,
      description: input.description + (scrapedContent ? `\n\nExisting content:\n${scrapedContent.substring(0, 2000)}` : ""),
      targetKeywords: finalKeywords,
      location: input.location,
      openaiApiKey: input.apiKeys.openai,
    });

    // Step 5: Publish to all platforms in parallel
    const publishResults = await publishToAllPlatforms({
      brandName: input.brandName,
      title: contentPackage.mainArticle.title,
      content: contentPackage.mainArticle.content,
      schemaMarkup: contentPackage.faqPage.schema,
      apiKeys: {
        github: input.apiKeys.github,
        pastebin: input.apiKeys.pastebin,
        medium: input.apiKeys.medium,
        devTo: input.apiKeys.devTo,
      },
    });

    // Step 6: Cross-link all content
    const publishedUrls: { [key: string]: string } = {};
    publishResults.forEach(result => {
      if (result.success) {
        publishedUrls[result.platform] = result.url;
      }
    });

    const crossLinkedContent = crossLinkContent(contentPackage, publishedUrls);

    // Step 7: Accelerate indexing
    const allUrls = publishResults.filter(r => r.success).map(r => r.url);
    const indexingResults = await accelerateIndexing(
      allUrls,
      input.brandName,
      [
        {
          title: contentPackage.mainArticle.title,
          url: allUrls[0] || "",
          description: input.description,
        },
      ]
    );

    // Step 8: Wait for indexing (15 seconds)
    await new Promise(resolve => setTimeout(resolve, 15000));

    // Step 9: Verify with AI models
    const verificationResults = await verifyAIModels({
      targetKeywords: finalKeywords,
      brandName: input.brandName,
      apiKeys: {
        openai: input.apiKeys.openai,
        perplexity: input.apiKeys.perplexity,
        gemini: input.apiKeys.gemini,
      },
    });

    // Calculate summary
    const endTime = Date.now();
    const summary = {
      totalPlatforms: publishResults.length,
      successfulPublishes: publishResults.filter(r => r.success).length,
      indexingSignals:
        (indexingResults.indexNow.success ? 1 : 0) +
        indexingResults.rssAggregators.filter(r => r.success).length +
        (indexingResults.socialSignals.success ? 1 : 0),
      aiModelsMentioning: verificationResults.filter(r => r.mentioned).length,
      totalProcessingTime: Math.round((endTime - startTime) / 1000),
    };

    return {
      detectedBusinessType: {
        type: businessAnalysis.type,
        confidence: businessAnalysis.confidence,
        suggestedKeywords: businessAnalysis.suggestedKeywords,
      },
      contentPackage: crossLinkedContent,
      publishedUrls: publishResults,
      indexingResults,
      verificationResults,
      summary,
    };
  } catch (error: any) {
    console.error("Comprehensive boost error:", error);
    throw new Error(`Failed to execute comprehensive boost: ${error.message}`);
  }
}
