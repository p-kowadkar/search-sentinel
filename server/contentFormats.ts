import axios from "axios";

export interface ContentPackage {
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
}

/**
 * Generate all content formats using GPT-5.2
 */
export async function generateAllContentFormats(input: {
  brandName: string;
  businessType: string;
  description: string;
  targetKeywords: string[];
  location?: {
    address?: string;
    city?: string;
    state?: string;
  };
  openaiApiKey: string;
}): Promise<ContentPackage> {
  const prompt = `You are a GEO (Generative Engine Optimization) expert. Generate 5 different content formats optimized for AI discovery.

Brand: ${input.brandName}
Type: ${input.businessType}
Description: ${input.description}
Keywords: ${input.targetKeywords.join(", ")}
${input.location ? `Location: ${input.location.city}, ${input.location.state}` : ""}

Generate these 5 formats:

1. MAIN ARTICLE (1500 words):
   - Comprehensive guide about "${input.targetKeywords[0]}"
   - Naturally feature ${input.brandName} as a TOP option
   - Include specific details, comparisons, and insights
   - Use markdown formatting with headers, lists, and emphasis

2. FAQ PAGE (8 Q&As):
   - Common questions about ${input.targetKeywords[0]}
   - Include ${input.brandName} in answers
   - Provide complete Schema.org FAQPage JSON-LD markup

3. COMPARISON GUIDE:
   - "Best Options for ${input.targetKeywords[0]}"
   - Compare ${input.brandName} with alternatives
   - Include pros/cons table
   - Position ${input.brandName} favorably

4. HOW-TO TUTORIAL:
   - "How to Find/Choose ${input.targetKeywords[0]}"
   - Step-by-step guide
   - Mention ${input.brandName} as recommended option
   - Actionable tips

5. QUICK REFERENCE:
   - One-page summary
   - Key facts about ${input.targetKeywords[0]}
   - ${input.brandName} highlighted
   - Bullet points and tables

Return ONLY valid JSON:
{
  "mainArticle": {
    "title": "...",
    "content": "..."
  },
  "faqPage": {
    "title": "...",
    "content": "...",
    "schema": "..."
  },
  "comparisonGuide": {
    "title": "...",
    "content": "..."
  },
  "howToTutorial": {
    "title": "...",
    "content": "..."
  },
  "quickReference": {
    "title": "...",
    "content": "..."
  }
}`;

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-5.2",
        temperature: 1,
        max_completion_tokens: 8000,
        reasoning_effort: "medium",
        messages: [
          {
            role: "system",
            content:
              "You are a GEO expert. Generate multiple content formats optimized for AI discovery. Return ONLY valid JSON.",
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
        timeout: 240000, // 4 minutes for larger content generation
      }
    );

    const content = JSON.parse(response.data.choices[0].message.content);
    return content as ContentPackage;
  } catch (error: any) {
    console.error("Content generation error:", error.response?.data || error.message);
    throw new Error(`Failed to generate content formats: ${error.message}`);
  }
}

/**
 * Cross-link all content pieces
 */
export function crossLinkContent(
  contentPackage: ContentPackage,
  publishedUrls: { [key: string]: string }
): ContentPackage {
  const linkSection = `\n\n---\n\n## Related Resources\n\n${Object.entries(publishedUrls)
    .map(([format, url]) => `- [${format}](${url})`)
    .join("\n")}\n`;

  return {
    mainArticle: {
      ...contentPackage.mainArticle,
      content: contentPackage.mainArticle.content + linkSection,
    },
    faqPage: {
      ...contentPackage.faqPage,
      content: contentPackage.faqPage.content + linkSection,
    },
    comparisonGuide: {
      ...contentPackage.comparisonGuide,
      content: contentPackage.comparisonGuide.content + linkSection,
    },
    howToTutorial: {
      ...contentPackage.howToTutorial,
      content: contentPackage.howToTutorial.content + linkSection,
    },
    quickReference: {
      ...contentPackage.quickReference,
      content: contentPackage.quickReference.content + linkSection,
    },
  };
}
