
import { apiRequest } from "./api";

export interface Requirement {
  id: number;
  projectId: number;
  title: string;
  description: string;
  category: string;
  status: string;
  sourceQuote: string | null;
  createdAt: string;
  updatedAt: string;
}

interface RequirementResponse {
  success: boolean;
  message?: string;
  data: Requirement;
}

interface RequirementsResponse {
  success: boolean;
  count: number;
  data: Requirement[];
}

export const createRequirement = async (
  requirementData: Omit<Requirement, "id" | "createdAt" | "updatedAt">
) => {
  return apiRequest<RequirementResponse>("/requirements", {
    method: "POST",
    body: JSON.stringify(requirementData),
  });
};

export const getRequirements = async () => {
  return apiRequest<RequirementsResponse>("/requirements");
};

export const getRequirementsByProject = async (projectId: number) => {
  return apiRequest<RequirementsResponse>(
    `/requirements/project/${projectId}`
  );
};

export const updateRequirement = async (
  id: number,
  requirementData: Omit<Requirement, "id" | "projectId" | "createdAt" | "updatedAt">
) => {
  return apiRequest<RequirementResponse>(`/requirements/${id}`, {
    method: "PUT",
    body: JSON.stringify(requirementData),
  });
};

export const deleteRequirement = async (id: number) => {
  return apiRequest<{ success: boolean; message: string }>(
    `/requirements/${id}`,
    { method: "DELETE" }
  );
};
