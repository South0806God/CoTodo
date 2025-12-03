import { GoogleGenAI, Type, Schema } from "@google/genai";
import { NextResponse } from "next/server";

const reviewResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.NUMBER,
      description: "A score from 0 to 100 based on code quality and requirement fulfillment.",
    },
    markdownFeedback: {
      type: Type.STRING,
      description: "Detailed feedback in Markdown format, including 'Severe Errors', 'Improvement Suggestions', and 'Code Style' sections.",
    },
    summary: {
      type: Type.STRING,
      description: "A short, encouraging or critical summary sentence.",
    }
  },
  required: ["score", "markdownFeedback", "summary"],
};

export async function POST(req: Request) {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Server API Key not configured" }, { status: 500 });
    }

    const { taskDescription, userCode, repoUrl } = await req.json();

    const ai = new GoogleGenAI({ apiKey });

    let codeContent = userCode;
    if (repoUrl && (!userCode || userCode.length < 50)) {
        codeContent = `User provided a Repository URL: ${repoUrl}\n\n(Note: Since this is a demo, actual repo cloning is not simulated here. Please evaluate the complexity of the provided code snippet or the validity of the URL structure if code is missing.)\n\nCode Snippet Provided: ${userCode || 'None'}`;
    }

    const prompt = `
      You are a Senior AI Full Stack Engineer and a strict Code Reviewer.
      
      Task: Review the following code submission against the job description.
      
      Job Description:
      ${taskDescription}
      
      User Submission:
      ${codeContent}
      
      Instructions:
      1. Analyze the code for logic errors, bugs, security risks, and best practices.
      2. Check if it meets the requirements in the description.
      3. Rate it from 0-100. 
         - **CRITICAL SCORING RULE**: If the code is syntactically correct, runs without crashing, and fulfills the basic functional requirements described in the prompt, you MUST give a score of at least 60.
         - Only give a score below 60 if the code is broken, incomplete, or completely fails to address the prompt.
      4. Provide detailed feedback in Markdown.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reviewResponseSchema,
        systemInstruction: "You are a harsh but fair code mentor. You value clean, efficient, and type-safe code. However, you acknowledge working code as a baseline for passing.",
        temperature: 0.3, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return NextResponse.json(JSON.parse(text));

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}