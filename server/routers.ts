import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { executeComprehensiveBoost } from "./geoBoostComprehensive";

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
            pastebin: z.string().optional(),
            medium: z.string().optional(),
            devTo: z.string().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await executeComprehensiveBoost(input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
