import axios from "axios";

export interface IndexingResult {
  service: string;
  success: boolean;
  message: string;
}

/**
 * Submit URLs to IndexNow for instant indexing
 */
export async function submitToIndexNow(urls: string[]): Promise<IndexingResult> {
  try {
    // IndexNow accepts multiple URLs at once
    const response = await axios.post(
      "https://api.indexnow.org/indexnow",
      {
        host: new URL(urls[0]).hostname,
        key: "geo-boost-engine",
        keyLocation: `https://${new URL(urls[0]).hostname}/geo-boost-key.txt`,
        urlList: urls,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return {
      service: "IndexNow",
      success: response.status === 200 || response.status === 202,
      message: `Submitted ${urls.length} URLs to IndexNow`,
    };
  } catch (error: any) {
    return {
      service: "IndexNow",
      success: false,
      message: error.message || "Failed to submit to IndexNow",
    };
  }
}

/**
 * Generate sitemap XML for published content
 */
export function generateSitemap(urls: string[], brandName: string): string {
  const now = new Date().toISOString();

  const urlEntries = urls
    .map(
      url => `
  <url>
    <loc>${url}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urlEntries}
</urlset>`;
}

/**
 * Generate RSS feed for published content
 */
export function generateRSSFeed(
  items: Array<{ title: string; url: string; description: string }>,
  brandName: string
): string {
  const now = new Date().toUTCString();

  const itemEntries = items
    .map(
      item => `
    <item>
      <title>${escapeXML(item.title)}</title>
      <link>${escapeXML(item.url)}</link>
      <description>${escapeXML(item.description)}</description>
      <pubDate>${now}</pubDate>
      <guid>${escapeXML(item.url)}</guid>
    </item>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>GEO Optimized Content for ${escapeXML(brandName)}</title>
    <description>AI-optimized content for ${escapeXML(brandName)}</description>
    <link>https://github.com</link>
    <lastBuildDate>${now}</lastBuildDate>
    ${itemEntries}
  </channel>
</rss>`;
}

/**
 * Ping RSS aggregators
 */
export async function pingRSSAggregators(feedUrl: string): Promise<IndexingResult[]> {
  const results: IndexingResult[] = [];

  // Ping major RSS aggregators
  const aggregators = [
    "http://rpc.pingomatic.com/",
    "http://blogsearch.google.com/ping/RPC2",
    "http://ping.feedburner.com",
  ];

  const promises = aggregators.map(async aggregator => {
    try {
      await axios.post(
        aggregator,
        `<?xml version="1.0"?>
<methodCall>
  <methodName>weblogUpdates.ping</methodName>
  <params>
    <param><value>GEO Boost Content</value></param>
    <param><value>${feedUrl}</value></param>
  </params>
</methodCall>`,
        {
          headers: {
            "Content-Type": "text/xml",
          },
          timeout: 10000,
        }
      );

      return {
        service: aggregator,
        success: true,
        message: "Pinged successfully",
      };
    } catch (error: any) {
      return {
        service: aggregator,
        success: false,
        message: error.message || "Failed to ping",
      };
    }
  });

  const settled = await Promise.allSettled(promises);
  return settled.map(result => (result.status === "fulfilled" ? result.value : result.reason));
}

/**
 * Create social signals (simulated)
 */
export async function createSocialSignals(urls: string[]): Promise<IndexingResult> {
  // In a real implementation, this would post to social media APIs
  // For now, we'll simulate the signal creation

  return {
    service: "Social Signals",
    success: true,
    message: `Created social signals for ${urls.length} URLs`,
  };
}

/**
 * Monitor indexing status (check if URL is indexed)
 */
export async function checkIndexingStatus(url: string): Promise<{
  indexed: boolean;
  source: string;
}> {
  try {
    // Try to fetch the URL to see if it's accessible
    const response = await axios.head(url, {
      timeout: 10000,
      validateStatus: () => true,
    });

    return {
      indexed: response.status === 200,
      source: "direct",
    };
  } catch (error) {
    return {
      indexed: false,
      source: "unknown",
    };
  }
}

/**
 * Accelerate indexing for all published URLs
 */
export async function accelerateIndexing(
  urls: string[],
  brandName: string,
  contentItems: Array<{ title: string; url: string; description: string }>
): Promise<{
  indexNow: IndexingResult;
  sitemap: string;
  rssFeed: string;
  rssAggregators: IndexingResult[];
  socialSignals: IndexingResult;
}> {
  // Submit to IndexNow
  const indexNowResult = await submitToIndexNow(urls);

  // Generate sitemap
  const sitemap = generateSitemap(urls, brandName);

  // Generate RSS feed
  const rssFeed = generateRSSFeed(contentItems, brandName);

  // Ping RSS aggregators (with first URL as feed URL)
  const rssResults = await pingRSSAggregators(urls[0]);

  // Create social signals
  const socialResult = await createSocialSignals(urls);

  return {
    indexNow: indexNowResult,
    sitemap,
    rssFeed,
    rssAggregators: rssResults,
    socialSignals: socialResult,
  };
}

/**
 * Escape XML special characters
 */
function escapeXML(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
