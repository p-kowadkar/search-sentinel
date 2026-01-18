import axios from "axios";

/**
 * Publish to Hashnode using GraphQL API
 */
export async function publishToHashnode(
  brandName: string,
  title: string,
  content: string,
  hashnodeApiKey?: string
): Promise<{ platform: string; url: string; success: boolean; error?: string }> {
  try {
    if (!hashnodeApiKey) {
      return {
        platform: "Hashnode",
        url: "",
        success: false,
        error: "Hashnode API key required",
      };
    }

    // GraphQL mutation to create a post
    const mutation = `
      mutation CreatePublicationPost($input: CreateStoryInput!) {
        createPublicationStory(input: $input) {
          post {
            slug
            url
          }
        }
      }
    `;

    const variables = {
      input: {
        title: title,
        contentMarkdown: content,
        tags: [
          { slug: "business", name: "Business" },
          { slug: "local", name: "Local" },
        ],
        publicationId: "", // User needs to provide their publication ID
      },
    };

    const response = await axios.post(
      "https://gql.hashnode.com/",
      {
        query: mutation,
        variables,
      },
      {
        headers: {
          Authorization: hashnodeApiKey,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    if (response.data.errors) {
      return {
        platform: "Hashnode",
        url: "",
        success: false,
        error: response.data.errors[0]?.message || "Failed to publish",
      };
    }

    return {
      platform: "Hashnode",
      url: response.data.data.createPublicationStory.post.url,
      success: true,
    };
  } catch (error: any) {
    return {
      platform: "Hashnode",
      url: "",
      success: false,
      error: error.message || "Failed to publish to Hashnode",
    };
  }
}
