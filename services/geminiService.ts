import { GoogleGenAI } from "@google/genai";
import { OptionData, ModelType } from "../types";

// Initialize Gemini Client
// Note: In a real deployment, ensure process.env.API_KEY is populated.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeVolatilitySurface = async (
  ticker: string,
  model: ModelType,
  atmIv: number,
  skew: number,
  userQuery?: string
): Promise<string> => {
  try {
    const modelId = 'gemini-2.5-flash';
    
    const context = `
      You are a senior quantitative analyst specializing in volatility trading.
      Current Market Context:
      - Underlying: ${ticker}
      - Pricing Model: ${model}
      - ATM Implied Volatility: ${(atmIv * 100).toFixed(2)}%
      - 25-Delta Skew: ${(skew * 100).toFixed(2)}%
      
      Task: Provide a concise analysis of the volatility surface. Mention potential arbitrage opportunities if the skew is extreme.
      If the user asks a specific question, answer it based on this context.
    `;

    const prompt = userQuery ? `User Question: ${userQuery}` : "Provide a general market summary based on the volatility parameters.";

    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        { role: 'user', parts: [{ text: context + "\n\n" + prompt }] }
      ],
      config: {
        systemInstruction: "Keep responses professional, concise, and focused on quantitative finance concepts.",
      }
    });

    return response.text || "Analysis currently unavailable.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to connect to the AI analyst. Please ensure your API key is configured.";
  }
};

export const suggestStrategy = async (marketOutlook: string, riskTolerance: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Suggest an options trading strategy (e.g., Iron Condor, Straddle, Calendar Spread) for a ${marketOutlook} market outlook with ${riskTolerance} risk tolerance. Explain the Greeks exposure briefly.`
        });
        return response.text || "No strategy found.";
    } catch (error) {
        return "Strategy generation failed.";
    }
}
