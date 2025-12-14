import { GoogleGenAI, Type, Schema, ChatSession } from "@google/genai";
import { TheoryData, ImageSize } from "../types";
import { THEORY_MODEL, CHAT_MODEL, IMAGE_MODEL } from "../constants";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a natural language request to extract music theory data (notes, chords, scales).
 */
export const getTheoryAnalysis = async (prompt: string): Promise<TheoryData> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      root: { type: Type.STRING, description: "The root note of the scale or chord (e.g., 'C', 'F#'). Normalize to sharps." },
      type: { type: Type.STRING, enum: ['scale', 'chord', 'interval', 'generic'], description: "The type of musical structure." },
      name: { type: Type.STRING, description: "The full name of the scale or chord (e.g., 'C Major Scale')." },
      notes: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING }, 
        description: "The notes constituting the scale or chord. Normalize flats to sharps (e.g., Db -> C#) to match standard piano keys." 
      },
      description: { type: Type.STRING, description: "A brief, one-sentence educational description of this structure." }
    },
    required: ["root", "type", "name", "notes", "description"]
  };

  try {
    const response = await ai.models.generateContent({
      model: THEORY_MODEL,
      contents: `Analyze the following music theory request and provide the notes. 
      Normalize all notes to use sharps (#) instead of flats (b) to simplify visualization (e.g., use A# instead of Bb).
      Request: "${prompt}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "You are a music theory engine. Your goal is to extract precise note data for visualization."
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as TheoryData;
    }
    throw new Error("No data returned from model");
  } catch (error) {
    console.error("Error fetching theory data:", error);
    throw error;
  }
};

/**
 * Creates a chat session for the AI Tutor.
 */
export const createChatSession = (): ChatSession => {
  return ai.chats.create({
    model: CHAT_MODEL,
    config: {
      systemInstruction: `You are an expert Music Theory Tutor named "Maestro". 
      You help users understand harmony, melody, rhythm, and composition. 
      Keep answers concise, encouraging, and easy to understand for musicians of all levels.
      If the user asks to "show" or "visualize" something, explain it briefly but encourage them to use the Visualization panel.`,
    }
  });
};

/**
 * Generates an image based on a musical prompt.
 */
export const generateMusicImage = async (prompt: string, size: ImageSize): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: prompt,
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "16:9" // Cinematic aspect ratio for art
        }
      }
    });

    // Extract base64 image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};
