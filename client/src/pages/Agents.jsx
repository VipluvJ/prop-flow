import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Mail,
  CalendarDays,
  Loader2,
  AlertCircle,
  UserRound,
} from "lucide-react";

import { getAgents } from "../services/users.api";
import CreateAgentModal from "../components/users/CreateAgentsModal";

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Fetch agents when the page loads
  useEffect(() => {
    fetchAgents();
  }, []);

  async function fetchAgents() {
    try {
      setLoading(true);
      setError("");

      const data = await getAgents();
      setAgents(data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load agents.");
    } finally {
      setLoading(false);
    }
  }

  // Filter agents based on search
  const filteredAgents = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return agents;

    return agents.filter((agent) => {
      return (
        agent.name?.toLowerCase().includes(searchTerm) ||
        agent.email?.toLowerCase().includes(searchTerm)
      );
    });
  }, [agents, search]);

  // Add newly created agent without another API request
  function handleAgentCreated(newAgent) {
    setAgents((currentAgents) => [newAgent, ...currentAgents]);
  }

  function getInitials(name = "") {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-6 app-bg theme-text">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight theme-text">
            Agents
          </h1>

          <p className="mt-1 text-sm theme-text-secondary">
            Manage your organization's sales team.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
        >
          <UserPlus size={17} />
          Create Agent
        </button>
      </div>

      {/* Summary Card */}
      <div className="surface theme-border rounded-xl border p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
            <Users size={22} />
          </div>

          <div>
            <p className="text-sm theme-text-secondary">Active Agents</p>

            <p className="mt-1 text-2xl font-semibold theme-text">
              {loading ? "—" : agents.length}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="surface theme-border rounded-xl border p-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents by name or email..."
            className="theme-input w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p>{error}</p>

            <button
              onClick={fetchAgents}
              className="mt-2 font-medium underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Agents Table */}
      <div className="surface theme-border overflow-hidden rounded-xl border">
        <div className="border-b theme-border px-5 py-4">
          <h2 className="font-medium theme-text">Team Members</h2>

          <p className="mt-1 text-sm theme-text-muted">
            {loading
              ? "Loading agents..."
              : `${filteredAgents.length} ${
                  filteredAgents.length === 1 ? "agent" : "agents"
                }`}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={22} className="animate-spin text-violet-500" />

            <span className="ml-3 text-sm theme-text-secondary">
              Loading agents...
            </span>
          </div>
        ) : error ? (
          <div className="py-12 text-center theme-text-muted">
            Unable to load agents.
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full surface-secondary theme-text-muted">
              <Users size={24} />
            </div>

            <h3 className="font-medium theme-text">
              {search ? "No agents found" : "No agents yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm theme-text-secondary">
              {search
                ? "Try searching with a different name or email."
                : "Create your first agent to start managing your sales team."}
            </p>

            {!search && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
              >
                <UserPlus size={16} />
                Create Agent
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="surface-secondary">
                  <tr className="text-xs font-medium uppercase tracking-wide theme-text-muted">
                    <th className="px-5 py-3">Agent</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y theme-border">
                  {filteredAgents.map((agent) => (
                    <tr key={agent.id} className="transition theme-hover">
                      {/* Agent */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-sm font-medium text-violet-500">
                            {getInitials(agent.name)}
                          </div>

                          <div>
                            <p className="font-medium theme-text">
                              {agent.name}
                            </p>

                            <p className="text-xs theme-text-muted">
                              Sales Agent
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm theme-text-secondary">
                          <Mail size={15} className="theme-text-muted" />
                          {agent.email}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm theme-text-secondary">
                          <CalendarDays
                            size={15}
                            className="theme-text-muted"
                          />
                          {formatDate(agent.createdAt)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y theme-border md:hidden">
              {filteredAgents.map((agent) => (
                <div key={agent.id} className="flex items-start gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-sm font-medium text-violet-500">
                    {getInitials(agent.name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium theme-text">
                        {agent.name}
                      </p>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-2 truncate text-sm theme-text-secondary">
                      <Mail size={14} className="shrink-0 theme-text-muted" />
                      {agent.email}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-xs theme-text-muted">
                      <CalendarDays size={14} />
                      Joined {formatDate(agent.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Create Agent Modal */}
      {showCreateModal && (
        <CreateAgentModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleAgentCreated}
        />
      )}
    </div>
  );
}
