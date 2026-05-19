import { useEffect, useState } from "react";
import { fetchDashboard } from "../api/leadsApi";
import Dashboard from "../components/Dashboard";
import { DashboardData } from "../types/lead";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await fetchDashboard();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) return <p className="rounded bg-white p-4 shadow-sm">Loading dashboard...</p>;
  if (error) return <p className="rounded bg-red-100 p-4 text-red-700">{error}</p>;
  if (!data) return <p className="rounded bg-yellow-100 p-4 text-yellow-700">No dashboard data.</p>;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <Dashboard data={data} />
    </div>
  );
}
