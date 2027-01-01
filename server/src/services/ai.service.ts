
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-3.5-flash-lite";

export interface AIRequirement {
  title: string;
  description: string;
  category: string;
  status: "CONFIRMED" | "UNCLEAR" | "MISSING";
  sourceQuote: string | null;
}

export interface AIAnalysis {
  requirements: AIRequirement[];
  vagueTerms: {
    term: string;
    context: string;
    reason: string;
  }[];
}

export interface ClarificationInput {
  id: number;
  title: string;
  description: string;
  category: string;
  status: string;
}

export interface AIClarificationQuestion {
  requirementId: number;
  question: string;
}

export class AIServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.name = "AIServiceError";
    this.statusCode = statusCode;
  }
}

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new AIServiceError(
      "Gemini API key is not configured on the server.",
      503
    );
  }

  return new GoogleGenAI({ apiKey });
}

async function generateJSON(prompt: string): Promise<string> {
  const ai = getAIClient();

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text ?? "";

    if (!responseText.trim()) {
      throw new AIServiceError(
        "Gemini returned an empty response.",
        502
      );
    }

    return responseText;
  } catch (error: unknown) {
    if (error instanceof AIServiceError) {
      throw error;
    }

    const apiError = error as {
      message?: string;
      status?: number;
      code?: number;
    };

    const status = apiError.status ?? apiError.code ?? 500;

    console.error("Gemini API error:", {
      status,
      message: apiError.message ?? "Unknown API error",
    });

    if (status === 429) {
      throw new AIServiceError(
        "Gemini API quota or rate limit reached. Please try again later.",
        429
      );
    }

    if (status === 401 || status === 403) {
      throw new AIServiceError(
        "Gemini API authentication failed. Check your API key.",
        503
      );
    }

    if (status === 404) {
      throw new AIServiceError(
        "Gemini model was not found or is unavailable.",
        503
      );
    }

    throw new AIServiceError(
      "Gemini could not process the request. Please try again.",
      502
    );
  }
}

export async function analyzeClientRequest(
  originalRequest: string
): Promise<AIAnalysis> {
  if (!originalRequest?.trim()) {
    throw new AIServiceError(
      "Original client request cannot be empty.",
      400
    );
  }

  if (originalRequest.length > 12000) {
    throw new AIServiceError(
      "Client request is too long. Maximum 12000 characters.",
      400
    );
  }

  const prompt = `
You are an expert business analyst.

Analyze the following client request.

CLIENT REQUEST:
"""
${originalRequest}
"""

Return ONLY valid JSON in this structure:

{
  "requirements": [
    {
      "title": "Short requirement title",
      "description": "Clear explanation",
      "category": "FUNCTIONAL, DESIGN, CONTENT, TECHNICAL, TIMELINE, BUDGET or OTHER",
      "status": "CONFIRMED, UNCLEAR or MISSING",
      "sourceQuote": "Exact text from request or null"
    }
  ],
  "vagueTerms": [
    {
      "term": "Vague word or phrase",
      "context": "Where it appears",
      "reason": "Why clarification is needed"
    }
  ]
}

RULES:
1. CONFIRMED means explicitly stated by the client.
2. UNCLEAR means mentioned but insufficiently explained.
3. MISSING means important information is not provided.
4. Never invent client decisions.
5. sourceQuote must be an exact substring of the request.
6. Use null if no supporting quote exists.
7. Identify vague terms such as modern, attractive, fast and user-friendly.
8. Do not treat assumptions as confirmed requirements.
`;

  const responseText = await generateJSON(prompt);

  let parsed: AIAnalysis;

  try {
    parsed = JSON.parse(responseText) as AIAnalysis;
  } catch {
    throw new AIServiceError(
      "Gemini returned invalid JSON.",
      502
    );
  }

  if (
    !parsed ||
    !Array.isArray(parsed.requirements) ||
    !Array.isArray(parsed.vagueTerms)
  ) {
    throw new AIServiceError(
      "Gemini returned an invalid analysis format.",
      502
    );
  }

  const validStatuses = ["CONFIRMED", "UNCLEAR", "MISSING"];

  const requirements: AIRequirement[] =
    parsed.requirements.map((item) => {
      if (
        !item ||
        typeof item.title !== "string" ||
        !item.title.trim() ||
        typeof item.description !== "string" ||
        !item.description.trim() ||
        typeof item.category !== "string" ||
        !validStatuses.includes(item.status)
      ) {
        throw new AIServiceError(
          "Gemini returned an invalid requirement.",
          502
        );
      }

      const quote =
        typeof item.sourceQuote === "string" &&
        item.sourceQuote.length > 0 &&
        originalRequest.includes(item.sourceQuote)
          ? item.sourceQuote
          : null;

      return {
        title: item.title.trim(),
        description: item.description.trim(),
        category: item.category.trim().toUpperCase(),
        status: item.status,
        sourceQuote: quote,
      };
    });

  const vagueTerms = parsed.vagueTerms.map((item) => {
    if (
      !item ||
      typeof item.term !== "string" ||
      typeof item.context !== "string" ||
      typeof item.reason !== "string"
    ) {
      throw new AIServiceError(
        "Gemini returned invalid vague-term data.",
        502
      );
    }

    return {
      term: item.term.trim(),
      context: item.context.trim(),
      reason: item.reason.trim(),
    };
  });

  return { requirements, vagueTerms };
}

