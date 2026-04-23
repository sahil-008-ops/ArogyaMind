const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || "AIzaSyA--lF8eneo5G4UVWsKPaU41U_Bqzb4ph0";

async function listModels() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await res.json();
  if (data.models) {
    console.log("Available models supporting generateContent:");
    data.models.forEach(m => {
      if (m.supportedGenerationMethods.includes('generateContent')) {
        console.log("-", m.name.replace('models/', ''));
      }
    });
  } else {
    console.log("Error:", data);
  }
}

listModels();
