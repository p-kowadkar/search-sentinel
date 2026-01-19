import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { executeComprehensiveBoost } from "./geoBoostComprehensive";
import {
  scrapeWebsiteFull,
  analyzeContentForSEO,
  searchCompetitors,
  generateContentGuideline,
  generateOptimizedContent,
} from "./searchSentinel";
import { compareLLMs } from "./llmComparison";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  geoBoost: router({
    // Comprehensive GEO boost with all strategies
    executeComprehensiveBoost: publicProcedure
      .input(
        z.object({
          brandName: z.string(),
          brandUrl: z.string().optional(),
          businessType: z
            .enum(["event", "local_business", "online_business", "professional_service", "other"])
            .optional(),
          description: z.string(),
          targetKeywords: z.array(z.string()).optional(),
          location: z
            .object({
              address: z.string().optional(),
              city: z.string().optional(),
              state: z.string().optional(),
            })
            .optional(),
          contact: z
            .object({
              email: z.string().optional(),
              phone: z.string().optional(),
            })
            .optional(),
          apiKeys: z.object({
            openai: z.string(),
            github: z.string(),
            perplexity: z.string().optional(),
            gemini: z.string().optional(),
            firecrawl: z.string().optional(),
            hashnode: z.string().optional(),
            devTo: z.string().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await executeComprehensiveBoost(input);
      }),
  }),

  // Search Sentinel - Competitor Analysis & Content Strategy
  searchSentinel: router({
    scrape: publicProcedure
      .input(
        z.object({
          url: z.string(),
          firecrawlApiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await scrapeWebsiteFull(input.url, input.firecrawlApiKey);
      }),

    analyze: publicProcedure
      .input(
        z.object({
          content: z.string(),
          url: z.string(),
          openaiApiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await analyzeContentForSEO(input.content, input.url, input.openaiApiKey);
      }),

    searchCompetitors: publicProcedure
      .input(
        z.object({
          query: z.string(),
          companyUrl: z.string(),
          perplexityApiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await searchCompetitors(input.query, input.companyUrl, input.perplexityApiKey);
      }),

    generateGuideline: publicProcedure
      .input(
        z.object({
          query: z.string(),
          companyDescription: z.string(),
          targetAudience: z.string(),
          searchResult: z.any(),
          openaiApiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await generateContentGuideline(
          input.query,
          input.companyDescription,
          input.targetAudience,
          input.searchResult,
          input.openaiApiKey
        );
      }),

    generateContent: publicProcedure
      .input(
        z.object({
          query: z.string(),
          guideline: z.any(),
          companyDescription: z.string(),
          targetAudience: z.string(),
          scrapedContent: z.string(),
          openaiApiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await generateOptimizedContent(
          input.query,
          input.guideline,
          input.companyDescription,
          input.targetAudience,
          input.scrapedContent,
          input.openaiApiKey
        );
      }),

    compareLLMs: publicProcedure
      .input(
        z.object({
          query: z.string(),
          brandName: z.string(),
          openaiApiKey: z.string().optional(),
          geminiApiKey: z.string().optional(),
          xaiApiKey: z.string().optional(),
          perplexityApiKey: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await compareLLMs(input.query, input.brandName, {
          openai: input.openaiApiKey,
          gemini: input.geminiApiKey,
          xai: input.xaiApiKey,
          perplexity: input.perplexityApiKey,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
