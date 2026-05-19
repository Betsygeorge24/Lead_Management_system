export type PropertyType = "Residential" | "Commercial" | "Industrial";
export type LeadSource = "Website" | "Referral" | "Walk-in" | "Social Media";
export type LeadStatus =
  | "New Lead"
  | "Contacted"
  | "Site Visit Scheduled"
  | "Proposal Sent"
  | "Won"
  | "Lost";

export interface Lead {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  location: string;
  property_type: PropertyType;
  system_size: number;
  source: LeadSource;
  status: LeadStatus;
  created_at: string;
  updated_at: string;
}

export interface LeadFormData {
  full_name: string;
  phone: string;
  email: string;
  location: string;
  property_type: PropertyType;
  system_size: number;
  source: LeadSource;
}

export interface DashboardData {
  total_leads: number;
  leads_by_status: Record<LeadStatus, number>;
  conversion_rate: number;
  recent_leads: Lead[];
}
