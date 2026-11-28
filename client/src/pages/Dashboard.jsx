import { useEffect, useState } from "react";

import {
  Users,
  UserCheck,
  CalendarCheck,
  UserPlus,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  Phone,
  ArrowUpRight,
  Activity,
} from "lucide-react";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

import PageHeader from "../components/layout/PageHeader";
import { getDashboard } from "../services/dashboard.api";

// Colors for lead statuses
const STATUS_COLORS = {
  new: "#8b5cf6",
  contacted: "#a78bfa",
  qualified: "#6366f1",
  site_visit: "#3b82f6",
  negotiation: "#c084fc",
  booked: "#10b981",
};

// Convert database status into readable text
function formatStatus(status) {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Convert timestamp into a simple relative time
function formatRelativeTime(date) {
  const difference = Date.now() - new Date(date).getTime();

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;

  return new Date(date).toLocaleDateString();
}

function StatCard({ stat }) {
  const Icon = stat.icon;

  return (
    <div className="surface rounded-xl border theme-border p-5 transition hover:border-violet-500/30">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium theme-text-muted">{stat.label}</p>

        <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-4">
        <h2 className="text-2xl font-semibold tracking-tight theme-text">
          {stat.value}
        </h2>
      </div>
    </div>
  );
}

function LeadsByStatus({ data, totalLeads }) {
  const chartData = data.map((item) => ({
    name: formatStatus(item.status),
    value: item.count,
    color: STATUS_COLORS[item.status] || "#a1a1aa",
  }));

  return (
    <div className="surface rounded-xl border theme-border p-5">
      <div className="mb-5">
        <h2 className="font-semibold theme-text">Leads by Status</h2>

        <p className="mt-1 text-xs theme-text-muted">
          Current distribution of leads
        </p>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-48 w-full sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={57}
                outerRadius={83}
                paddingAngle={3}
                stroke="none"
              >
                {chartData.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "10px",
                  color: "var(--text-primary)",
                }}
                labelStyle={{
                  color: "var(--text-primary)",
                }}
                itemStyle={{
                  color: "var(--text-secondary)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold theme-text">
              {totalLeads}
            </span>

            <span className="text-xs theme-text-muted">Total Leads</span>
          </div>
        </div>

        <div className="w-full space-y-3 sm:flex-1">
          {chartData.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="theme-text-secondary">{item.name}</span>
              </div>

              <span className="font-medium theme-text">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FollowUpSummary({ data }) {
  const items = [
    {
      label: "Due Today",
      value: data.dueToday ?? 0,
      icon: CalendarDays,
      color: "text-violet-400",
      background: "bg-violet-500/10",
    },
    {
      label: "Overdue",
      value: data.overdue ?? 0,
      icon: AlertCircle,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
    {
      label: "Completed",
      value: data.completed ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
  ];

  return (
    <div className="surface rounded-xl border theme-border p-5">
      <h2 className="font-semibold theme-text">Follow-up Summary</h2>

      <p className="mt-1 text-xs theme-text-muted">
        Your team's follow-up activity
      </p>

      <div className="mt-5 space-y-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`rounded-lg p-2 ${item.background} ${item.color}`}
                >
                  <Icon size={17} />
                </div>

                <span className="text-sm theme-text-secondary">
                  {item.label}
                </span>
              </div>

              <span className="text-sm font-semibold theme-text">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RecentActivities({ activities }) {
  return (
    <div className="surface rounded-xl border theme-border p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold theme-text">Recent Activities</h2>

        <button className="text-xs font-medium text-violet-400 transition hover:text-violet-300">
          View all
        </button>
      </div>

      <div className="mt-5 space-y-5">
        {activities.length === 0 ? (
          <p className="text-sm theme-text-muted">No recent activities.</p>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="flex gap-3">
              <div className="h-fit rounded-lg bg-violet-500/10 p-2 text-violet-400">
                <Activity size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium theme-text-secondary">
                  {activity.description}
                </p>

                <p className="mt-1 text-xs theme-text-muted">
                  {activity.leadName}
                  {activity.userName && ` · ${activity.userName}`}
                </p>

                <p className="mt-1 text-xs theme-text-muted">
                  {formatRelativeTime(activity.createdAt)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AgentPerformance({ agents }) {
  return (
    <div className="surface rounded-xl border theme-border p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-semibold theme-text">Agent Performance</h2>

        <button className="text-xs font-medium text-violet-400 transition hover:text-violet-300">
          View all
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b theme-border text-xs theme-text-muted">
              <th className="pb-3 font-medium">Agent</th>
              <th className="pb-3 font-medium">Leads</th>
              <th className="pb-3 font-medium">Booked</th>
              <th className="pb-3 font-medium">Conversion</th>
            </tr>
          </thead>

          <tbody>
            {agents.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  className="py-4 text-center text-sm theme-text-muted"
                >
                  No agent data available.
                </td>
              </tr>
            ) : (
              agents.map((agent) => {
                const conversion =
                  agent.totalLeads > 0
                    ? ((agent.bookedLeads / agent.totalLeads) * 100).toFixed(1)
                    : "0.0";

                return (
                  <tr
                    key={agent.agentId}
                    className="border-b theme-border last:border-0"
                  >
                    <td className="py-3 font-medium theme-text">
                      {agent.agentName}
                    </td>

                    <td className="py-3 theme-text-secondary">
                      {agent.totalLeads}
                    </td>

                    <td className="py-3 theme-text-secondary">
                      {agent.bookedLeads}
                    </td>

                    <td className="py-3 font-medium theme-text">
                      {conversion}%
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const data = await getDashboard();

        setDashboard(data);
      } catch (error) {
        console.error("Dashboard fetch error:", error);

        setError(
          error.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <PageHeader
          title="Dashboard"
          description="Overview of your leads, follow-ups and team performance."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="surface h-28 animate-pulse rounded-xl border theme-border"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <div className="surface h-72 animate-pulse rounded-xl border theme-border xl:col-span-3" />

          <div className="surface h-72 animate-pulse rounded-xl border theme-border xl:col-span-2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <PageHeader
          title="Dashboard"
          description="Overview of your leads, follow-ups and team performance."
        />

        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5">
          <p className="font-medium text-red-400">Unable to load dashboard</p>

          <p className="mt-1 text-sm text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  const summary = dashboard.summary;

  const stats = [
    {
      label: "Total Leads",
      value: summary.totalLeads ?? 0,
      icon: Users,
    },
    {
      label: "Active Leads",
      value: summary.activeLeads ?? 0,
      icon: UserCheck,
    },
    {
      label: "Booked Leads",
      value: summary.bookedLeads ?? 0,
      icon: CalendarCheck,
    },
  ];

  // Only admins receive unassignedLeads from the backend
  if (summary.unassignedLeads !== undefined) {
    stats.push({
      label: "Unassigned",
      value: summary.unassignedLeads,
      icon: UserPlus,
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your leads, follow-ups and team performance."
      />

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </section>

      {/* Charts and follow-ups */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <LeadsByStatus
            data={dashboard.leadsByStatus}
            totalLeads={summary.totalLeads}
          />
        </div>

        <div className="xl:col-span-2">
          <FollowUpSummary data={dashboard.followUps} />
        </div>
      </section>

      {/* Activities and performance */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RecentActivities activities={dashboard.recentActivities} />

        <AgentPerformance agents={dashboard.agentPerformance} />
      </section>
    </div>
  );
}

export default Dashboard;
