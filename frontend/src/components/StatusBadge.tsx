import { LeadStatus } from "../types/lead";

const statusStyles: Record<LeadStatus, string> = {
  "New Lead": "bg-gray-100 text-gray-700",
  Contacted: "bg-blue-100 text-blue-700",
  "Site Visit Scheduled": "bg-yellow-100 text-yellow-700",
  "Proposal Sent": "bg-purple-100 text-purple-700",
  Won: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

interface StatusBadgeProps {
  status: LeadStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[status]}`}>
      {status}
    </span>
  );
}
