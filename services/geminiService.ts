import { ReviewResult, CreateJobDto } from "../types";

export const reviewCode = async (
  taskDescription: string,
  userCode: string,
  repoUrl?: string
): Promise<ReviewResult> => {
  try {
    const response = await fetch('/api/ai/review', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ taskDescription, userCode, repoUrl }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to review code');
    }

    const parsed = await response.json();

    return {
      score: parsed.score,
      markdownFeedback: parsed.markdownFeedback,
      summary: parsed.summary,
      timestamp: new Date().toISOString(),
    };

  } catch (error: any) {
    console.error("Gemini Review Error:", error);
    throw new Error(error.message || "Failed to generate review. Please check your API key configuration.");
  }
};

export const parseTasksFromText = async (text: string): Promise<CreateJobDto[]> => {
  try {
    const response = await fetch('/api/ai/parse', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to parse tasks');
    }

    return await response.json();

  } catch (error: any) {
    console.error("Gemini Parse Error:", error);
    throw new Error(error.message || "Failed to parse tasks from text.");
  }
};