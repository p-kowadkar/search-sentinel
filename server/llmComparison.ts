import axios from "axios";

/**
 * LLM Comparison - Test how different AI models respond to queries
 * Supports: OpenAI, Google Gemini, X.AI (Grok), Perplexity
 */

export type LLMProvider = "openai" | "google" | "xai" | "perplexity";

export interface LLMBenchmarkResult {
  provider: LLMProvider;
  providerName: string;
  available: boolean;
  response?: string;
  relevanceScore?: number;
  keyTopics?: string[];
  error?: string;
}

export interface LLMComparisonResult {
  query: string;
  results: LLMBenchmarkResult[];
  correlationAnalysis?: string;
}

/**
 * Test OpenAI (ChatGPT) response
 */
async function testOpenAI(query: string, apiKey: string): Promise<LLMBenchmarkResult> {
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
        max_tokens: 500,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const content = response.data.choices?.[0]?.message?.content || "";

    return {
      provider: "openai",
      providerName: "ChatGPT (OpenAI)",
      available: true,
      response: content,
    };
  } catch (error: any) {
    console.error("OpenAI test error:", error.message);
    return {
      provider: "openai",
      providerName: "ChatGPT (OpenAI)",
      available: false,
      error: error.message,
    };
  }
}

/**
 * Test Google Gemini response
 */
async function testGemini(query: string, apiKey: string): Promise<LLMBenchmarkResult> {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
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
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const content = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return {
      provider: "google",
      providerName: "Gemini (Google)",
      available: true,
      response: content,
    };
  } catch (error: any) {
    console.error("Gemini test error:", error.message);
    return {
      provider: "google",
      providerName: "Gemini (Google)",
      available: false,
      error: error.message,
    };
  }
}

/**
 * Test X.AI (Grok) response
 */
async function testXAI(query: string, apiKey: string): Promise<LLMBenchmarkResult> {
  try {
    const response = await axios.post(
      "https://api.x.ai/v1/chat/completions",
      {
        model: "grok-beta",
        messages: [
          {
            role: "user",
            content: query,
          },
        ],
        max_tokens: 500,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const content = response.data.choices?.[0]?.message?.content || "";

    return {
      provider: "xai",
      providerName: "Grok (X.AI)",
      available: true,
      response: content,
    };
  } catch (error: any) {
    console.error("X.AI test error:", error.message);
    return {
      provider: "xai",
      providerName: "Grok (X.AI)",
      available: false,
      error: error.message,
    };
  }
}

/**
 * Test Perplexity response
 */
async function testPerplexity(query: string, apiKey: string): Promise<LLMBenchmarkResult> {
  try {
    const response = await axios.post(
      "https://api.perplexity.ai/chat/completions",
      {
        model: "sonar",
        messages: [
          {
            role: "user",
            content: query,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const content = response.data.choices?.[0]?.message?.content || "";

    return {
      provider: "perplexity",
      providerName: "Perplexity",
      available: true,
      response: content,
    };
  } catch (error: any) {
    console.error("Perplexity test error:", error.message);
    return {
      provider: "perplexity",
      providerName: "Perplexity",
      available: false,
      error: error.message,
    };
  }
}

/**
 * Analyze relevance of LLM response to brand
 */
async function analyzeRelevance(
  response: string,
  brandName: string,
  openaiApiKey: string
): Promise<{ score: number; topics: string[] }> {
  try {
    const prompt = `Analyze this AI response for mentions of "${brandName}".

Response:
${response}

Return JSON with:
- score: 0-100 (how prominently ${brandName} is mentioned)
- topics: array of key topics mentioned

Score guide:
- 0: Not mentioned at all
- 25: Mentioned briefly in passing
- 50: Mentioned as one of several options
- 75: Mentioned prominently as a top option
- 100: Featured as the primary/best option`;

    const analysisResponse = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an AI response analyzer. Return ONLY valid JSON.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 200,
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    const content = analysisResponse.data.choices?.[0]?.message?.content;
    if (!content) {
      return { score: 0, topics: [] };
    }

    const parsed = JSON.parse(content);
    return {
      score: parsed.score || 0,
      topics: parsed.topics || [],
    };
  } catch (error) {
    console.error("Relevance analysis error:", error);
    return { score: 0, topics: [] };
  }
}

/**
 * Compare how different LLMs respond to a query
 */
export async function compareLLMs(
  query: string,
  brandName: string,
  apiKeys: {
    openai?: string;
    gemini?: string;
    xai?: string;
    perplexity?: string;
  }
): Promise<LLMComparisonResult> {
  const results: LLMBenchmarkResult[] = [];

  // Test all available providers in parallel
  const promises: Promise<LLMBenchmarkResult>[] = [];

  if (apiKeys.openai) {
    promises.push(testOpenAI(query, apiKeys.openai));
  }

  if (apiKeys.gemini) {
    promises.push(testGemini(query, apiKeys.gemini));
  }

  if (apiKeys.xai) {
    promises.push(testXAI(query, apiKeys.xai));
  }

  if (apiKeys.perplexity) {
    promises.push(testPerplexity(query, apiKeys.perplexity));
  }

  const llmResults = await Promise.all(promises);
  results.push(...llmResults);

  // Analyze relevance for successful responses
  if (apiKeys.openai) {
    for (const result of results) {
      if (result.available && result.response) {
        const { score, topics } = await analyzeRelevance(
          result.response,
          brandName,
          apiKeys.openai
        );
        result.relevanceScore = score;
        result.keyTopics = topics;
      }
    }
  }

  return {
    query,
    results,
  };
}
