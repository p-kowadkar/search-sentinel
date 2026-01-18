export type BusinessType = "local_business" | "event" | "online_business" | "professional_service" | "other";

export interface BusinessTypeDetection {
  type: BusinessType;
  confidence: number;
  suggestedKeywords: string[];
  schemaType: string;
}

/**
 * Detect business type from description
 */
export function detectBusinessType(description: string, businessType?: BusinessType): BusinessTypeDetection {
  const lowerDesc = description.toLowerCase();

  // If explicitly provided, use it
  if (businessType && businessType !== "other") {
    return getBusinessStrategy(businessType, description);
  }

  // Event detection
  if (
    lowerDesc.match(/hackathon|conference|workshop|meetup|event|summit|seminar|webinar|competition/)
  ) {
    return getBusinessStrategy("event", description);
  }

  // Local business detection
  if (
    lowerDesc.match(/restaurant|cafe|coffee|shop|store|salon|gym|clinic|doctor|dentist|vet|bakery|bar/)
  ) {
    return getBusinessStrategy("local_business", description);
  }

  // Online business detection
  if (
    lowerDesc.match(/saas|software|app|platform|tool|service|online|digital|cloud|api/)
  ) {
    return getBusinessStrategy("online_business", description);
  }

  // Professional service detection
  if (
    lowerDesc.match(/lawyer|attorney|consultant|accountant|coach|therapist|counselor|advisor/)
  ) {
    return getBusinessStrategy("professional_service", description);
  }

  // Default to other
  return {
    type: "other",
    confidence: 0.5,
    suggestedKeywords: extractKeywords(description),
    schemaType: "Organization",
  };
}

/**
 * Get optimization strategy for business type
 */
function getBusinessStrategy(type: BusinessType, description: string): BusinessTypeDetection {
  switch (type) {
    case "local_business":
      return {
        type: "local_business",
        confidence: 0.9,
        suggestedKeywords: generateLocalBusinessKeywords(description),
        schemaType: "LocalBusiness",
      };

    case "event":
      return {
        type: "event",
        confidence: 0.9,
        suggestedKeywords: generateEventKeywords(description),
        schemaType: "Event",
      };

    case "online_business":
      return {
        type: "online_business",
        confidence: 0.9,
        suggestedKeywords: generateOnlineBusinessKeywords(description),
        schemaType: "SoftwareApplication",
      };

    case "professional_service":
      return {
        type: "professional_service",
        confidence: 0.9,
        suggestedKeywords: generateProfessionalServiceKeywords(description),
        schemaType: "ProfessionalService",
      };

    default:
      return {
        type: "other",
        confidence: 0.5,
        suggestedKeywords: extractKeywords(description),
        schemaType: "Organization",
      };
  }
}

/**
 * Generate keywords for local businesses
 */
function generateLocalBusinessKeywords(description: string): string[] {
  const keywords: string[] = [];
  const lowerDesc = description.toLowerCase();

  // Extract business category
  const categories = [
    "coffee shop",
    "restaurant",
    "cafe",
    "bakery",
    "bar",
    "salon",
    "gym",
    "clinic",
    "doctor",
    "dentist",
    "vet",
  ];

  const category = categories.find(cat => lowerDesc.includes(cat)) || "business";

  // Add location-based keywords
  keywords.push(`best ${category} near me`);
  keywords.push(`top ${category} in [city]`);
  keywords.push(`${category} [neighborhood]`);
  keywords.push(`where to find ${category}`);

  // Add specific features
  if (lowerDesc.includes("organic") || lowerDesc.includes("natural")) {
    keywords.push(`organic ${category}`);
  }
  if (lowerDesc.includes("family") || lowerDesc.includes("kid")) {
    keywords.push(`family-friendly ${category}`);
  }
  if (lowerDesc.includes("outdoor") || lowerDesc.includes("patio")) {
    keywords.push(`${category} with outdoor seating`);
  }

  return keywords;
}

/**
 * Generate keywords for events
 */
function generateEventKeywords(description: string): string[] {
  const keywords: string[] = [];
  const lowerDesc = description.toLowerCase();

  // Extract event type
  const eventTypes = [
    "hackathon",
    "conference",
    "workshop",
    "meetup",
    "summit",
    "seminar",
    "webinar",
    "competition",
  ];

  const eventType = eventTypes.find(type => lowerDesc.includes(type)) || "event";

  // Add time-based keywords
  keywords.push(`${eventType} 2026`);
  keywords.push(`upcoming ${eventType}`);
  keywords.push(`${eventType} near me`);

  // Add topic-based keywords
  if (lowerDesc.includes("ai") || lowerDesc.includes("artificial intelligence")) {
    keywords.push(`AI ${eventType}`);
    keywords.push(`artificial intelligence ${eventType}`);
  }
  if (lowerDesc.includes("tech") || lowerDesc.includes("technology")) {
    keywords.push(`tech ${eventType}`);
  }

  // Add location-based
  keywords.push(`${eventType} in [city]`);
  keywords.push(`best ${eventType} [city]`);

  return keywords;
}

/**
 * Generate keywords for online businesses
 */
function generateOnlineBusinessKeywords(description: string): string[] {
  const keywords: string[] = [];
  const lowerDesc = description.toLowerCase();

  // Extract product type
  const productTypes = ["saas", "software", "app", "platform", "tool", "service"];
  const productType = productTypes.find(type => lowerDesc.includes(type)) || "software";

  // Add comparison keywords
  keywords.push(`best ${productType} for [use case]`);
  keywords.push(`${productType} vs alternatives`);
  keywords.push(`top ${productType} tools`);

  // Add use-case keywords
  keywords.push(`how to use ${productType}`);
  keywords.push(`${productType} tutorial`);
  keywords.push(`${productType} guide`);

  // Add feature-based
  if (lowerDesc.includes("free") || lowerDesc.includes("open source")) {
    keywords.push(`free ${productType}`);
  }
  if (lowerDesc.includes("enterprise") || lowerDesc.includes("business")) {
    keywords.push(`enterprise ${productType}`);
  }

  return keywords;
}

/**
 * Generate keywords for professional services
 */
function generateProfessionalServiceKeywords(description: string): string[] {
  const keywords: string[] = [];
  const lowerDesc = description.toLowerCase();

  // Extract service type
  const serviceTypes = [
    "lawyer",
    "attorney",
    "consultant",
    "accountant",
    "coach",
    "therapist",
    "counselor",
  ];

  const serviceType = serviceTypes.find(type => lowerDesc.includes(type)) || "professional";

  // Add location-based keywords
  keywords.push(`${serviceType} near me`);
  keywords.push(`best ${serviceType} in [city]`);
  keywords.push(`top rated ${serviceType}`);

  // Add specialty-based
  keywords.push(`${serviceType} for [specialty]`);
  keywords.push(`how to choose a ${serviceType}`);
  keywords.push(`${serviceType} consultation`);

  return keywords;
}

/**
 * Extract general keywords from description
 */
function extractKeywords(description: string): string[] {
  const words = description
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(word => word.length > 3);

  // Remove common words
  const stopWords = new Set([
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "have",
    "will",
    "your",
    "they",
    "been",
    "their",
    "what",
    "which",
    "when",
    "where",
    "about",
  ]);

  const filtered = words.filter(word => !stopWords.has(word));

  // Return top 5 unique words
  return Array.from(new Set(filtered)).slice(0, 5);
}
