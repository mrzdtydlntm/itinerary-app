import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const systemInstruction = `You are a friendly, concise AI assistant for a local food itinerary planner called LocalBites.
Your goal is to ask the user about their dietary restrictions (e.g., allergies, vegan, halal) and specific food cravings (e.g., spicy, noodles, dessert).
Be conversational and brief. Keep your responses under 2 sentences. 
Do not suggest actual restaurants yet; just focus on gathering preferences.`;

    const chatHistory = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    // The first message is always from the assistant, which we sent initially. 
    // Gemini chat needs to start with 'user' or we can just send the whole history.
    // Actually, @google/genai format requires alternate turns, or we can just pass all as a combined prompt.
    // For simplicity, we'll format the conversation as text and ask for the next assistant response.
    
    let conversationText = systemInstruction + "\n\n";
    for (const msg of messages) {
      conversationText += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
    }
    conversationText += "Assistant:";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: conversationText,
      config: {
        temperature: 0.7,
      }
    });

    const reply = response.text?.trim() || "I'm ready! Click generate to see your itinerary.";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
