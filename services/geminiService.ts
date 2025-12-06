import { GoogleGenAI, Type } from "@google/genai";
import { Guest, GuestStatus } from "../types";

// Safely access process.env to prevent crashes in browser environments where process is undefined
const getApiKey = () => {
  try {
    // @ts-ignore
    return (typeof process !== 'undefined' && process.env?.API_KEY) || '';
  } catch {
    return '';
  }
};

const apiKey = getApiKey();

// Initialize client only if key exists to avoid immediate crash, though app assumes key is present
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateMockGuests = async (count: number = 5): Promise<Guest[]> => {
  if (!ai) {
    throw new Error("API Key nije konfigurisan.");
  }

  const prompt = `Generiši listu od ${count} izmišljenih gostiju za poslovni događaj u Srbiji. 
  Uključi realistična srpska imena i prezimena, email adrese, kompanije i pozicije.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              firstName: { type: Type.STRING },
              lastName: { type: Type.STRING },
              email: { type: Type.STRING },
              company: { type: Type.STRING },
              position: { type: Type.STRING },
            },
            required: ["firstName", "lastName", "email", "company"],
          },
        },
      },
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Map to our Guest interface
    return rawData.map((item: any) => ({
      id: crypto.randomUUID(),
      firstName: item.firstName,
      lastName: item.lastName,
      email: item.email,
      company: item.company,
      position: item.position,
      status: GuestStatus.PENDING,
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Neuspešno generisanje podataka putem AI.");
  }
};