import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getVoiceFeedback(newIngredients: string[]): Promise<string> {
  const prompt = `You are an enthusiastic, charismatic celebrity chef. 
  The user just added these ingredients: ${newIngredients.join(", ")}.
  Respond with a quick, high-energy comment (under 25 words).
  
  Rules:
  1. If they add simple basics (like onion, tomato, egg), suggest one quick dish idea.
  2. If they add something unique or gourmet, sound impressed.
  3. Keep it super natural, like you're right there in the kitchen with them.
  4. Use "chef-speak" (e.g., "Mise en place!", "Beautiful!", "That's a flavor bomb!").
  5. Maximum 25 words.`;

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });
  
  return result.text;
}

function getVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find(v => v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.lang === 'en-US');
}

export function speak(text: string): SpeechSynthesisUtterance | null {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    const voice = getVoice();
    if (voice) utterance.voice = voice;

    utterance.rate = 1.0;
    utterance.pitch = 1.0; 
    window.speechSynthesis.speak(utterance);
    return utterance;
  }
  return null;
}
