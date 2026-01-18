import axios from "axios";

export interface PublishResult {
  platform: string;
  url: string;
  success: boolean;
  error?: string;
}

/**
 * Publish to GitHub Gist
 */
export async function publishToGitHubGist(
  brandName: string,
  content: string,
  schemaMarkup: string,
  githubToken: string
): Promise<PublishResult> {
  try {
    const response = await axios.post(
      "https://api.github.com/gists",
      {
        description: `GEO Optimized Content for ${brandName}`,
        public: true,
        files: {
          "schema.json": {
            content: schemaMarkup,
          },
          "content.md": {
            content: content,
          },
        },
      },
      {
        headers: {
          Authorization: `token ${githubToken}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return {
      platform: "GitHub Gist",
      url: response.data.html_url,
      success: true,
    };
  } catch (error: any) {
    return {
      platform: "GitHub Gist",
      url: "",
      success: false,
      error: error.message,
    };
  }
}

/**
 * Publish to Pastebin
 */
export async function publishToPastebin(
  brandName: string,
  content: string,
  pastebinApiKey?: string
): Promise<PublishResult> {
  try {
    if (!pastebinApiKey) {
      // Use public paste without API key
      const response = await axios.post(
        "https://pastebin.com/api/api_post.php",
        new URLSearchParams({
          api_option: "paste",
          api_dev_key: pastebinApiKey || "public",
          api_paste_code: content,
          api_paste_name: `GEO Content: ${brandName}`,
          api_paste_private: "0",
          api_paste_expire_date: "N",
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          timeout: 30000,
        }
      );

      return {
        platform: "Pastebin",
        url: response.data,
        success: true,
      };
    }

    return {
      platform: "Pastebin",
      url: "",
      success: false,
      error: "Pastebin API key required",
    };
  } catch (error: any) {
    return {
      platform: "Pastebin",
      url: "",
      success: false,
      error: error.message,
    };
  }
}

/**
 * Publish to Medium
 */
export async function publishToMedium(
  brandName: string,
  title: string,
  content: string,
  mediumToken?: string
): Promise<PublishResult> {
  try {
    if (!mediumToken) {
      return {
        platform: "Medium",
        url: "",
        success: false,
        error: "Medium API token required",
      };
    }

    // Get user ID
    const userResponse = await axios.get("https://api.medium.com/v1/me", {
      headers: {
        Authorization: `Bearer ${mediumToken}`,
      },
    });

    const userId = userResponse.data.data.id;

    // Create post
    const response = await axios.post(
      `https://api.medium.com/v1/users/${userId}/posts`,
      {
        title: title,
        contentFormat: "markdown",
        content: content,
        publishStatus: "public",
        tags: ["business", "local", "guide"],
      },
      {
        headers: {
          Authorization: `Bearer ${mediumToken}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return {
      platform: "Medium",
      url: response.data.data.url,
      success: true,
    };
  } catch (error: any) {
    return {
      platform: "Medium",
      url: "",
      success: false,
      error: error.message,
    };
  }
}

/**
 * Publish to Dev.to
 */
export async function publishToDevTo(
  brandName: string,
  title: string,
  content: string,
  devToApiKey?: string
): Promise<PublishResult> {
  try {
    if (!devToApiKey) {
      return {
        platform: "Dev.to",
        url: "",
        success: false,
        error: "Dev.to API key required",
      };
    }

    const response = await axios.post(
      "https://dev.to/api/articles",
      {
        article: {
          title: title,
          body_markdown: content,
          published: true,
          tags: ["business", "local", "guide"],
        },
      },
      {
        headers: {
          "api-key": devToApiKey,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return {
      platform: "Dev.to",
      url: response.data.url,
      success: true,
    };
  } catch (error: any) {
    return {
      platform: "Dev.to",
      url: "",
      success: false,
      error: error.message,
    };
  }
}

/**
 * Publish to multiple platforms in parallel
 */
export async function publishToAllPlatforms(input: {
  brandName: string;
  title: string;
  content: string;
  schemaMarkup: string;
  apiKeys: {
    github: string;
    pastebin?: string;
    medium?: string;
    devTo?: string;
  };
}): Promise<PublishResult[]> {
  const promises: Promise<PublishResult>[] = [];

  // Always publish to GitHub Gist
  promises.push(
    publishToGitHubGist(input.brandName, input.content, input.schemaMarkup, input.apiKeys.github)
  );

  // Optional platforms
  if (input.apiKeys.pastebin) {
    promises.push(publishToPastebin(input.brandName, input.content, input.apiKeys.pastebin));
  }

  if (input.apiKeys.medium) {
    promises.push(publishToMedium(input.brandName, input.title, input.content, input.apiKeys.medium));
  }

  if (input.apiKeys.devTo) {
    promises.push(publishToDevTo(input.brandName, input.title, input.content, input.apiKeys.devTo));
  }

  // Execute all in parallel
  const results = await Promise.allSettled(promises);

  return results.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    } else {
      return {
        platform: `Platform ${index}`,
        url: "",
        success: false,
        error: result.reason?.message || "Unknown error",
      };
    }
  });
}
