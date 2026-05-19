import { NavLink, Route, Routes } from "react-router-dom";
import AddLeadPage from "./pages/AddLeadPage";
import DashboardPage from "./pages/DashboardPage";
import LeadsPage from "./pages/LeadsPage";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/leads", label: "All Leads" },
  { to: "/add-lead", label: "Add New Lead" },
];

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="bg-brand-700 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <h1 className="text-xl font-semibold">Solar Lead Management</h1>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded px-3 py-1 ${isActive ? "bg-white text-brand-700" : "bg-brand-500 text-white"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/add-lead" element={<AddLeadPage />} />
        </Routes>
      </main>
    </div>
  );
}
