import { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

import PageHeader from "../components/layout/PageHeader";
import { getFollowUps, completeFollowUp } from "../services/follow-ups.api";

const tabs = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Overdue", value: "overdue" },
  { label: "Completed", value: "completed" },
];

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getStatus(followUp) {
  if (followUp.completedAt) return "completed";

  if (new Date(followUp.dueAt) < new Date()) {
    return "overdue";
  }

  return "pending";
}

const statusStyles = {
  pending: "bg-blue-500/10 text-blue-400",
  overdue: "bg-red-500/10 text-red-400",
  completed: "bg-emerald-500/10 text-emerald-400",
};

const statusLabels = {
  pending: "Pending",
  overdue: "Overdue",
  completed: "Completed",
};

function FollowUpCard({ followUp, onComplete, completing }) {
  const status = getStatus(followUp);

  return (
    <div className="surface rounded-xl border theme-border p-5 transition hover:border-violet-500/30">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium theme-text">{followUp.note}</p>

          <p className="mt-2 text-sm theme-text-muted">
            Lead ID: {followUp.leadId}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
            statusStyles[status]
          }`}
        >
          {statusLabels[status]}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm theme-text-muted">
        <div className="flex items-center gap-2">
          <CalendarClock size={16} />
          {formatDate(followUp.dueAt)}
        </div>

        {followUp.completedAt && (
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 size={16} />
            Completed
          </div>
        )}
      </div>

      {status !== "completed" && (
        <div className="mt-4 flex justify-end border-t theme-border pt-4">
          <button
            onClick={() => onComplete(followUp.id)}
            disabled={completing}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {completing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            Mark completed
          </button>
        </div>
      )}
    </div>
  );
}

export default function FollowUps() {
  const [followUps, setFollowUps] = useState([]);
  const [activeTab, setActiveTab] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [completingId, setCompletingId] = useState(null);

  async function fetchFollowUps() {
    try {
      setLoading(true);
      setError("");

      const params = activeTab === "all" ? {} : { status: activeTab };

      const result = await getFollowUps(params);

      setFollowUps(result.data ?? []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load follow-ups.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFollowUps();
  }, [activeTab]);

  async function handleComplete(id) {
    try {
      setCompletingId(id);

      await completeFollowUp(id);

      // Refresh the current list after completion.
      await fetchFollowUps();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to complete follow-up.");
    } finally {
      setCompletingId(null);
    }
  }

  const pendingCount = followUps.filter(
    (item) => getStatus(item) === "pending",
  ).length;

  const overdueCount = followUps.filter(
    (item) => getStatus(item) === "overdue",
  ).length;

  const completedCount = followUps.filter(
    (item) => getStatus(item) === "completed",
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Follow-ups"
        description="Keep track of scheduled tasks and stay on top of your leads."
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Pending */}
        <div className="surface rounded-xl border theme-border p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium theme-text-muted">Pending</p>

            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <Clock size={18} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-semibold theme-text">
            {pendingCount}
          </h2>
        </div>

        {/* Overdue */}
        <div className="surface rounded-xl border theme-border p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium theme-text-muted">Overdue</p>

            <div className="rounded-lg bg-red-500/10 p-2 text-red-400">
              <AlertCircle size={18} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-semibold theme-text">
            {overdueCount}
          </h2>
        </div>

        {/* Completed */}
        <div className="surface rounded-xl border theme-border p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium theme-text-muted">Completed</p>

            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <CheckCircle2 size={18} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-semibold theme-text">
            {completedCount}
          </h2>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.value
                ? "bg-violet-600 text-white"
                : "surface border theme-border theme-text-secondary theme-hover"
            }`}
          >
            {tab.label}
          </button>
        ))}

        <button
          onClick={fetchFollowUps}
          className="ml-auto flex items-center gap-2 rounded-lg border theme-border surface px-3 py-2 text-sm theme-text-secondary transition theme-hover"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="surface flex justify-center rounded-xl border theme-border py-16">
          <Loader2 className="animate-spin text-violet-500" size={24} />
        </div>
      )}

      {/* Follow-up list */}
      {!loading && !error && (
        <div className="space-y-3">
          {followUps.length === 0 ? (
            <div className="surface rounded-xl border theme-border py-16 text-center">
              <CalendarClock size={36} className="mx-auto theme-text-muted" />

              <h3 className="mt-4 font-medium theme-text">
                No follow-ups found
              </h3>

              <p className="mt-1 text-sm theme-text-muted">
                Follow-ups scheduled for this category will appear here.
              </p>
            </div>
          ) : (
            followUps.map((followUp) => (
              <FollowUpCard
                key={followUp.id}
                followUp={followUp}
                onComplete={handleComplete}
                completing={completingId === followUp.id}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
