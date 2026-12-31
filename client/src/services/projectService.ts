
import { apiRequest } from "./api";

export interface Project {
  id: number;
  projectName: string;
  clientName: string;
  originalRequest: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ProjectResponse {
  success: boolean;
  message?: string;
  data: Project;
}

interface ProjectsResponse {
  success: boolean;
  count: number;
  data: Project[];
}

export const createProject = async (
  projectData: Omit<Project, "id" | "status" | "createdAt" | "updatedAt">
) => {
  return apiRequest<ProjectResponse>("/projects", {
    method: "POST",
    body: JSON.stringify(projectData),
  });
};

export const getProjects = async () => {
  return apiRequest<ProjectsResponse>("/projects");
};

export const getProjectById = async (id: number) => {
  return apiRequest<{ success: boolean; data: Project }>(`/projects/${id}`);
};

export const updateProject = async (
  id: number,
  projectData: Omit<Project, "id" | "status" | "createdAt" | "updatedAt">
) => {
  return apiRequest<ProjectResponse>(`/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(projectData),
  });
};

export const deleteProject = async (id: number) => {
  return apiRequest<{ success: boolean; message: string }>(`/projects/${id}`, {
    method: "DELETE",
  });
};
