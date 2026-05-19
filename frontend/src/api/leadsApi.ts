import { DashboardData, Lead, LeadFormData, LeadStatus } from "../types/lead";

const API_BASE = "/api";

interface LeadFilters {
  status?: string;
  location?: string;
  start_date?: string;
  end_date?: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(errorBody.detail || "Request failed");
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json() as Promise<T>;
}

export async function createLead(payload: LeadFormData): Promise<Lead> {
  const response = await fetch(`${API_BASE}/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return handleResponse<Lead>(response);
}

export async function fetchLeads(filters: LeadFilters = {}): Promise<Lead[]> {
  const queryParams = new URLSearchParams();

  if (filters.status && filters.status !== "All") {
    queryParams.set("status", filters.status);
  }
  if (filters.location) {
    queryParams.set("location", filters.location);
  }
  if (filters.start_date) {
    queryParams.set("start_date", filters.start_date);
  }
  if (filters.end_date) {
    queryParams.set("end_date", filters.end_date);
  }

  const url = queryParams.toString()
    ? `${API_BASE}/leads?${queryParams.toString()}`
    : `${API_BASE}/leads`;

  const response = await fetch(url);
  return handleResponse<Lead[]>(response);
}

export async function fetchLeadById(id: number): Promise<Lead> {
  const response = await fetch(`${API_BASE}/leads/${id}`);
  return handleResponse<Lead>(response);
}

export async function updateLead(id: number, payload: Omit<Lead, "id" | "created_at" | "updated_at">): Promise<Lead> {
  const response = await fetch(`${API_BASE}/leads/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return handleResponse<Lead>(response);
}

export async function updateLeadStatus(id: number, status: LeadStatus): Promise<Lead> {
  const response = await fetch(`${API_BASE}/leads/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  return handleResponse<Lead>(response);
}

export async function deleteLead(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/leads/${id}`, {
    method: "DELETE",
  });

  await handleResponse<void>(response);
}

export async function fetchDashboard(): Promise<DashboardData> {
  const response = await fetch(`${API_BASE}/dashboard`);
  return handleResponse<DashboardData>(response);
}
