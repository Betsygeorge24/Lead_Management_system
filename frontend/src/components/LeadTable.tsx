import { ReactNode, useMemo, useState } from "react";
import { deleteLead, updateLead, updateLeadStatus } from "../api/leadsApi";
import { Lead, LeadFormData, LeadStatus } from "../types/lead";
import { formatDisplayDate } from "../utils/date";
import LeadForm from "./LeadForm";
import StatusBadge from "./StatusBadge";

interface LeadTableProps {
  leads: Lead[];
  loading: boolean;
  error: string;
  onChanged: () => Promise<void>;
}

const pipeline: Record<LeadStatus, LeadStatus[]> = {
  "New Lead": ["New Lead", "Contacted"],
  Contacted: ["Contacted", "Site Visit Scheduled"],
  "Site Visit Scheduled": ["Site Visit Scheduled", "Proposal Sent"],
  "Proposal Sent": ["Proposal Sent", "Won", "Lost"],
  Won: ["Won"],
  Lost: ["Lost"],
};

export default function LeadTable({ leads, loading, error, onChanged }: LeadTableProps) {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const sortedLeads = useMemo(() => leads, [leads]);

  const handleDelete = async (lead: Lead) => {
    const ok = window.confirm(`Delete lead for ${lead.full_name}?`);
    if (!ok) return;

    try {
      setActionError("");
      await deleteLead(lead.id);
      await onChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleStatusChange = async (lead: Lead, status: LeadStatus) => {
    if (status === lead.status) return;

    try {
      setActionError("");
      await updateLeadStatus(lead.id, status);
      await onChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Status update failed");
    }
  };

  const handleEditSave = async (payload: LeadFormData) => {
    if (!editLead) return;

    try {
      setIsSaving(true);
      setActionError("");
      await updateLead(editLead.id, {
        ...payload,
        status: editLead.status,
      });
      setEditLead(null);
      await onChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <p className="rounded bg-white p-4 shadow-sm">Loading leads...</p>;
  if (error) return <p className="rounded bg-red-50 p-4 text-red-700">{error}</p>;

  return (
    <>
      {actionError ? <p className="mb-3 rounded bg-red-50 p-3 text-red-700">{actionError}</p> : null}

      <div className="overflow-auto rounded-lg bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Phone</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Location</th>
              <th className="px-3 py-2">Property Type</th>
              <th className="px-3 py-2">System Size</th>
              <th className="px-3 py-2">Source</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Date Created</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedLeads.map((lead) => (
              <tr key={lead.id} className="border-t">
                <td className="px-3 py-2">{lead.full_name}</td>
                <td className="px-3 py-2">{lead.phone}</td>
                <td className="px-3 py-2">{lead.email}</td>
                <td className="px-3 py-2">{lead.location}</td>
                <td className="px-3 py-2">{lead.property_type}</td>
                <td className="px-3 py-2">{lead.system_size} kW</td>
                <td className="px-3 py-2">{lead.source}</td>
                <td className="px-3 py-2">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="px-3 py-2">{formatDisplayDate(lead.created_at)}</td>
                <td className="px-3 py-2">
                  <div className="flex min-w-[270px] flex-wrap items-center gap-2">
                    <button
                      onClick={() => setSelectedLead(lead)}
                      className="rounded border border-gray-300 px-2 py-1"
                    >
                      View
                    </button>
                    <button
                      onClick={() => setEditLead(lead)}
                      className="rounded border border-gray-300 px-2 py-1"
                    >
                      Edit
                    </button>
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                      className="rounded border border-gray-300 px-2 py-1"
                    >
                      {pipeline[lead.status].map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDelete(lead)}
                      className="rounded border border-red-300 px-2 py-1 text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedLead ? (
        <Modal title="Lead Details" onClose={() => setSelectedLead(null)}>
          <div className="space-y-2 text-sm">
            <p><strong>Name:</strong> {selectedLead.full_name}</p>
            <p><strong>Phone:</strong> {selectedLead.phone}</p>
            <p><strong>Email:</strong> {selectedLead.email}</p>
            <p><strong>Location:</strong> {selectedLead.location}</p>
            <p><strong>Property Type:</strong> {selectedLead.property_type}</p>
            <p><strong>System Size:</strong> {selectedLead.system_size} kW</p>
            <p><strong>Source:</strong> {selectedLead.source}</p>
            <p><strong>Status:</strong> {selectedLead.status}</p>
          </div>
        </Modal>
      ) : null}

      {editLead ? (
        <Modal title="Edit Lead" onClose={() => setEditLead(null)}>
          <LeadForm
            initialData={{
              full_name: editLead.full_name,
              phone: editLead.phone,
              email: editLead.email,
              location: editLead.location,
              property_type: editLead.property_type,
              system_size: editLead.system_size,
              source: editLead.source,
            }}
            onSubmit={handleEditSave}
            isSubmitting={isSaving}
            submitLabel="Update Lead"
            onCancel={() => setEditLead(null)}
          />
        </Modal>
      ) : null}
    </>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-lg bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded border border-gray-300 px-2 py-1">Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}
