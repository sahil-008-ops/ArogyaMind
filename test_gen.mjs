import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";

const google = createGoogleGenerativeAI({ apiKey: "AIzaSyAZ502W6ohlokULo8oqVCKPiFL23saF_yw" });

async function testGen() {
  try {
    const result = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: "Hello, reply with just 'hello'.",
    });
    console.log("Response:", result.text);
  } catch (e) {
    console.error("Error:", e.message);
  }
}
testGen();
