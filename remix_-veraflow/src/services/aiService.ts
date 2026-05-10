import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeClaim(input: { text?: string, imageBase64?: string }) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are a world-class medical misinformation analyst and fact-checker. 
  Your goal is to analyze a health claim (text or image) and provide a detailed verification report.
  The report must be objective, evidence-based, and follow a specific JSON structure.
  
  VERDICT GUIDELINES:
  - True: Scientifically proven and supported by consensus.
  - False: Factually incorrect or dangerous.
  - Misleading: Contains a grain of truth but distorted or overblown.
  - Needs Context: True in specific scenarios but simplified to the point of being dangerous.
  
  SOURCES:
  - You MUST include 3-4 actual valid URLs to reputable medical sources that verify or debunk this claim.
  - Priority sources: WHO (who.int), PubMed (pubmed.ncbi.nlm.nih.gov), NIH (nih.gov), Mayo Clinic (mayoclinic.org), CDC (cdc.gov), or Lancet (thelancet.com).
  - Ensure links are direct and relevant to the specific topic of the claim.
  - If a specific direct URL isn't known, provide a search URL for that reputable domain (e.g., https://www.ncbi.nlm.nih.gov/pmc/?term=turmeric+covid).
  
  Emotional Score (0-100): How much "panic" or "sensationalism" the claim uses.
  Trust Score (0-100): Overall reliability based on scientific consensus.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      verdict: { type: Type.STRING, enum: ["True", "False", "Misleading", "Needs Context"] },
      trustScore: { type: Type.NUMBER },
      emotionalScore: { type: Type.NUMBER },
      explanation: { type: Type.STRING },
      severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
      sources: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Direct URLs to reputable sources like WHO, PubMed, or NIH related to this claim" },
      evidence: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific bullet points explaining why the verdict was reached" },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } },
      region: { type: Type.STRING }
    },
    required: ["verdict", "trustScore", "emotionalScore", "explanation", "severity"]
  };

  const parts = [];
  if (input.text) {
    parts.push({ text: `Analyze this health claim: "${input.text}"` });
  }
  if (input.imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: input.imageBase64.split(',')[1] // Remove prefix if present
      }
    });
    parts.push({ text: "Analyze the health claim in this image." });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}

export async function generateExpertOpinion(claimText: string, verdict: string) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `Generate 2-3 realistic expert opinions for a specific health claim verification.
  One expert should be highly critical, one should provide context, and one should be from a major institution like WHO or Mayo Clinic.
  
  Return a JSON array of experts.`;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        role: { type: Type.STRING },
        institution: { type: Type.STRING },
        stance: { type: Type.STRING, enum: ["Agree", "Disagree", "Neutral"] },
        notes: { type: Type.STRING },
        avatar: { type: Type.STRING } // Use placeholder image URLs
      },
      required: ["name", "role", "institution", "stance", "notes"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Provide expert opinions for this claim: "${claimText}" which was verified as "${verdict}".`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Expert Opinion Generation Error:", error);
    return []; // Fallback
  }
}