// GENERATE CLARIFICATION QUESTIONS
export async function generateClarificationQuestions(
  requirements: ClarificationInput[]
): Promise<AIClarificationQuestion[]> {
  const relevantRequirements = requirements.filter(
    (item) =>
      item.status === "UNCLEAR" ||
      item.status === "MISSING"
  );

  if (relevantRequirements.length === 0) {
    return [];
  }

  const prompt = `
You are an expert business analyst.

Generate useful clarification questions for the following
project requirements.

REQUIREMENTS:
${JSON.stringify(relevantRequirements, null, 2)}

Return ONLY valid JSON in this structure:

{
  "questions": [
    {
      "requirementId": 1,
      "question": "A clear question for the client."
    }
  ]
}

RULES:
1. Generate at least one useful question for each requirement.
2. Use the exact requirementId provided in the input.
3. Ask specific, simple questions that a client can understand.
4. Ask about only one decision in each question.
5. Do not ask about requirements marked CONFIRMED.
6. Do not invent answers or assume client preferences.
7. Avoid duplicate or repetitive questions.
8. For missing content, ask about the actual assets or information needed.
9. For missing technical details, ask about relevant hosting, domain or infrastructure decisions.
10. Return between 1 and 10 questions.
`;

  const responseText = await generateJSON(prompt);

  let parsed: {
    questions: AIClarificationQuestion[];
  };

  try {
    parsed = JSON.parse(responseText);
  } catch {
    throw new AIServiceError(
      "Gemini returned invalid clarification JSON.",
      502
    );
  }

  if (!parsed || !Array.isArray(parsed.questions)) {
    throw new AIServiceError(
      "Gemini returned an invalid clarification format.",
      502
    );
  }

  const validRequirementIds = new Set(
    relevantRequirements.map((item) => item.id)
  );

  const questions: AIClarificationQuestion[] = [];
  const seen = new Set<string>();

  for (const item of parsed.questions) {
    if (
      !item ||
      !Number.isInteger(item.requirementId) ||
      !validRequirementIds.has(item.requirementId) ||
      typeof item.question !== "string" ||
      !item.question.trim()
    ) {
      continue;
    }

    const normalized = item.question.trim().toLowerCase();

    if (seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);

    questions.push({
      requirementId: item.requirementId,
      question: item.question.trim(),
    });
  }

  if (questions.length === 0) {
    throw new AIServiceError(
      "Gemini could not generate valid clarification questions.",
      502
    );
  }

  return questions;
}
