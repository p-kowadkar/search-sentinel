import axios from "axios";

/**
 * Search Sentinel - Competitor Analysis & Content Strategy
 * Ported from Supabase edge functions to tRPC with BYOK support
 */

export interface ScrapeResult {
  url: string;
  pages: string[];
  content: string;
  pageCount: number;
}

export interface AnalysisResult {
  companyDescription: string;
  targetAudience: string;
  queries: string[];
}

export interface CompetitorResult {
  url: string;
  title: string;
  position: number;
  insights: string[];
}

export interface SearchResult {
  query: string;
  analysis: string;
  competitors: CompetitorResult[];
}

export interface ContentGuideline {
  title: string;
  currentGaps: string[];
  competitorStrengths: string[];
  recommendedApproach: string;
  keyDifferentiators: string[];
  targetWordCount: number;
  primaryKeywords: string[];
  secondaryKeywords: string[];
}

export interface QueryContent {
  html: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
}

export interface QueryContentResult {
  query: string;
  guideline: ContentGuideline;
  content: QueryContent;
}

/**
 * Step 1: Scrape website using Firecrawl
 * Maps the site and scrapes up to 5 pages
 */
export async function scrapeWebsiteFull(
  url: string,
  firecrawlApiKey: string
): Promise<ScrapeResult> {
  try {
    // Format URL
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
      formattedUrl = `https://${formattedUrl}`;
    }

    console.log("Mapping website:", formattedUrl);

    // First, map the website to discover all URLs
    const mapResponse = await axios.post(
      "https://api.firecrawl.dev/v1/map",
      {
        url: formattedUrl,
        limit: 20,
        includeSubdomains: false,
      },
      {
        headers: {
          Authorization: `Bearer ${firecrawlApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const urls = mapResponse.data.links?.slice(0, 10) || [formattedUrl];
    console.log(`Found ${urls.length} URLs to scrape`);

    // Scrape the main pages
    const scrapedContent: string[] = [];

    for (const pageUrl of urls.slice(0, 5)) {
      try {
        const scrapeResponse = await axios.post(
          "https://api.firecrawl.dev/v1/scrape",
          {
            url: pageUrl,
            formats: ["markdown"],
            onlyMainContent: true,
          },
          {
            headers: {
              Authorization: `Bearer ${firecrawlApiKey}`,
              "Content-Type": "application/json",
            },
            timeout: 30000,
          }
        );

        const markdown = scrapeResponse.data.data?.markdown || scrapeResponse.data.markdown;
        if (markdown) {
          scrapedContent.push(`--- Page: ${pageUrl} ---\n${markdown}`);
        }
      } catch (e) {
        console.error(`Error scraping ${pageUrl}:`, e);
      }
    }

    console.log(`Scraped ${scrapedContent.length} pages`);

    return {
      url: formattedUrl,
      pages: urls,
      content: scrapedContent.join("\n\n"),
      pageCount: scrapedContent.length,
    };
  } catch (error: any) {
    console.error("Firecrawl scraping error:", error.response?.data || error.message);
    throw new Error(`Failed to scrape website: ${error.message}`);
  }
}

/**
 * Step 2: Analyze content and generate SEO queries
 * Uses OpenAI GPT-5.2 (or fallback to GPT-4o) for analysis
 */
export async function analyzeContentForSEO(
  content: string,
  url: string,
  openaiApiKey: string
): Promise<AnalysisResult> {
  try {
    const systemPrompt = `You are an SEO expert analyzing a company's website content. Your task is to:
1. Understand what the company does, their products/services, and target audience
2. Generate 10-15 strategic search queries that potential customers might use to find solutions like this company offers
3. Focus on high-intent, commercial queries that indicate buying intent

You MUST respond with a valid JSON object containing:
- companyDescription: A brief 2-3 sentence description of what the company does
- targetAudience: Who their ideal customers are
- queries: An array of 10-15 search queries

The queries should be:
- Specific enough to be actionable
- Include a mix of informational and transactional intent
- Cover different stages of the buyer journey

IMPORTANT: Return ONLY valid JSON, no markdown or other text.`;

    const userPrompt = `Analyze this website content and generate SEO queries:

Website URL: ${url}

Content:
${content.substring(0, 15000)}

Respond with a JSON object containing companyDescription, targetAudience, and queries array.`;

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o", // Using GPT-4o for faster analysis
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.6,
        max_tokens: 2048,
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    const messageContent = response.data.choices?.[0]?.message?.content;
    if (!messageContent) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON response
    let analysis;
    try {
      let jsonStr = messageContent.trim();
      jsonStr = jsonStr.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      analysis = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("Failed to parse AI response:", messageContent);
      throw new Error("Failed to parse AI response");
    }

    console.log(`Generated ${analysis.queries?.length || 0} queries`);

    return analysis as AnalysisResult;
  } catch (error: any) {
    console.error("Content analysis error:", error.response?.data || error.message);
    throw new Error(`Failed to analyze content: ${error.message}`);
  }
}

/**
 * Step 3: Search for competitors using Perplexity Sonar
 * Identifies top 5 ranking pages and analyzes why they rank well
 */
export async function searchCompetitors(
  query: string,
  companyUrl: string,
  perplexityApiKey: string
): Promise<SearchResult> {
  try {
    console.log("Searching for competitors:", query);

    const response = await axios.post(
      "https://api.perplexity.ai/chat/completions",
      {
        model: "sonar",
        messages: [
          {
            role: "system",
            content: `You are analyzing search results for SEO purposes. For the given query, identify the top 5 ranking websites/pages and analyze why they rank well. Focus on:
- Content quality and depth
- Key topics covered
- SEO techniques used (headings, keywords, etc.)
- Unique value propositions

Return a JSON object with:
- analysis: Overall analysis of the search landscape
- competitors: Array of {url, title, position, insights} for top 5 results`,
          },
          {
            role: "user",
            content: `Search query: "${query}"

The company ${companyUrl} wants to rank for this query. Analyze the top 5 results and provide:
1. Overall search landscape analysis
2. Top 5 ranking URLs with titles, positions, and key insights

Return as JSON with "analysis" and "competitors" fields.`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${perplexityApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    const messageContent = response.data.choices?.[0]?.message?.content;
    if (!messageContent) {
      throw new Error("No content in search response");
    }

    // Try to parse as JSON, fallback to text analysis
    let result: SearchResult;
    try {
      const parsed = JSON.parse(messageContent);
      result = {
        query,
        analysis: parsed.analysis || messageContent,
        competitors: parsed.competitors || [],
      };
    } catch {
      // If not JSON, create structured result from text
      result = {
        query,
        analysis: messageContent,
        competitors: [],
      };
    }

    console.log(`Found ${result.competitors.length} competitors for: ${query}`);
    return result;
  } catch (error: any) {
    console.error("Competitor search error:", error.response?.data || error.message);
    throw new Error(`Failed to search competitors: ${error.message}`);
  }
}

/**
 * Step 4: Generate content guidelines based on competitor analysis
 */
export async function generateContentGuideline(
  query: string,
  companyDescription: string,
  targetAudience: string,
  searchResult: SearchResult,
  openaiApiKey: string
): Promise<ContentGuideline> {
  try {
    const prompt = `You are an SEO content strategist. Based on competitor analysis, create a content guideline.

Query: ${query}
Company: ${companyDescription}
Target Audience: ${targetAudience}

Competitor Analysis:
${searchResult.analysis}

Competitors:
${searchResult.competitors.map((c, i) => `${i + 1}. ${c.title} (${c.url})\n   Insights: ${c.insights.join(", ")}`).join("\n")}

Generate a content guideline with:
- title: SEO-optimized title for the content
- currentGaps: What's missing in current top results
- competitorStrengths: What competitors do well
- recommendedApproach: How to create better content
- keyDifferentiators: Unique angles to stand out
- targetWordCount: Recommended word count
- primaryKeywords: Main keywords to target
- secondaryKeywords: Supporting keywords

Return ONLY valid JSON.`;

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an SEO content strategist. Return ONLY valid JSON.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2048,
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    const messageContent = response.data.choices?.[0]?.message?.content;
    if (!messageContent) {
      throw new Error("No content in guideline response");
    }

    const guideline = JSON.parse(messageContent);
    return guideline as ContentGuideline;
  } catch (error: any) {
    console.error("Guideline generation error:", error.response?.data || error.message);
    throw new Error(`Failed to generate content guideline: ${error.message}`);
  }
}

/**
 * Step 5: Generate optimized content based on guideline
 */
export async function generateOptimizedContent(
  query: string,
  guideline: ContentGuideline,
  companyDescription: string,
  targetAudience: string,
  scrapedContent: string,
  openaiApiKey: string
): Promise<QueryContent> {
  try {
    const prompt = `You are an expert SEO content writer. Create high-quality, optimized content.

Query: ${query}
Company: ${companyDescription}
Target Audience: ${targetAudience}

Content Guideline:
- Title: ${guideline.title}
- Recommended Approach: ${guideline.recommendedApproach}
- Key Differentiators: ${guideline.keyDifferentiators.join(", ")}
- Target Word Count: ${guideline.targetWordCount}
- Primary Keywords: ${guideline.primaryKeywords.join(", ")}
- Secondary Keywords: ${guideline.secondaryKeywords.join(", ")}

Company Content (for reference):
${scrapedContent.substring(0, 3000)}

Generate:
1. Complete HTML content (${guideline.targetWordCount} words)
2. SEO meta title (60 chars)
3. SEO meta description (155 chars)
4. Brief summary (2-3 sentences)

Return as JSON with: html, metaTitle, metaDescription, summary`;

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-5.2",
        temperature: 0.8,
        max_completion_tokens: 8000,
        reasoning_effort: "medium",
        messages: [
          {
            role: "system",
            content: "You are an expert SEO content writer. Create engaging, optimized content. Return ONLY valid JSON.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 180000, // 3 minutes for content generation
      }
    );

    const messageContent = response.data.choices?.[0]?.message?.content;
    if (!messageContent) {
      throw new Error("No content in generation response");
    }

    const content = JSON.parse(messageContent);
    return content as QueryContent;
  } catch (error: any) {
    console.error("Content generation error:", error.response?.data || error.message);
    throw new Error(`Failed to generate content: ${error.message}`);
  }
}
