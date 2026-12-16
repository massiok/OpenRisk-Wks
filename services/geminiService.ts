
import { GoogleGenAI, Type } from "@google/genai";
import { IntelligenceResponse } from "../types";

// Always use process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCountryBriefing = async (countryName: string): Promise<IntelligenceResponse> => {
  const proxyBase = import.meta.env.VITE_BRIEFING_PROXY_URL?.trim();
  if (proxyBase) {
    const res = await fetch(`${proxyBase.replace(/\/$/, '')}/api/briefing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ country_name: countryName }),
    });
    if (!res.ok) {
      throw new Error(`Briefing proxy error (${res.status})`);
    }
    return (await res.json()) as IntelligenceResponse;
  }

  const prompt = `Provide a high-level geopolitical intelligence briefing for ${countryName}. 
  Evaluate the current risk landscape based on political stability, conflict potential, and economic outlook. 
  Be professional and factual.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "A one-sentence executive summary of the risk situation." },
          politicalStability: { type: Type.STRING, description: "Analysis of the current political climate." },
          conflictPotential: { type: Type.STRING, description: "Assessment of internal or external conflict risks." },
          economicRisk: { type: Type.STRING, description: "Key economic indicators affecting stability." },
          keyThreats: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "A list of 3-5 specific threats identified." 
          },
        },
        required: ["summary", "politicalStability", "conflictPotential", "economicRisk", "keyThreats"]
      },
      systemInstruction: "You are a senior geopolitical risk analyst for a global intelligence agency. Provide concise, expert briefings."
    }
  });

  try {
    // response.text is a getter, do not use text()
    const text = response.text || "{}";
    return JSON.parse(text.trim()) as IntelligenceResponse;
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("Intelligence parsing failed");
  }
};
