import { LeadStatus } from "../types/lead";

interface LeadFiltersState {
  status: "All" | LeadStatus;
  location: string;
  start_date: string;
  end_date: string;
}

interface LeadFiltersProps {
  filters: LeadFiltersState;
  onChange: (filters: LeadFiltersState) => void;
  onApply: () => void;
  onClear: () => void;
}

const statusOptions: Array<"All" | LeadStatus> = [
  "All",
  "New Lead",
  "Contacted",
  "Site Visit Scheduled",
  "Proposal Sent",
  "Won",
  "Lost",
];

export type { LeadFiltersState };

export default function LeadFilters({ filters, onChange, onApply, onClear }: LeadFiltersProps) {
  const updateField = (field: keyof LeadFiltersState, value: string) => {
    onChange({ ...filters, [field]: value } as LeadFiltersState);
  };

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        <div>
          <label className="mb-1 block text-sm font-medium">Status</label>
          <select
            value={filters.status}
            onChange={(e) => updateField("status", e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Location</label>
          <input
            type="text"
            placeholder="Enter location"
            value={filters.location}
            onChange={(e) => updateField("location", e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Start Date</label>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => updateField("start_date", e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">End Date</label>
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => updateField("end_date", e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="mt-6 flex gap-2">
          <button
            onClick={onApply}
            className="w-full rounded bg-brand-500 px-3 py-2 text-white"
          >
            Apply
          </button>
          <button
            onClick={onClear}
            className="w-full rounded border border-gray-300 px-3 py-2"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
}
