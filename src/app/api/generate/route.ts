import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

export async function POST(req: Request) {
  try {
    const { place, lat: reqLat, lon: reqLon, time, budget, preferences } = await req.json();

    const prompt = `
You are a highly skilled local food itinerary planner.
User wants to eat at: ${place}
Time/Meal: ${time}
Budget: ${budget}
Dietary Preferences / Cravings: ${preferences.length > 0 ? preferences.join(', ') : 'None'}

Based on your knowledge of the area, generate a curated food itinerary that fits the user's budget and preferences.
Focus on local gems, street food, or small tenants if possible. Ensure that all dietary preferences are strictly followed.
${time === 'All Day' || time === 'All Day Exploring' ? 'Since this is an all-day exploring itinerary, make sure to include multiple stops (e.g. Breakfast, Coffee/Snack, Lunch, Afternoon Treat, Dinner) creating a complete route.' : ''}

Respond with ONLY a JSON object matching this schema:
{
  "uniqueness_summary": "A 1-2 sentence appetizing summary of this itinerary.",
  "timeline": [
    {
      "time_of_day": "e.g., 12:00 PM or Morning",
      "place_name": "Name of the place",
      "activity": "What to eat or do here, why it fits the preferences."
    }
  ]
}
Return valid JSON without any markdown formatting block (\`\`\`json).`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.2,
      }
    });

    let outputText = response.text || "{}";
    outputText = outputText.replace(/```json/g, '').replace(/```/g, '').trim();

    const itinerary = JSON.parse(outputText);

    return NextResponse.json({ itinerary });
  } catch (error: any) {
    console.error("Generate API Error:", error);
    return NextResponse.json(
      { error: 'Failed to generate itinerary. Please try again.' },
      { status: 500 }
    );
  }
}
