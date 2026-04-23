import { processTextInput } from "../textInputHandler";
import { InputStatus } from "../../types";

describe("Text Input Handler", () => {
  it("should block empty text", () => {
    const result = processTextInput("   ");
    expect(result.status).toBe(InputStatus.ERROR);
    expect(result.errors.length).toBe(1);
    expect(result.errors[0].code).toBe("TEXT_EMPTY");
  });

  it("should sanitize email addresses", () => {
    const result = processTextInput("My email is john.doe@example.com");
    expect(result.payload.sanitizedText).toBe("My email is [EMAIL_REDACTED]");
    expect(result.strippedPII.length).toBeGreaterThan(0);
    expect(result.status).toBe(InputStatus.SANITIZED);
  });

  it("should sanitize phone numbers", () => {
    const result = processTextInput("Call me at +91 98765 43210");
    expect(result.payload.sanitizedText).toBe("Call me at [PHONE_REDACTED]");
    expect(result.strippedPII.length).toBeGreaterThan(0);
  });

  it("should truncate very long inputs", () => {
    const longString = "a".repeat(5000);
    const result = processTextInput(longString);
    expect(result.payload.sanitizedText.length).toBe(4000);
    expect(result.errors.some(e => e.code === "TEXT_TOO_LONG")).toBe(true);
  });
});
