import { useEffect, useState } from "react";
import { fetchLeads } from "../api/leadsApi";
import LeadFilters, { LeadFiltersState } from "../components/LeadFilters";
import LeadTable from "../components/LeadTable";
import { Lead } from "../types/lead";

const defaultFilters: LeadFiltersState = {
  status: "All",
  location: "",
  start_date: "",
  end_date: "",
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filters, setFilters] = useState<LeadFiltersState>(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLeads = async (activeFilters: LeadFiltersState) => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchLeads(activeFilters);
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads(defaultFilters);
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Leads Pipeline</h1>

      <LeadFilters
        filters={filters}
        onChange={setFilters}
        onApply={() => loadLeads(filters)}
        onClear={() => {
          setFilters(defaultFilters);
          loadLeads(defaultFilters);
        }}
      />

      <LeadTable leads={leads} loading={loading} error={error} onChanged={() => loadLeads(filters)} />
    </div>
  );
}
