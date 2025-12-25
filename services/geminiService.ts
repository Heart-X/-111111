
import { GoogleGenAI } from "@google/genai";

export const generateLuxuryWish = async (userName: string = "Valued Guest"): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, extremely luxurious, extravagant, and high-status Christmas greeting for ${userName}. Use words like 'golden', 'opulent', 'emerald', 'grandeur', and 'prosperity'. Keep it to 2 sentences max.`,
      config: {
        temperature: 0.9,
      }
    });
    return response.text || "May your holiday be filled with golden prosperity and emerald elegance.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Wishing you an opulent holiday season defined by golden grandeur.";
  }
};
