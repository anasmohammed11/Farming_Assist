import { apiRequest } from "./queryClient";

// Gemini API setup
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyBIh5FwowFFImJEMSkVnnX07H0jfTd1QOc";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent";

interface ChatResponse {
  response: string;
  error?: string;
}

/**
 * Send a message to the Gemini AI model and get a response
 * @param message The user's message
 * @param userId The user's ID
 * @returns ChatResponse with either response or error
 */
export async function sendChatMessage(message: string, userId: number): Promise<ChatResponse> {
  try {
    const response = await apiRequest("POST", "/api/chat-messages", {
      userId,
      message
    });
    
    const data = await response.json();
    
    if (!data || !data.response) {
      throw new Error("No response received from AI");
    }
    
    return { response: data.response };
  } catch (error) {
    console.error("Error sending chat message:", error);
    return { 
      response: "I'm sorry, I'm having trouble connecting to my AI services. Please try again later.",
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

/**
 * Generate farm recommendations using Gemini AI
 * @param farmId The farm ID
 * @returns Promise<boolean> indicating success
 */
export async function generateRecommendations(farmId: number): Promise<boolean> {
  try {
    await apiRequest("POST", `/api/generate-recommendations/${farmId}`);
    return true;
  } catch (error) {
    console.error("Error generating recommendations:", error);
    return false;
  }
}

/**
 * Direct call to Gemini API for client-side analysis
 * Use this only for non-sensitive data that doesn't need to be stored
 * @param prompt The prompt to send to Gemini
 * @returns The generated text or null if error
 */
export async function directGeminiAnalysis(prompt: string): Promise<string | null> {
  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (error) {
    console.error("Error calling Gemini API directly:", error);
    return null;
  }
}
