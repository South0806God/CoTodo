import { GoogleGenAI, Type, Schema } from "@google/genai";
import { NextResponse } from "next/server";

const tasksResponseSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      description: { type: Type.STRING },
      deadline: { type: Type.STRING, description: "YYYY-MM-DD format" }
    },
    required: ["title", "description", "deadline"]
  }
};

export async function POST(req: Request) {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Server API Key not configured" }, { status: 500 });
    }

    const { text } = await req.json();

    const ai = new GoogleGenAI({ apiKey });
    
    const date = new Date();
    date.setDate(date.getDate() + 7);
    const defaultDeadline = date.toISOString().split('T')[0];

    const prompt = `
      Analyze the following text and extract a list of coding tasks/jobs.
      
      Input Text:
      ${text}
      
      Requirements:
      1. Extract the 'title' for each task.
      2. Extract a detailed 'description' in Markdown format.
      3. Extract or infer a 'deadline' (YYYY-MM-DD). If no specific deadline is mentioned, use ${defaultDeadline}.
      4. Return a JSON array of task objects.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: tasksResponseSchema,
      }
    });

    const responseText = response.text;
    if (!responseText) throw new Error("No response from Gemini");
    
    return NextResponse.json(JSON.parse(responseText));

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}