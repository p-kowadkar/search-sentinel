import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { generateGEOContent, publishToGitHub, verifyAIModels, scrapeWebsite } from "./geoBoost";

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
    // Scrape website content
    scrapeWebsite: publicProcedure
      .input(
        z.object({
          url: z.string().url(),
          apiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await scrapeWebsite(input.url, input.apiKey);
      }),

    // Generate GEO-optimized content
    generateContent: publicProcedure
      .input(
        z.object({
          brandName: z.string(),
          brandUrl: z.string().optional(),
          businessType: z.enum(["event", "local_business", "product", "service", "other"]),
          description: z.string(),
          targetKeywords: z.array(z.string()),
          location: z
            .object({
              address: z.string().optional(),
              city: z.string().optional(),
              state: z.string().optional(),
              lat: z.number().optional(),
              lng: z.number().optional(),
            })
            .optional(),
          contact: z
            .object({
              email: z.string().optional(),
              phone: z.string().optional(),
            })
            .optional(),
          existingContent: z.string().optional(),
          openaiApiKey: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await generateGEOContent(input);
      }),

    // Publish to GitHub Gist
    publishToGitHub: publicProcedure
      .input(
        z.object({
          brandName: z.string(),
          content: z.string(),
          schemaMarkup: z.string(),
          githubToken: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await publishToGitHub(input);
      }),

    // Verify with AI models
    verifyAIModels: publicProcedure
      .input(
        z.object({
          targetKeywords: z.array(z.string()),
          brandName: z.string(),
          apiKeys: z.object({
            openai: z.string(),
            perplexity: z.string().optional(),
            gemini: z.string().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await verifyAIModels(input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
