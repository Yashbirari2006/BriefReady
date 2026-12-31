
import { apiRequest } from "./api";

export interface Brief {
  id: number;
  projectId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface BriefResponse {
  success: boolean;
  message?: string;
  data: Brief;
}

export const saveBrief = async (
  projectId: number,
  content: string
) => {
  return apiRequest<BriefResponse>("/briefs", {
    method: "POST",
    body: JSON.stringify({ projectId, content }),
  });
};

export const getBriefByProject = async (projectId: number) => {
  return apiRequest<BriefResponse>(
    `/briefs/project/${projectId}`
  );
};

export const updateBrief = async (
  id: number,
  content: string
) => {
  return apiRequest<BriefResponse>(`/briefs/${id}`, {
    method: "PUT",
    body: JSON.stringify({ content }),
  });
};

export const deleteBrief = async (id: number) => {
  return apiRequest<{ success: boolean; message: string }>(
    `/briefs/${id}`,
    { method: "DELETE" }
  );
};
