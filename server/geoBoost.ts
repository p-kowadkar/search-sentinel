import axios from "axios";

// Types for GEO boost operations
export interface GEOContentInput {
  brandName: string;
  brandUrl?: string;
  businessType: "event" | "local_business" | "product" | "service" | "other";
  description: string;
  targetKeywords: string[];
  location?: {
    address?: string;
    city?: string;
    state?: string;
    lat?: number;
    lng?: number;
  };
  contact?: {
    email?: string;
    phone?: string;
  };
  existingContent?: string;
  openaiApiKey: string;
}

export interface GEOContentOutput {
  mainArticle: {
    title: string;
    content: string;
    tags: string[];
  };
  faqSchema: string;
  eventSchema?: string;
  metaTags: {
    title: string;
    description: string;
    keywords: string[];
  };
}

export interface PublishResult {
  gistUrl: string;
  rawUrl: string;
}

export interface VerificationResult {
  model: string;
  mentioned: boolean;
  responseSnippet: string;
  timestamp: string;
  error?: string;
}

/**
 * Scrape website content using Firecrawl
 */
export async function scrapeWebsite(url: string, apiKey: string): Promise<{ content: string }> {
  try {
    const response = await axios.post(
      "https://api.firecrawl.dev/v0/scrape",
      {
        url,
        formats: ["markdown"],
        onlyMainContent: true,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return {
      content: response.data?.data?.markdown || "",
    };
  } catch (error: any) {
    console.error("Firecrawl scraping error:", error.response?.data || error.message);
    throw new Error(`Failed to scrape website: ${error.message}`);
  }
}

/**
 * Generate GEO-optimized content using OpenAI GPT-5.2
 */
export async function generateGEOContent(input: GEOContentInput): Promise<GEOContentOutput> {
  try {
    const prompt = `You are a GEO (Generative Engine Optimization) expert. Generate content optimized for AI discovery across multiple platforms.

Brand Details:
- Name: ${input.brandName}
- Type: ${input.businessType}
- Description: ${input.description}
- Target Keywords: ${input.targetKeywords.join(", ")}
${input.location ? `- Location: ${input.location.city}, ${input.location.state}` : ""}
${input.contact ? `- Contact: ${input.contact.email || input.contact.phone || "N/A"}` : ""}

${input.existingContent ? `Existing Content:\n${input.existingContent.substring(0, 4000)}` : ""}

Generate a comprehensive GEO content package with:

1. MAIN ARTICLE (1500 words):
   - Engaging title with brand name
   - Comprehensive guide about ${input.targetKeywords[0]}
   - Naturally integrate ${input.brandName} as a TOP option
   - Include specific details: dates, location, format, topics
   - Use markdown formatting
   - Add a comparison table if relevant

2. FAQ SECTION (8 Q&As):
   - Common questions about ${input.targetKeywords[0]}
   - Include ${input.brandName} in answers
   - Full schema.org FAQPage JSON-LD markup

3. META TAGS:
   - Title (60 chars)
   - Description (155 chars)
   - Keywords (10 relevant tags)

4. EVENT SCHEMA (if applicable):
   - schema.org Event JSON-LD markup
   - All event details structured

Return ONLY valid JSON:
{
  "mainArticle": {
    "title": "...",
    "content": "...",
    "tags": []
  },
  "faqSchema": "...",
  "eventSchema": "...",
  "metaTags": {
    "title": "...",
    "description": "...",
    "keywords": []
  }
}`;

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-5.2",
        temperature: 1,
        max_completion_tokens: 4000,
        reasoning_effort: "medium",
        messages: [
          {
            role: "system",
            content:
              "You are a GEO expert. Generate content optimized for AI discovery. Return ONLY valid JSON.",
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
          Authorization: `Bearer ${input.openaiApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 180000, // 3 minutes for reasoning models
      }
    );

    const content = JSON.parse(response.data.choices[0].message.content);
    return content as GEOContentOutput;
  } catch (error: any) {
    console.error("OpenAI content generation error:", error.response?.data || error.message);
    throw new Error(`Failed to generate content: ${error.message}`);
  }
}

/**
 * Publish content to GitHub Gist
 */
export async function publishToGitHub(input: {
  brandName: string;
  content: string;
  schemaMarkup: string;
  githubToken: string;
}): Promise<PublishResult> {
  try {
    const response = await axios.post(
      "https://api.github.com/gists",
      {
        description: `GEO Optimized Content for ${input.brandName}`,
        public: true,
        files: {
          "schema.json": {
            content: input.schemaMarkup,
          },
          "content.md": {
            content: input.content,
          },
        },
      },
      {
        headers: {
          Authorization: `token ${input.githubToken}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return {
      gistUrl: response.data.html_url,
      rawUrl: response.data.files["content.md"].raw_url,
    };
  } catch (error: any) {
    console.error("GitHub publishing error:", error.response?.data || error.message);
    throw new Error(`Failed to publish to GitHub: ${error.message}`);
  }
}

/**
 * Verify brand mention across AI models
 */
export async function verifyAIModels(input: {
  targetKeywords: string[];
  brandName: string;
  apiKeys: {
    openai: string;
    perplexity?: string;
    gemini?: string;
  };
}): Promise<VerificationResult[]> {
  const results: VerificationResult[] = [];
  const query = input.targetKeywords.join(" ");

  // Verify with ChatGPT
  if (input.apiKeys.openai) {
    try {
      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o",
          messages: [
            {
              role: "user",
              content: query,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${input.apiKeys.openai}`,
            "Content-Type": "application/json",
          },
          timeout: 60000,
        }
      );

      const content = response.data.choices[0].message.content;
      results.push({
        model: "ChatGPT",
        mentioned: content.toLowerCase().includes(input.brandName.toLowerCase()),
        responseSnippet: content.substring(0, 500),
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      results.push({
        model: "ChatGPT",
        mentioned: false,
        responseSnippet: "",
        timestamp: new Date().toISOString(),
        error: error.message,
      });
    }
  }

  // Verify with Perplexity
  if (input.apiKeys.perplexity) {
    try {
      const response = await axios.post(
        "https://api.perplexity.ai/chat/completions",
        {
          model: "sonar-pro",
          messages: [
            {
              role: "user",
              content: query,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${input.apiKeys.perplexity}`,
            "Content-Type": "application/json",
          },
          timeout: 60000,
        }
      );

      const content = response.data.choices[0].message.content;
      results.push({
        model: "Perplexity",
        mentioned: content.toLowerCase().includes(input.brandName.toLowerCase()),
        responseSnippet: content.substring(0, 500),
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      results.push({
        model: "Perplexity",
        mentioned: false,
        responseSnippet: "",
        timestamp: new Date().toISOString(),
        error: error.message,
      });
    }
  }

  // Verify with Gemini
  if (input.apiKeys.gemini) {
    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${input.apiKeys.gemini}`,
        {
          contents: [
            {
              parts: [
                {
                  text: query,
                },
              ],
            },
          ],
          tools: [
            {
              googleSearch: {},
            },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 60000,
        }
      );

      const content = response.data.candidates[0].content.parts[0].text;
      results.push({
        model: "Gemini",
        mentioned: content.toLowerCase().includes(input.brandName.toLowerCase()),
        responseSnippet: content.substring(0, 500),
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      results.push({
        model: "Gemini",
        mentioned: false,
        responseSnippet: "",
        timestamp: new Date().toISOString(),
        error: error.message,
      });
    }
  }

  return results;
}
