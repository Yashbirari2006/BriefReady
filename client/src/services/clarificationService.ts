
import { apiRequest } from "./api";

export interface Clarification {
  id: number;
  projectId: number;
  requirementId: number | null;
  question: string;
  answer: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  category?: "Unclear" | "Missing";
  relatedTo?: string;
}

interface ClarificationResponse {
  success: boolean;
  message?: string;
  data: Clarification;
}

interface ClarificationsResponse {
  success: boolean;
  count: number;
  data: Clarification[];
}

interface GeneratedClarificationsResponse {
  success: boolean;
  message: string;
  data: Clarification[];
}

export const createClarification = async (
  clarificationData: Pick<
    Clarification,
    "projectId" | "question"
  > & { requirementId?: number | null }
) => {
  return apiRequest<ClarificationResponse>("/clarifications", {
    method: "POST",
    body: JSON.stringify(clarificationData),
  });
};

export const getClarificationsByProject = async (projectId: number) => {
  return apiRequest<ClarificationsResponse>(
    `/clarifications/project/${projectId}`
  );
};

export const generateClarifications = async (projectId: number) => {
  return apiRequest<GeneratedClarificationsResponse>(
    `/ai/clarifications/${projectId}`,
    { method: "POST" }
  );
};

export const saveClarificationAnswer = async (
  id: number,
  answer: string
) => {
  return apiRequest<ClarificationResponse>(
    `/clarifications/${id}/answer`,
    {
      method: "PUT",
      body: JSON.stringify({ answer }),
    }
  );
};

export const deleteClarification = async (id: number) => {
  return apiRequest<{ success: boolean; message: string }>(
    `/clarifications/${id}`,
    { method: "DELETE" }
  );
};
