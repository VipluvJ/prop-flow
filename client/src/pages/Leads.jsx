import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  SlidersHorizontal,
  MoreHorizontal,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import PageHeader from "../components/layout/PageHeader";
import LeadDetailsDrawer from "../components/leads/LeadsDetailsDrawer";
import AddLeadModal from "../components/leads/AddLeadsModal";
import Card from "../components/ui/Card";

import { useLeads } from "../context/LeadsContext";
import { useProjects } from "../context/ProjectsContext";

const statusStyles = {
  new: "bg-blue-500/10 text-blue-400",
  contacted: "bg-amber-500/10 text-amber-400",
  qualified: "bg-violet-500/10 text-violet-400",
  site_visit: "bg-indigo-500/10 text-indigo-400",
  negotiation: "bg-orange-500/10 text-orange-400",
  booked: "bg-emerald-500/10 text-emerald-400",
  lost: "bg-red-500/10 text-red-400",
  unqualified: "bg-zinc-500/10 text-zinc-400",
};

function formatBudget(value) {
  if (value == null || value === "") return "—";

  return `₹${(Number(value) / 100000).toFixed(1)}L`;
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] || statusStyles.new
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function Leads() {
  const {
    leads,
    pagination,
    loading,
    error,
    search,
    updateSearch,
    statusFilter,
    updateStatusFilter,
    projectFilter,
    updateProjectFilter,
    page,
    setPage,
    refreshLeads,
  } = useLeads();

  const {
    projects,
    loading: projectsLoading,
    error: projectsError,
  } = useProjects();

  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Convert project IDs into readable project names.
  const projectMap = useMemo(() => {
    return new Map(projects.map((project) => [project.id, project.name]));
  }, [projects]);

  const totalLeads = pagination?.total ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Leads"
        description="Manage and track all your customer enquiries."
        action={
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            <Plus size={17} />
            Add Lead
          </button>
        }
      />

      {/* Lead Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Total Leads", totalLeads],
          ["New", leads.filter((l) => l.status === "new").length],
          ["Qualified", leads.filter((l) => l.status === "qualified").length],
          ["Booked", leads.filter((l) => l.status === "booked").length],
        ].map(([label, value]) => (
          <Card key={label} padding="p-4">
            <p className="text-xs theme-text-muted">{label}</p>

            <p className="mt-2 text-xl font-semibold theme-text">{value}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card
        padding="p-3"
        className="flex flex-col gap-3 lg:flex-row lg:items-center"
      >
        {/* Search */}
        <div className="flex flex-1 items-center gap-2 rounded-lg surface-secondary px-3 py-2.5">
          <Search size={17} className="shrink-0 theme-text-muted" />

          <input
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
            placeholder="Search by name, email or phone..."
            className="w-full bg-transparent text-sm theme-text outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 theme-text-muted">
            <SlidersHorizontal size={16} />
            <span className="text-xs">Filters</span>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => updateStatusFilter(e.target.value)}
            className="rounded-lg surface-secondary px-3 py-2.5 text-sm theme-text outline-none"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="site_visit">Site Visit</option>
            <option value="negotiation">Negotiation</option>
            <option value="booked">Booked</option>
            <option value="lost">Lost</option>
            <option value="unqualified">Unqualified</option>
          </select>

          {/* Project Filter */}
          <select
            value={projectFilter}
            onChange={(e) => updateProjectFilter(e.target.value)}
            disabled={projectsLoading}
            className="rounded-lg surface-secondary px-3 py-2.5 text-sm theme-text outline-none disabled:opacity-50"
          >
            <option value="all">
              {projectsLoading ? "Loading projects..." : "All projects"}
            </option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Leads Table */}
      <Card variant="flat" padding="p-0" className="overflow-hidden">
        {/* Table Header */}
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <h2 className="font-semibold theme-text">All Leads</h2>

            <p className="mt-1 text-xs theme-text-muted">
              {totalLeads} leads found
            </p>
          </div>

          <button
            onClick={refreshLeads}
            disabled={loading}
            className="rounded-lg px-3 py-2 text-xs font-medium theme-text-secondary theme-hover transition disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {/* Project Error */}
        {projectsError && (
          <div className="px-5 py-3 text-sm text-amber-500">
            Unable to load projects. Project names may not be available.
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="surface-secondary">
              <tr className="text-xs theme-text-muted">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Project</th>
                <th className="px-5 py-3 font-medium">Budget</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Assigned To</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/60">
              {/* Loading State */}
              {loading && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-sm theme-text-muted"
                  >
                    Loading leads...
                  </td>
                </tr>
              )}

              {/* Error State */}
              {!loading && error && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-sm text-red-500"
                  >
                    <p>{error}</p>

                    <button
                      onClick={refreshLeads}
                      className="mt-3 rounded-lg px-3 py-2 text-xs font-medium theme-text-secondary theme-hover transition"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              )}

              {/* Leads */}
              {!loading &&
                !error &&
                leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="cursor-pointer transition theme-hover"
                  >
                    {/* Customer */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium theme-text">
                        {lead.name}
                      </p>

                      <div className="mt-1 flex items-center gap-3 text-xs theme-text-muted">
                        <span className="flex items-center gap-1">
                          <Mail size={12} />
                          {lead.email || "No email"}
                        </span>

                        <span className="flex items-center gap-1">
                          <Phone size={12} />
                          {lead.phone || "No phone"}
                        </span>
                      </div>
                    </td>

                    {/* Project */}
                    <td className="px-5 py-4 text-sm theme-text-secondary">
                      {projectMap.get(lead.projectId) || "Unknown project"}
                    </td>

                    {/* Budget */}
                    <td className="px-5 py-4 text-sm font-medium theme-text">
                      {formatBudget(lead.budget)}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <StatusBadge status={lead.status} />
                    </td>

                    {/* Assigned To */}
                    <td className="px-5 py-4 text-sm theme-text-secondary">
                      {lead.assignedTo || "Unassigned"}
                    </td>

                    {/* Source */}
                    <td className="px-5 py-4 text-sm theme-text-secondary">
                      {lead.source || "—"}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLeadId(lead.id);
                        }}
                        className="rounded-md p-1.5 theme-text-muted theme-hover transition"
                        title="View lead details"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))}

              {/* Empty State */}
              {!loading && !error && leads.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-sm theme-text-muted"
                  >
                    {search || statusFilter !== "all" || projectFilter !== "all"
                      ? "No leads match your filters."
                      : "No leads yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-4">
          <p className="text-xs theme-text-muted">
            Showing {leads.length} of {totalLeads} leads
          </p>

          <div className="flex items-center gap-2">
            <span className="mr-2 text-xs theme-text-muted">
              Page {pagination?.page ?? 1} of {pagination?.totalPages ?? 1}
            </span>

            <button
              onClick={() => setPage((prev) => prev - 1)}
              disabled={!pagination?.hasPreviousPage || loading}
              className="rounded-lg p-2 theme-text-secondary theme-hover disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={!pagination?.hasNextPage || loading}
              className="rounded-lg p-2 theme-text-secondary theme-hover disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </Card>

      {/* Lead Details Drawer */}
      <LeadDetailsDrawer
        leadId={selectedLeadId}
        onClose={() => setSelectedLeadId(null)}
        projectMap={projectMap}
      />

      {/* Add Lead Modal */}
      {showAddModal && (
        <AddLeadModal
          projects={projects}
          onClose={() => setShowAddModal(false)}
          onCreated={refreshLeads}
        />
      )}
    </div>
  );
}

export default Leads;
