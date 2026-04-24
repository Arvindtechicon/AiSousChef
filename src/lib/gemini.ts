import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, Preference } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function retryWithBackoff<T>(
  fn: () => Promise<T>, 
  maxRetries = 3, 
  initialDelay = 1000
): Promise<T> {
  let delay = initialDelay;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const isRetryable = error?.status === 429 || 
                         error?.message?.includes('429') || 
                         error?.message?.includes('RESOURCE_EXHAUSTED') ||
                         error?.message?.includes('high demand');
      
      if (!isRetryable || i === maxRetries - 1) throw error;
      
      console.warn(`Gemini API under demand, retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; // Exponential backoff
    }
  }
  throw new Error("Max retries exceeded");
}

export async function generateRecipes(ingredients: string[], preference: Preference): Promise<Recipe[]> {
  const prompt = `Search for and generate 5 unique, real, high-quality recipes using mostly the following ingredients: ${ingredients.join(", ")}. 
  The user prefers ${preference} dishes. 
  
  CRITICAL: You MUST use the googleSearch tool to find ACTUAL, REAL, and PUBLICLY EMBEDDABLE YouTube video IDs for tutorials.

  Return the response as a JSON array of objects. Each object must have these fields:
  - title (string)
  - description (string, short and appetising)
  - ingredients (array of strings, with quantities)
  - missingIngredients (array of strings, essential components the user doesn't have)
  - instructions (array of strings, step by step)
  - cookingTime (string)
  - youtubeVideoId (string, the single best match 11-character ID)
  - fallbackYoutubeVideoIds (array of strings, 2 more alternative 11-character IDs)
  
  Ensure the recipes are practical for home cooking. Return ONLY the JSON array.`;

  const fetchRecipes = async (modelName: string) => {
    return await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });
  };

  let response;
  try {
    // Try primary model with retry
    response = await retryWithBackoff(() => fetchRecipes("gemini-3-flash-preview"));
  } catch (error: any) {
    if (error?.message?.includes('RESOURCE_EXHAUSTED') || error?.status === 429) {
      console.log("Gemini 3 exhausted, falling back to gemini-flash-latest...");
      // Fallback with one retry
      response = await retryWithBackoff(() => fetchRecipes("gemini-flash-latest"), 2);
    } else {
      throw error;
    }
  }

  let text = response.text;
  
  // Extract JSON array from text more robustly using regex
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    text = jsonMatch[0];
  } else {
    // Fallback: Clean up standard markdown
    if (text.includes("```json")) {
      text = text.split("```json")[1].split("```")[0].trim();
    } else if (text.includes("```")) {
      text = text.split("```")[1].split("```")[0].trim();
    }
  }

  try {
    const recipesData = JSON.parse(text);
    
    return recipesData.map((r: any, index: number) => {
      // Validate video IDs
      const isValidId = (id: string) => typeof id === 'string' && id.length === 11 && /^[a-zA-Z0-9_-]{11}$/.test(id);
      
      const validMainId = isValidId(r.youtubeVideoId) ? r.youtubeVideoId : null;
      const validFallbacks = (r.fallbackYoutubeVideoIds || []).filter(isValidId);

      const finalMainId = validMainId || (validFallbacks.length > 0 ? validFallbacks[0] : undefined);
      const finalFallbacks = validMainId ? validFallbacks : validFallbacks.slice(1);

      return {
        ...r,
        youtubeVideoId: finalMainId,
        fallbackYoutubeVideoIds: finalFallbacks,
        id: `${Date.now()}-${index}`,
        isFavorite: false,
      };
    });
  } catch (parseError) {
    console.error("JSON Parse Error:", parseError, "Raw Text:", text);
    throw new Error("I couldn't quite put that recipe together. Let's try searching again!");
  }
}
