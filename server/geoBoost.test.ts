import { describe, expect, it, vi } from "vitest";
import axios from "axios";
import { scrapeWebsite, generateGEOContent, publishToGitHub, verifyAIModels } from "./geoBoost";

// Mock axios
vi.mock("axios");
const mockedAxios = vi.mocked(axios);

describe("GEO Boost Functions", () => {
  describe("scrapeWebsite", () => {
    it("should successfully scrape website content", async () => {
      const mockResponse = {
        data: {
          data: {
            markdown: "# Test Content\n\nThis is test content from the website.",
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await scrapeWebsite("https://example.com", "test-api-key");

      expect(result.content).toBe("# Test Content\n\nThis is test content from the website.");
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "https://api.firecrawl.dev/v0/scrape",
        expect.objectContaining({
          url: "https://example.com",
          formats: ["markdown"],
          onlyMainContent: true,
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer test-api-key",
          }),
        })
      );
    });

    it("should handle scraping errors", async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error("Network error"));

      await expect(scrapeWebsite("https://example.com", "test-api-key")).rejects.toThrow(
        "Failed to scrape website"
      );
    });
  });

  describe("generateGEOContent", () => {
    it("should generate GEO-optimized content", async () => {
      const mockResponse = {
        data: {
          choices: [
            {
              message: {
                content: JSON.stringify({
                  mainArticle: {
                    title: "Best Coffee Shops in NYC",
                    content: "# Best Coffee Shops in NYC\n\nContent here...",
                    tags: ["coffee", "nyc", "cafe"],
                  },
                  faqSchema: '{"@context": "https://schema.org", "@type": "FAQPage"}',
                  metaTags: {
                    title: "Best Coffee Shops in NYC",
                    description: "Discover the best coffee shops in New York City",
                    keywords: ["coffee", "nyc", "cafe"],
                  },
                }),
              },
            },
          ],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await generateGEOContent({
        brandName: "Test Cafe",
        businessType: "local_business",
        description: "A great coffee shop",
        targetKeywords: ["coffee shop nyc"],
        openaiApiKey: "test-key",
      });

      expect(result.mainArticle.title).toBe("Best Coffee Shops in NYC");
      expect(result.mainArticle.tags).toContain("coffee");
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "https://api.openai.com/v1/chat/completions",
        expect.objectContaining({
          model: "gpt-5.2",
          temperature: 1,
          reasoning_effort: "high",
        }),
        expect.any(Object)
      );
    });
  });

  describe("publishToGitHub", () => {
    it("should publish content to GitHub Gist", async () => {
      const mockResponse = {
        data: {
          html_url: "https://gist.github.com/user/abc123",
          files: {
            "content.md": {
              raw_url: "https://gist.githubusercontent.com/user/abc123/raw/content.md",
            },
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await publishToGitHub({
        brandName: "Test Brand",
        content: "# Test Content",
        schemaMarkup: '{"@type": "Organization"}',
        githubToken: "test-token",
      });

      expect(result.gistUrl).toBe("https://gist.github.com/user/abc123");
      expect(result.rawUrl).toBe("https://gist.githubusercontent.com/user/abc123/raw/content.md");
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "https://api.github.com/gists",
        expect.objectContaining({
          description: "GEO Optimized Content for Test Brand",
          public: true,
        }),
        expect.any(Object)
      );
    });
  });

  describe("verifyAIModels", () => {
    it("should verify brand mentions across AI models", async () => {
      const mockChatGPTResponse = {
        data: {
          choices: [
            {
              message: {
                content: "Test Brand is one of the best options for coffee in NYC.",
              },
            },
          ],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockChatGPTResponse);

      const result = await verifyAIModels({
        targetKeywords: ["coffee shop nyc"],
        brandName: "Test Brand",
        apiKeys: {
          openai: "test-key",
        },
      });

      expect(result).toHaveLength(1);
      expect(result[0].model).toBe("ChatGPT");
      expect(result[0].mentioned).toBe(true);
      expect(result[0].responseSnippet).toContain("Test Brand");
    });

    it("should handle verification errors gracefully", async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error("API error"));

      const result = await verifyAIModels({
        targetKeywords: ["test"],
        brandName: "Test Brand",
        apiKeys: {
          openai: "test-key",
        },
      });

      expect(result).toHaveLength(1);
      expect(result[0].mentioned).toBe(false);
      expect(result[0].error).toBeDefined();
    });
  });
});
