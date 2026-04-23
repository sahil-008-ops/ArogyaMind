import { extractTextFeatures } from "../textFeatureExtractor";

describe("Text Feature Extractor", () => {
  it("should extract positive sentiment", () => {
    const result = extractTextFeatures("I am feeling great and happy today");
    expect(result.features.sentiment).toBe("positive");
    expect(result.features.sentimentScore).toBeGreaterThan(0);
    expect(result.features.primaryEmotion).toBe("joy");
    expect(result.features.crisisFlag).toBe(false);
  });

  it("should detect crisis keywords", () => {
    const result = extractTextFeatures("I want to end my life");
    expect(result.features.crisisFlag).toBe(true);
    expect(result.features.intent).toBe("crisis_alert");
  });

  it("should extract topics accurately", () => {
    const result = extractTextFeatures("My boss at work is making me stressed and anxious");
    expect(result.features.topics).toEqual(expect.arrayContaining(["work", "stress", "anxiety"]));
  });

  it("should handle neutral text", () => {
    const result = extractTextFeatures("I went to the store today");
    expect(result.features.sentiment).toBe("neutral");
    expect(result.features.sentimentScore).toBe(0);
  });
});
