import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface FoodRecommendation {
  name: string;
  emoji: string;
  reason: string;
  price: string;
}

export async function getFoodRecommendations(mood: string, matchContext: string): Promise<FoodRecommendation[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an IPL food expert. Suggest 3 Indian snacks based on the fan's mood and the current match context.
      Mood: ${mood}
      Match Context: ${matchContext}

      Provide the response as a JSON array of objects with keys: name, emoji, reason (brief, catchy), price (mock price in INR).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              emoji: { type: Type.STRING },
              reason: { type: Type.STRING },
              price: { type: Type.STRING },
            },
            required: ["name", "emoji", "reason", "price"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return [
      { name: "Classic Samosa", emoji: "🥟", reason: "Standard match-day fuel for any situation.", price: "₹20" },
      { name: "Masala Chai", emoji: "☕", reason: "To calm those tense middle-over nerves.", price: "₹15" },
      { name: "Vada Pav", emoji: "🍔", reason: "Quick energy boost before the death overs.", price: "₹25" },
    ];
  }
}
