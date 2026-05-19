import { DashboardData, LeadStatus } from "../types/lead";
import { formatDisplayDate } from "../utils/date";
import StatusBadge from "./StatusBadge";

interface DashboardProps {
  data: DashboardData;
}

const statusList: LeadStatus[] = [
  "New Lead",
  "Contacted",
  "Site Visit Scheduled",
  "Proposal Sent",
  "Won",
  "Lost",
];

export default function Dashboard({ data }: DashboardProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card title="Total Leads" value={data.total_leads} />
        <Card title="Conversion Rate" value={`${data.conversion_rate}%`} />
        <Card title="Won Leads" value={data.leads_by_status.Won ?? 0} />
        <Card title="Lost Leads" value={data.leads_by_status.Lost ?? 0} />
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Status Breakdown</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {statusList.map((status) => (
            <div key={status} className="flex items-center justify-between rounded border border-gray-100 p-2">
              <StatusBadge status={status} />
              <span className="font-semibold">{data.leads_by_status[status] ?? 0}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Recent Leads</h2>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-left">
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.recent_leads.map((lead) => (
                <tr key={lead.id} className="border-b">
                  <td className="px-3 py-2">{lead.full_name}</td>
                  <td className="px-3 py-2">{lead.location}</td>
                  <td className="px-3 py-2">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-3 py-2">{formatDisplayDate(lead.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: number | string }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
